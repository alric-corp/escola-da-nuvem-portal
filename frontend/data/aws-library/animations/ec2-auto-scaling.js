// Experiência 02 — Amazon EC2 Auto Scaling
// Modelo pedagógico declarativo para o CLF-C02.

import { validateExperienceModel } from "../../../aws-animations-schema.js";

const MIN_LIMIT = 1;
const MAX_LIMIT = 5;

function stepPreset(stepIndex) {
  switch (stepIndex) {
    case 0:
      return { min: 3, desired: 3, max: 5, available: 3, demand: "normal", phase: "steady" };
    case 1:
      return { min: 3, desired: 3, max: 5, available: 3, demand: "spike", phase: "alarm" };
    case 2:
      return { min: 3, desired: 5, max: 5, available: 3, demand: "spike", phase: "decision" };
    case 3:
      return { min: 3, desired: 5, max: 5, available: 3, demand: "spike", phase: "provisioning" };
    case 4:
      return { min: 3, desired: 5, max: 5, available: 5, demand: "spike", phase: "steady" };
    case 5:
      return { min: 3, desired: 5, max: 5, available: 5, demand: "low", phase: "cooldown" };
    case 6:
      return { min: 3, desired: 3, max: 5, available: 3, demand: "low", phase: "draining", retiring: 2 };
    default:
      return { min: 3, desired: 3, max: 5, available: 3, demand: "normal", phase: "steady" };
  }
}

function adjustCapacity(params, desired) {
  const available = Math.min(params.available, desired);
  const retiring = (params.retiring ?? 0) + (params.available - available);
  const phase = available < desired ? "provisioning" : retiring ? "draining" : "steady";
  return {
    ...params,
    desired,
    available,
    phase,
    retiring: phase === "draining" ? retiring : 0,
    availableBeforeProvisioning: phase === "provisioning" ? available : null,
  };
}

function capacityStep({ phase }) {
  if (phase === "provisioning") return 3;
  if (phase === "draining") return 6;
  return 7;
}

function provisioningLifecycleState(stepProgress) {
  if (stepProgress < 0.34) return { status: "pending", statusLabel: "Pending" };
  if (stepProgress < 0.68) return { status: "initializing", statusLabel: "Inicializando" };
  return { status: "checking", statusLabel: "Verificando" };
}

function deriveAutoScalingVisual({ stepIndex, stepProgress, params }) {
  const { min, desired, max, available, demand, phase } = params;
  const totalDemandUnits = demand === "spike" ? 255 : demand === "low" ? 95 : 135;
  const activeCount = Math.max(1, available);
  const perInstanceLoad = Math.min(95, Math.max(14, Math.round(totalDemandUnits / activeCount)));

  const nodes = {
    users: {
      status: "active",
      statusLabel: demand === "spike" ? "Pico de requisições" : demand === "low" ? "Demanda reduzida" : "Demanda normal",
    },
    alb: {
      status: "healthy",
      statusLabel: `${available} destino(s) saudável(is)`,
      emphasized: true,
    },
    cloudwatch: {
      status: phase === "alarm" || phase === "decision" ? "degraded" : phase === "cooldown" || phase === "draining" ? "cached" : "healthy",
      statusLabel: perInstanceLoad >= 75 ? `Alarme · Carga média ~${perInstanceLoad}%` : perInstanceLoad <= 28 ? `Baixa utilização · ~${perInstanceLoad}%` : `Métrica normal · ~${perInstanceLoad}%`,
      emphasized: ["alarm", "decision", "cooldown", "draining"].includes(phase),
    },
    autoscaling: {
      status: phase === "provisioning" || phase === "decision" || phase === "draining" ? "initializing" : "healthy",
      statusLabel: `Mín ${min} · Desejada ${desired} · Máx ${max}`,
      emphasized: phase !== "steady",
    },
  };

  const edges = {
    "users-alb": { active: true },
    "cw-asg": { active: ["alarm", "decision", "cooldown", "draining"].includes(phase) },
    "asg-group": { active: ["decision", "provisioning", "draining"].includes(phase) },
  };

  const packets = [
    { edgeId: "users-alb", kind: "traffic", label: "HTTPS", offset: 0.08, staticAt: 0.45 },
  ];
  if (demand === "spike") {
    packets.push({ edgeId: "users-alb", kind: "traffic", label: "HTTPS", offset: 0.56, staticAt: 0.8 });
  }
  if (["alarm", "decision", "cooldown", "draining"].includes(phase)) {
    packets.push({ edgeId: "cw-asg", kind: "health", label: "Alarme", offset: 0.2, staticAt: 0.52 });
  }

  for (let slot = 1; slot <= MAX_LIMIT; slot++) {
    const nodeId = `ec2-${slot}`;
    const edgeId = `alb-ec2-${slot}`;

    if (slot <= available) {
      nodes[nodeId] = {
        status: "inService",
        statusLabel: "InService · Saudável",
        load: perInstanceLoad,
      };
      edges[edgeId] = { active: true, kind: "traffic" };
      if (packets.length < 6) {
        packets.push({ edgeId, kind: "traffic", label: "HTTP", offset: slot * 0.17, staticAt: 0.62 });
      }
    } else if ((phase === "provisioning" || phase === "decision") && slot <= desired) {
      const life = phase === "decision"
        ? { status: "pending", statusLabel: "Pending" }
        : provisioningLifecycleState(stepProgress);
      nodes[nodeId] = {
        ...life,
        emphasized: true,
        subtitle: "Aguarda aptidão",
      };
      edges[edgeId] = { active: false, dimmed: true, kind: "control", label: "" };
    } else if (phase === "draining" && slot <= available + (params.retiring ?? 0)) {
      nodes[nodeId] = {
        status: "draining",
        statusLabel: "Em retirada",
        emphasized: true,
        subtitle: "Deregistration",
      };
      edges[edgeId] = { active: false, dimmed: true, kind: "control", label: "" };
    } else {
      nodes[nodeId] = {
        hidden: slot > max,
        dimmed: slot <= max,
        status: "unconfigured",
        statusLabel: "Reserva",
        subtitle: `Teto máx (${max})`,
      };
      edges[edgeId] = { hidden: slot > max, active: false, dimmed: true };
    }
  }

  const gapNote = desired > available
    ? `Capacidade desejada (${desired}) é maior que as instâncias já disponíveis (${available}): novas instâncias precisam inicializar e passar nas verificações antes de receber tráfego.`
    : phase === "draining"
      ? "No scale in, destinos em retirada deixam de receber novas requisições durante o deregistration delay."
      : "Capacidade desejada e instâncias disponíveis (InService) estão alinhadas dentro dos limites mínimo e máximo.";

  return {
    headline: gapNote,
    ...(stepIndex === 3 && phase !== "provisioning" ? {
      happeningOverride: "A capacidade atual já está disponível. O grupo ficaria em provisionamento se ainda faltassem instâncias.",
      observationOverride: "Aumente a capacidade desejada dentro do limite para acompanhar o provisionamento. Se o grupo estiver no máximo, use Reiniciar para voltar ao exemplo inicial.",
    } : {}),
    boundaries: {
      asg: {
        title: `Auto Scaling Group · Mín ${min} | Desejada ${desired} | Máx ${max}`,
        emphasized: phase !== "steady",
      },
    },
    nodes,
    edges,
    packets,
    capacityMeter: {
      min,
      desired,
      available,
      max,
      note: gapNote,
    },
  };
}

export const ec2AutoScalingAnimation = validateExperienceModel({
  id: "ec2-auto-scaling",
  version: "1.0.0",
  title: "Amazon EC2 Auto Scaling · Elasticidade Horizontal e Capacidade",
  teaser: "Simule o aumento da demanda",
  teaserSummary: "Acompanhe scale out, estados de provisionamento (Pending a InService), scale in com retirada gradual e limites mínimo, desejado e máximo.",
  service: {
    slug: "auto-scaling",
    name: "Amazon EC2 Auto Scaling",
    icon: ["services", "auto-scaling"],
  },
  domain: {
    id: "3",
    title: "Tecnologia e serviços da nuvem",
  },
  tasks: ["1.1", "1.2", "3.1", "3.3"],
  relatedRefs: [
    "s:auto-scaling",
    "s:ec2",
    "s:cloudwatch",
    "f:elasticidade-e-resiliencia",
    "f:computacao-na-aws",
    "c:escala-elasticidade-e-agilidade",
    "c:escala-vertical-e-horizontal",
  ],
  prediction: {
    sequenceId: "main",
    question: "3 instâncias atendem. Um pico leva a política a pedir mais 2, mas o limite é 4. Como fica o grupo logo após a decisão?",
    options: ["4 desejadas e 3 em serviço.", "4 desejadas e 4 em serviço.", "5 desejadas e 3 em serviço."],
    correct: 0,
    explanation: "A política pede 5 no total, mas o limite só permite lançar mais uma. Ela precisa iniciar e passar nos testes de saúde para receber tráfego.",
    events: ["max-dec", "simulate-spike"],
    observed: { max: 4, desired: 4, available: 3, phase: "provisioning" },
    variation: {
      question: "O limite sobe para 5. A política avalia o mesmo pico de novo, antes que uma nova instância fique pronta. Como fica o grupo?",
      options: ["4 desejadas e 3 em serviço.", "5 desejadas e 5 em serviço.", "5 desejadas e 3 em serviço."],
      correct: 2,
      explanation: "Agora a meta de 5 cabe no limite. As 3 instâncias iniciais atendem ao tráfego enquanto o grupo prepara as outras 2.",
      events: ["max-inc", "simulate-spike"],
      observed: { max: 5, desired: 5, available: 3, phase: "provisioning" },
    },
  },
  learningObjective: "Demonstrar elasticidade horizontal com Amazon EC2 Auto Scaling integrado ao Application Load Balancer e ao Amazon CloudWatch, compreendendo capacidade mínima, desejada, disponível e máxima.",
  intro: "Este cenário didático utiliza inicialmente capacidade mínima 3, desejada 3 e máxima 5 (valores ilustrativos para estudo, não recomendações universais).",
  scenario: "Uma frota de instâncias EC2 registrada atrás de um Application Load Balancer ajusta sua capacidade horizontalmente conforme métricas observadas pelo Amazon CloudWatch.",
  assumptions: [
    "Os valores iniciais (mínimo 3, desejado 3, máximo 5) são exemplos didáticos para observar scale out e scale in com clareza.",
    "Os tempos de provisionamento e métricas do CloudWatch são ilustrativos; na AWS real, inicialização de AMI, scripts de boot e verificações levam tempo variável.",
    "Nenhuma requisição de cliente é enviada pelo ALB a uma nova instância antes que ela esteja InService e saudável no Target Group.",
    "O ALB e as instâncias EC2 ficam na VPC do cenário. CloudWatch e o serviço EC2 Auto Scaling são gerenciados pela AWS e aparecem fora da VPC.",
  ],
  participants: [
    { id: "users", name: "Usuários", role: "Clientes gerando demanda variável HTTP/HTTPS", icon: ["resources", "users"] },
    { id: "alb", name: "Application Load Balancer", role: "Distribui tráfego somente às instâncias saudáveis registradas", icon: ["resources", "alb"] },
    { id: "cloudwatch", name: "Amazon CloudWatch", role: "Coleta métricas agregadas e aciona alarmes para as políticas de escalabilidade", icon: ["services", "cloudwatch"] },
    { id: "autoscaling", name: "EC2 Auto Scaling", role: "Administra a capacidade do grupo respeitando mínimo, desejado e máximo", icon: ["services", "auto-scaling"] },
    { id: "ec2-fleet", name: "Instâncias EC2 do grupo", role: "Servidores horizontais que entram em InService ou em retirada conforme a capacidade desejada", icon: ["resources", "instance"] },
  ],
  topology: {
    viewBox: [960, 624],
    boundaries: [
      { id: "region", kind: "region", icon: "region", title: "Região AWS", box: [146, 14, 808, 600] },
      { id: "vpc", kind: "vpc", icon: "vpc", title: "Amazon VPC", box: [162, 196, 776, 402] },
      { id: "asg", kind: "autoscaling", icon: "auto-scaling", title: "Auto Scaling Group · Mín 3 | Desejada 3 | Máx 5", box: [178, 407, 744, 175] },
    ],
    nodes: [
      { id: "users", title: "Usuários", subtitle: "Tráfego HTTPS", icon: ["resources", "users"], at: [76, 260] },
      { id: "alb", title: "Application Load Balancer", subtitle: "Distribui tráfego", icon: ["resources", "alb"], at: [272, 260] },
      { id: "cloudwatch", title: "Amazon CloudWatch", subtitle: "Métricas e alarmes", icon: ["services", "cloudwatch"], at: [530, 90] },
      { id: "autoscaling", title: "EC2 Auto Scaling", subtitle: "Administra capacidade", icon: ["services", "auto-scaling"], at: [800, 90] },
      { id: "ec2-1", title: "EC2 1", subtitle: "Grupo ASG", icon: ["resources", "instance"], at: [252, 470] },
      { id: "ec2-2", title: "EC2 2", subtitle: "Grupo ASG", icon: ["resources", "instance"], at: [402, 470] },
      { id: "ec2-3", title: "EC2 3", subtitle: "Grupo ASG", icon: ["resources", "instance"], at: [552, 470] },
      { id: "ec2-4", title: "EC2 4", subtitle: "Grupo ASG", icon: ["resources", "instance"], at: [702, 470] },
      { id: "ec2-5", title: "EC2 5", subtitle: "Grupo ASG", icon: ["resources", "instance"], at: [852, 470] },
    ],
    edges: [
      { id: "users-alb", from: "users", to: "alb", kind: "traffic", label: "HTTPS", labelAt: [154, 234], points: [[108, 260], [238, 260]] },
      { id: "cw-asg", from: "cloudwatch", to: "autoscaling", kind: "health", label: "Métrica / Alarme", labelAt: [665, 64], points: [[564, 90], [766, 90]] },
      { id: "asg-group", from: "autoscaling", to: "ec2-4", kind: "control", label: "Ajusta capacidade", labelAt: [800, 318], points: [[800, 176], [800, 392], [740, 392], [740, 470], [730, 470]] },
      { id: "alb-ec2-1", from: "alb", to: "ec2-1", kind: "traffic", points: [[272, 350], [272, 378], [252, 378], [252, 438]] },
      { id: "alb-ec2-2", from: "alb", to: "ec2-2", kind: "traffic", points: [[272, 350], [272, 378], [402, 378], [402, 438]] },
      { id: "alb-ec2-3", from: "alb", to: "ec2-3", kind: "traffic", points: [[272, 350], [272, 378], [552, 378], [552, 438]] },
      { id: "alb-ec2-4", from: "alb", to: "ec2-4", kind: "traffic", points: [[272, 350], [272, 378], [702, 378], [702, 438]] },
      { id: "alb-ec2-5", from: "alb", to: "ec2-5", kind: "traffic", points: [[272, 350], [272, 378], [852, 378], [852, 438]] },
    ],
  },
  initialParams: stepPreset(0),
  configurationParams: ["min", "desired", "max", "demand"],
  applyStepParams(stepIndex, params) {
    if (!params.interactive) return stepPreset(stepIndex);
    // As etapas guiadas usam um exemplo fixo até a primeira interação. Depois, avançar conserva os limites escolhidos.
    switch (stepIndex) {
      case 0: return { ...params, demand: "normal" };
      case 1: return { ...params, demand: "spike" };
      case 2: {
        const desired = Math.min(params.max, Math.max(params.desired, params.available + 2));
        const adjusted = adjustCapacity({ ...params, demand: "spike" }, desired);
        return adjusted.phase === "provisioning" ? { ...adjusted, phase: "decision" } : adjusted;
      }
      case 3: {
        const available = params.availableBeforeProvisioning ?? params.available;
        return adjustCapacity({ ...params, available }, params.desired);
      }
      case 4: return params.available < params.desired ? { ...params, available: params.desired, phase: "steady", retiring: 0 } : params;
      case 5: return { ...params, demand: "low" };
      case 6: return adjustCapacity({ ...params, demand: "low" }, params.min);
      case 7: return params.phase === "draining" ? { ...params, demand: "normal", phase: "steady", retiring: 0 } : params;
      default: return params;
    }
  },
  states: [
    { id: "steady-3", description: "Operação normal com 3 instâncias InService." },
    { id: "spike-alarm", description: "Pico de demanda eleva métrica no CloudWatch." },
    { id: "scale-out-decision", description: "Capacidade desejada sobe para 5 enquanto 3 estão disponíveis." },
    { id: "provisioning", description: "Novas instâncias passam por Pending, Inicializando e Aguardando verificações." },
    { id: "steady-5", description: "Cinco instâncias InService e saudáveis dividem a carga." },
    { id: "demand-drop", description: "Queda na demanda reduz utilização observada pelo CloudWatch." },
    { id: "scale-in-draining", description: "Capacidade desejada cai para 3; duas instâncias entram em retirada." },
    { id: "stabilized", description: "Grupo estabilizado novamente em 3 instâncias InService." },
  ],
  steps: [
    {
      id: "normal-operation",
      shortTitle: "Operação normal",
      title: "Operação normal",
      durationMs: 3800,
      happening: "Com demanda normal, o ALB distribui requisições entre as instâncias saudáveis do Target Group.",
      guidedObservation: "Confira as capacidades mínima, desejada, disponível e máxima no medidor. O roteiro começa com 3 instâncias e admite até 5.",
      resultExplanation: "Em regime estável, o EC2 Auto Scaling mantém a quantidade desejada de instâncias saudáveis sem adicionar recursos desnecessários.",
    },
    {
      id: "traffic-spike",
      shortTitle: "Pico de tráfego",
      title: "Pico de tráfego",
      durationMs: 3800,
      happening: "A demanda de requisições aumenta e o CloudWatch registra a mudança na carga das instâncias disponíveis.",
      guidedObservation: "Observe que o ALB distribui o pico entre os destinos saudáveis já existentes.",
      resultExplanation: "O CloudWatch monitora métricas agregadas do grupo (como utilização média de CPU ou contagem de requisições por destino) para acionar políticas dinâmicas.",
    },
    {
      id: "scaling-decision",
      shortTitle: "Decisão de escalar",
      title: "Decisão de escalabilidade",
      durationMs: 4000,
      happening: "A política pode elevar a capacidade desejada até o limite máximo configurado.",
      guidedObservation: "Compare a capacidade desejada com a quantidade que já está disponível. Elas podem divergir enquanto o grupo lança suas instâncias.",
      resultExplanation: "Aumentar a capacidade desejada é uma decisão imediata de controle, porém novas instâncias precisam ser inicializadas antes de atender clientes.",
    },
    {
      id: "provisioning",
      shortTitle: "Provisionamento",
      title: "Provisionamento das novas instâncias",
      durationMs: 5200,
      happening: "As instâncias que faltam para a capacidade desejada passam por Pending, inicialização e verificações até ficarem prontas.",
      guidedObservation: "Note que as instâncias em provisionamento não estão 'OFFLINE' e nenhuma requisição HTTP é enviada a elas antes de estarem InService e saudáveis.",
      resultExplanation: "O ciclo de vida protege a experiência do usuário: o ALB só encaminha tráfego após o registro e a aprovação nos health checks.",
    },
    {
      id: "scale-out-complete",
      shortTitle: "Scale out concluído",
      title: "Scale out concluído",
      durationMs: 4000,
      happening: "Ao concluir o provisionamento, as instâncias em espera entram em InService e os destinos saudáveis passam a dividir a demanda.",
      guidedObservation: "Compare o número de destinos que recebem tráfego com a etapa anterior.",
      resultExplanation: "No scale out (escalabilidade horizontal), adicionamos mais unidades ao grupo para absorver a demanda, respeitando o teto da capacidade máxima.",
    },
    {
      id: "demand-reduction",
      shortTitle: "Queda na demanda",
      title: "Redução da demanda",
      durationMs: 3800,
      happening: "O volume de requisições diminui e o Amazon CloudWatch observa a queda na carga.",
      guidedObservation: "Veja a queda nos indicadores de carga durante a janela de avaliação. A demanda menor, sozinha, ainda não encerra instâncias.",
      resultExplanation: "Políticas de escalabilidade aguardam janelas mais conservadoras antes de remover capacidade para evitar encerrar instâncias diante de oscilações curtas.",
    },
    {
      id: "scale-in",
      shortTitle: "Scale in",
      title: "Scale in e retirada gradual",
      durationMs: 4400,
      happening: "A redução da capacidade desejada retira apenas os destinos excedentes, respeitando o mínimo configurado.",
      guidedObservation: "Os destinos em retirada deixam de receber requisições novas durante o deregistration delay, enquanto podem concluir solicitações em andamento.",
      resultExplanation: "O connection draining (deregistration delay) evita interromper requisições ativas antes do encerramento definitivo das instâncias excedentes.",
    },
    {
      id: "stabilization",
      shortTitle: "Estabilização",
      title: "Estabilização na capacidade desejada",
      durationMs: 3800,
      happening: "Concluída a retirada, o grupo deixa de manter as instâncias excedentes.",
      guidedObservation: "Confira a capacidade desejada e o piso configurado antes e depois da retirada.",
      resultExplanation: "A elasticidade na AWS combina adicionar capacidade quando necessário (scale out) e liberar capacidade quando a demanda cessa (scale in).",
    },
  ],
  transitions: [
    { from: "normal-operation", to: "traffic-spike", trigger: "next / simulate-spike" },
    { from: "traffic-spike", to: "scaling-decision", trigger: "next" },
    { from: "scaling-decision", to: "provisioning", trigger: "next" },
    { from: "provisioning", to: "scale-out-complete", trigger: "next" },
    { from: "scale-out-complete", to: "demand-reduction", trigger: "next / reduce-demand" },
    { from: "demand-reduction", to: "scale-in", trigger: "next" },
    { from: "scale-in", to: "stabilization", trigger: "next" },
  ],
  events: [
    { id: "simulate-spike", label: "Simular pico" },
    { id: "reduce-demand", label: "Reduzir demanda" },
    { id: "normal-demand", label: "Demanda normal" },
    { id: "min-dec", label: "Diminuir capacidade mínima" },
    { id: "min-inc", label: "Aumentar capacidade mínima" },
    { id: "desired-dec", label: "Diminuir capacidade desejada" },
    { id: "desired-inc", label: "Aumentar capacidade desejada" },
    { id: "max-dec", label: "Diminuir capacidade máxima" },
    { id: "max-inc", label: "Aumentar capacidade máxima" },
    { id: "complete-provisioning", label: "Concluir provisionamento pendente" },
    { id: "reset-scenario", label: "Reiniciar" },
  ],
  controls: [
    { id: "spike", type: "button", event: "simulate-spike", label: "Simular pico", variant: "primary" },
    { id: "reduce", type: "button", event: "reduce-demand", label: "Reduzir demanda" },
    { id: "normal", type: "button", event: "normal-demand", label: "Demanda normal" },
    { id: "min", type: "stepper", param: "min", label: "Mínima", decrementEvent: "min-dec", incrementEvent: "min-inc" },
    { id: "desired", type: "stepper", param: "desired", label: "Desejada", decrementEvent: "desired-dec", incrementEvent: "desired-inc" },
    { id: "max", type: "stepper", param: "max", label: "Máxima", decrementEvent: "max-dec", incrementEvent: "max-inc" },
    { id: "finish-prov", type: "button", event: "complete-provisioning", label: "Efetivar InService" },
  ],
  animations: {
    lifecycleStates: ["Pending", "Inicializando", "Aguardando verificações", "InService · Destino saudável", "Em retirada (deregistration)"],
    capacityBounds: [MIN_LIMIT, MAX_LIMIT],
  },
  deriveVisualState: deriveAutoScalingVisual,
  reduceEvent({ eventId, params: previous }) {
    const params = { ...previous, interactive: true };
    if (eventId === "reset-scenario") {
      return {
        valid: true,
        stepIndex: 0,
        stepProgress: 0,
        params: stepPreset(0),
        outcome: {
          tone: "info",
          title: "Cenário reiniciado",
          detail: "Limites restaurados para Mínima 3, Desejada 3 e Máxima 5 com 3 instâncias InService.",
          announcement: "Cenário reiniciado com capacidade mínima 3, desejada 3 e máxima 5.",
        },
      };
    }

    if (eventId === "simulate-spike") {
      const targetDesired = Math.min(params.max, Math.max(params.desired, Math.min(MAX_LIMIT, params.available + 2)));
      const canScaleOut = targetDesired > params.available;
      return {
        valid: true,
        stepIndex: canScaleOut ? 3 : 1,
        stepProgress: 0.5,
        params: {
          ...params,
          demand: "spike",
          desired: targetDesired,
          phase: canScaleOut ? "provisioning" : "alarm",
        },
        outcome: {
          tone: "warning",
          title: canScaleOut ? "Pico detectado · Scale out iniciado" : "Pico detectado no limite máximo",
          detail: canScaleOut
            ? `A política elevou a capacidade desejada para ${targetDesired}. Novas instâncias estão em provisionamento enquanto ${params.available} atendem ao tráfego.`
            : `A capacidade desejada (${params.desired}) já atingiu a capacidade máxima configurada (${params.max}); o grupo não pode lançar além do máximo.`,
          announcement: canScaleOut
            ? `Pico de tráfego: capacidade desejada subiu para ${targetDesired}, iniciando provisionamento.`
            : `Pico de tráfego com grupo já no limite máximo de ${params.max} instâncias.`,
        },
      };
    }

    if (eventId === "complete-provisioning") {
      if (params.available >= params.desired) {
        return { valid: false, error: "Já há capacidade disponível suficiente para o valor desejado." };
      }
      return {
        valid: true,
        stepIndex: params.desired > 3 ? 4 : 7,
        stepProgress: 0.8,
        params: {
          ...params,
          available: params.desired,
          phase: "steady",
          retiring: 0,
        },
        outcome: {
          tone: "success",
          title: "Capacidade estabilizada em InService",
          detail: `Todas as ${params.desired} instâncias desejadas passaram nas verificações e estão recebendo tráfego saudável.`,
          announcement: `Provisionamento concluído: ${params.desired} instâncias InService atendendo ao tráfego.`,
        },
      };
    }

    if (eventId === "reduce-demand") {
      const nextDesired = params.min;
      const adjusted = adjustCapacity({ ...params, demand: "low" }, nextDesired);
      const draining = adjusted.phase === "draining";
      const provisioning = adjusted.phase === "provisioning";
      return {
        valid: true,
        stepIndex: capacityStep(adjusted),
        stepProgress: 0.65,
        params: adjusted,
        outcome: {
          tone: "info",
          title: draining ? "Demanda reduzida · Scale in em andamento" : "Demanda reduzida",
          detail: draining
            ? `Capacidade desejada reduzida até o mínimo (${nextDesired}). As instâncias excedentes entraram em retirada gradual.`
            : provisioning ? `O piso permanece em ${nextDesired}. Ainda há instâncias em provisionamento.`
              : `O grupo opera na capacidade mínima configurada (${nextDesired}).`,
          announcement: draining
            ? `Scale in iniciado: capacidade desejada reduzida para ${nextDesired} com retirada gradual.`
            : `Demanda reduzida; grupo mantido na capacidade mínima de ${params.min}.`,
        },
      };
    }

    if (eventId === "normal-demand") {
      return {
        valid: true,
        params: { ...params, demand: "normal" },
        outcome: {
          tone: "success",
          title: "Demanda normalizada",
          detail: `A demanda voltou ao normal com ${params.available} instância(s) disponíveis de ${params.desired} desejadas. O ciclo de capacidade continua.`,
          announcement: `Demanda normalizada com ${params.available} instâncias disponíveis.`,
        },
      };
    }

    if (eventId === "min-dec") {
      const nextMin = params.min - 1;
      if (nextMin < MIN_LIMIT) {
        return { valid: false, error: `Neste cenário didático, a capacidade mínima não pode ser menor que ${MIN_LIMIT}.` };
      }
      return {
        valid: true,
        params: { ...params, min: nextMin },
        outcome: {
          tone: "info",
          title: "Capacidade mínima atualizada",
          detail: `Capacidade mínima definida como ${nextMin} (Desejada: ${params.desired}, Máxima: ${params.max}).`,
          announcement: `Capacidade mínima ajustada para ${nextMin}.`,
        },
      };
    }

    if (eventId === "min-inc") {
      const nextMin = params.min + 1;
      if (nextMin > params.desired) {
        return {
          valid: false,
          error: `A capacidade mínima (${nextMin}) não pode ser maior que a capacidade desejada atual (${params.desired}). Aumente a desejada antes ou mantenha mínimo ≤ desejado ≤ máximo.`,
        };
      }
      return {
        valid: true,
        params: { ...params, min: nextMin },
        outcome: {
          tone: "info",
          title: "Capacidade mínima atualizada",
          detail: `Capacidade mínima definida como ${nextMin}. O grupo nunca fará scale in abaixo desse piso.`,
          announcement: `Capacidade mínima ajustada para ${nextMin}.`,
        },
      };
    }

    if (eventId === "desired-dec") {
      const nextDesired = params.desired - 1;
      if (nextDesired < params.min) {
        return {
          valid: false,
          error: `A capacidade desejada (${nextDesired}) não pode ficar abaixo da capacidade mínima configurada (${params.min}).`,
        };
      }
      const adjusted = adjustCapacity(params, nextDesired);
      const draining = adjusted.phase === "draining";
      return {
        valid: true,
        stepIndex: capacityStep(adjusted),
        stepProgress: 0.6,
        params: adjusted,
        outcome: {
          tone: "info",
          title: "Capacidade desejada reduzida manualmente",
          detail: `Desejada ajustada para ${nextDesired}. ${draining ? "Instância excedente entrou em retirada (deregistration)." : ""}`,
          announcement: `Capacidade desejada reduzida para ${nextDesired}.`,
        },
      };
    }

    if (eventId === "desired-inc") {
      const nextDesired = params.desired + 1;
      if (nextDesired > params.max) {
        return {
          valid: false,
          error: `A capacidade desejada (${nextDesired}) não pode ultrapassar a capacidade máxima configurada (${params.max}).`,
        };
      }
      return {
        valid: true,
        stepIndex: 3,
        stepProgress: 0.45,
        params: adjustCapacity(params, nextDesired),
        outcome: {
          tone: "info",
          title: "Capacidade desejada aumentada",
          detail: `Desejada ajustada para ${nextDesired} enquanto ${params.available} instância(s) já estão InService. Clique em 'Efetivar InService' ou avance a etapa para concluir o provisionamento.`,
          announcement: `Capacidade desejada aumentada para ${nextDesired}; nova instância em provisionamento.`,
        },
      };
    }

    if (eventId === "max-dec") {
      const nextMax = params.max - 1;
      if (nextMax < params.desired) {
        return {
          valid: false,
          error: `A capacidade máxima (${nextMax}) não pode ser menor que a capacidade desejada atual (${params.desired}).`,
        };
      }
      return {
        valid: true,
        params: { ...params, max: nextMax },
        outcome: {
          tone: "info",
          title: "Capacidade máxima atualizada",
          detail: `Teto máximo definido como ${nextMax}. Políticas automáticas não criarão mais que ${nextMax} instâncias.`,
          announcement: `Capacidade máxima ajustada para ${nextMax}.`,
        },
      };
    }

    if (eventId === "max-inc") {
      const nextMax = params.max + 1;
      if (nextMax > MAX_LIMIT) {
        return {
          valid: false,
          error: `Neste cenário didático, o limite superior demonstrado é de ${MAX_LIMIT} instâncias.`,
        };
      }
      return {
        valid: true,
        params: { ...params, max: nextMax },
        outcome: {
          tone: "info",
          title: "Capacidade máxima ampliada",
          detail: `Teto máximo ajustado para ${nextMax} instâncias.`,
          announcement: `Capacidade máxima ajustada para ${nextMax}.`,
        },
      };
    }

    return { valid: false, error: "Ação não reconhecida." };
  },
  conceptSummary: "Enquanto o Elastic Load Balancing distribui requisições entre destinos saudáveis, o Amazon EC2 Auto Scaling administra quantas instâncias EC2 compõem o grupo (entre os limites mínimo e máximo), usando métricas do CloudWatch e substituindo unidades não saudáveis.",
  distinctions: [
    {
      title: "Papel de cada serviço (ELB × Auto Scaling × CloudWatch)",
      text: "O ELB distribui o tráfego de entrada; o EC2 Auto Scaling adiciona, retira ou substitui instâncias; o CloudWatch fornece métricas e alarmes que orientam as políticas dinâmicas.",
    },
    {
      title: "Substituição por saúde ≠ aumentar capacidade desejada",
      text: "O Auto Scaling substitui instâncias consideradas não saudáveis e mantém a capacidade desejada. Para usar falhas do balanceador como sinal de substituição, habilite os health checks do Elastic Load Balancing no grupo.",
    },
    {
      title: "Warmup e saúde no balanceador",
      text: "O warmup adia a contribuição da instância às métricas agregadas do Auto Scaling após ela entrar em InService. O ALB usa seu próprio health check para encaminhar tráfego a destinos saudáveis.",
    },
    {
      title: "Scaling dinâmico, programado e manual",
      text: "O scaling dinâmico reage a métricas em tempo de execução (ex.: Target Tracking); o programado antecipa horários conhecidos (ex.: campanha às 9h); o manual altera diretamente a capacidade desejada ou os limites.",
    },
  ],
  reflectionQuestion: {
    prompt: "Por que um pico súbito pode experimentar breves segundos de carga alta mesmo com EC2 Auto Scaling configurado?",
    answer: "Porque aumentar a capacidade desejada inicia o ciclo de lançamento (Pending → Inicializando → verificações de saúde). Até as novas instâncias ficarem InService, apenas as instâncias já disponíveis atendem ao tráfego — por isso eventos previsíveis combinam scaling programado com dinâmico.",
  },
  references: [
    {
      label: "Políticas de Target Tracking no Amazon EC2 Auto Scaling",
      url: "https://docs.aws.amazon.com/autoscaling/ec2/userguide/as-scaling-target-tracking.html",
    },
    {
      label: "Ciclo de vida das instâncias no Amazon EC2 Auto Scaling",
      url: "https://docs.aws.amazon.com/autoscaling/ec2/userguide/ec2-auto-scaling-lifecycle.html",
    },
    { label: "Verificações de saúde do Auto Scaling Group", url: "https://docs.aws.amazon.com/autoscaling/ec2/userguide/health-checks-overview.html" },
    { label: "Warmup de instâncias", url: "https://docs.aws.amazon.com/autoscaling/ec2/userguide/ec2-auto-scaling-default-instance-warmup.html" },
    { label: "CloudWatch e endpoints de VPC", url: "https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/cloudwatch-and-interface-VPC.html" },
    { label: "EC2 Auto Scaling e endpoints de VPC", url: "https://docs.aws.amazon.com/autoscaling/ec2/userguide/ec2-auto-scaling-vpc-endpoints.html" },
  ],
  staticAlternative: {
    summary: "Demonstração em oito etapas mostrando um Auto Scaling Group (mínimo 3, desejado 3, máximo 5) escalando horizontalmente com métricas do CloudWatch e distribuição pelo ALB.",
    rows: [
      ["1. Operação normal", "ALB + ASG", "3 instâncias InService atendem ao tráfego dentro da faixa-alvo.", "Mín 3 · Desejada 3 · Disponíveis 3 · Máx 5."],
      ["2. Pico de tráfego", "Amazon CloudWatch", "Volume de requisições sobe e eleva a métrica monitorada.", "Alarme acionado para a política de escalabilidade."],
      ["3. Decisão de escalar", "EC2 Auto Scaling", "Aumenta a capacidade desejada de 3 para 5.", "Desejada (5) > Disponíveis (3) enquanto inicia o lançamento."],
      ["4. Provisionamento", "EC2 Auto Scaling", "EC2 4 e EC2 5 passam por Pending, Inicializando e verificações.", "Sem envio de requisições até atingirem InService e saúde aprovada."],
      ["5. Scale out concluído", "ALB + 5 EC2", "Todas as 5 instâncias ficam InService e recebem tráfego.", "Carga individual por instância diminui."],
      ["6. Redução da demanda", "Amazon CloudWatch", "Queda sustentada do volume reduz a utilização observada.", "Política avalia janela de redução (scale in)."],
      ["7. Scale in", "EC2 Auto Scaling + ALB", "Desejada volta a 3; duas instâncias entram em retirada (deregistration delay).", "Novas requisições deixam de ir para destinos em retirada."],
      ["8. Estabilização", "Auto Scaling Group", "Encerra as excedentes e mantém o piso mínimo.", "Grupo estabilizado em 3 instâncias InService."],
    ],
  },
});
