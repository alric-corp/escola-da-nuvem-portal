// Modelo pedagógico declarativo para animações interativas da Biblioteca AWS (CLF-C02).
// Valida contratos, referências AWS oficiais, topologia, estados, transições e alternativa estática.

export const ALLOWED_SPEEDS = Object.freeze([0.5, 1, 1.5]);

export const NODE_STATUS_META = Object.freeze({
  healthy: { symbol: "●", label: "Saudável", tone: "success" },
  inService: { symbol: "●", label: "InService · Destino saudável", tone: "success" },
  active: { symbol: "●", label: "Ativo", tone: "success" },
  allowed: { symbol: "✓", label: "Permitido", tone: "success" },
  cached: { symbol: "◈", label: "Em cache válido", tone: "info" },
  pending: { symbol: "◌", label: "Pending", tone: "info" },
  initializing: { symbol: "◐", label: "Inicializando", tone: "info" },
  checking: { symbol: "◔", label: "Aguardando verificações", tone: "warning" },
  draining: { symbol: "↘", label: "Em retirada (deregistration)", tone: "warning" },
  degraded: { symbol: "▲", label: "Carga elevada", tone: "warning" },
  expired: { symbol: "△", label: "TTL expirado", tone: "warning" },
  unhealthy: { symbol: "✕", label: "Não saudável", tone: "danger" },
  blocked: { symbol: "✕", label: "Bloqueado", tone: "danger" },
  unconfigured: { symbol: "○", label: "Não configurado", tone: "neutral" },
  standby: { symbol: "◇", label: "Secundário pronto", tone: "neutral" },
});

export const EDGE_KIND_META = Object.freeze({
  traffic: { label: "Tráfego de aplicação (HTTP/HTTPS)", dash: "" },
  response: { label: "Resposta legítima de retorno", dash: "8 4" },
  dnsQuery: { label: "Consulta DNS", dash: "3 4" },
  dnsAnswer: { label: "Resposta DNS (endereço + TTL)", dash: "6 3" },
  health: { label: "Verificação de saúde / métrica", dash: "2 4" },
  control: { label: "Ação de capacidade / roteamento", dash: "9 4" },
  blocked: { label: "Comunicação bloqueada / sem rota", dash: "4 4" },
});

export const BOUNDARY_KIND_META = Object.freeze({
  region: "Região AWS",
  vpc: "Amazon VPC",
  zone: "Availability Zone",
  public: "Sub-rede pública",
  private: "Sub-rede privada",
  autoscaling: "Grupo do EC2 Auto Scaling",
  logical: "Agrupamento lógico / Target Group",
  edge: "Internet / DNS externo",
});

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const TASK_RE = /^[1-4]\.[1-8]$/;
const REF_RE = /^(?:s|f|c):[a-z0-9]+(?:-[a-z0-9]+)*$/;

function assertNonEmptyString(value, field, id) {
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`Experiência ${id || "desconhecida"}: campo obrigatório ausente (${field}).`);
  }
}

function assertArray(value, field, id, minLength = 1) {
  if (!Array.isArray(value) || value.length < minLength) {
    throw new Error(`Experiência ${id || "desconhecida"}: lista inválida (${field}).`);
  }
}

export function isOfficialAwsDocUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:" || parsed.username || parsed.password || parsed.port) return false;
    return parsed.hostname === "repost.aws" || /(?:^|\.)aws\.amazon\.com$/.test(parsed.hostname);
  } catch {
    return false;
  }
}

function validatePrediction(prediction, sequences, id) {
  const sequence = sequences.find((seq) => seq.id === prediction?.sequenceId);
  if (!sequence || typeof sequence.reduceEvent !== "function"
      || (prediction.stepId !== undefined && !sequence.steps.some((step) => step.id === prediction.stepId))) {
    throw new Error(`Experiência ${id}: sequência ou etapa de previsão inválida.`);
  }

  function validateRound(round, field) {
    assertNonEmptyString(round?.question, `${field}.question`, id);
    assertNonEmptyString(round.explanation, `${field}.explanation`, id);
    assertArray(round.options, `${field}.options`, id, 2);
    for (const option of round.options) assertNonEmptyString(option, `${field}.options`, id);
    if (round.options.length > 3 || new Set(round.options.map((s) => s.trim())).size !== round.options.length
        || !Number.isInteger(round.correct) || round.correct < 0 || round.correct >= round.options.length) {
      throw new Error(`Experiência ${id}: alternativas inválidas em ${field}.`);
    }
    assertArray(round.events, `${field}.events`, id);
    for (const eventId of round.events) {
      if (eventId === "reset-scenario" || !sequence.events.some((event) => event.id === eventId)) {
        throw new Error(`Experiência ${id}: evento inválido em ${field}.`);
      }
    }
    const expected = Object.entries(round.observed ?? {});
    if (!expected.length || expected.some(([key, value]) => !Object.hasOwn(sequence.initialParams, key)
        || !["boolean", "number", "string"].includes(typeof value)
        || typeof value !== typeof sequence.initialParams[key])) {
      throw new Error(`Experiência ${id}: observação inválida em ${field}.`);
    }
  }

  validateRound(prediction, "prediction");
  if (prediction.variation !== undefined) {
    const variation = prediction.variation;
    if (variation?.stepId !== undefined || variation?.sequenceId !== undefined || variation?.variation !== undefined) {
      throw new Error(`Experiência ${id}: a variação deve partir do resultado da primeira previsão.`);
    }
    validateRound(variation, "prediction.variation");
  }
}

export function validateExperienceModel(model) {
  if (!model || typeof model !== "object") {
    throw new Error("Modelo de animação interativa inválido.");
  }
  const { id } = model;
  if (!SLUG_RE.test(id || "")) {
    throw new Error(`ID de experiência inválido: ${id}`);
  }
  assertNonEmptyString(model.version, "version", id);
  assertNonEmptyString(model.title, "title", id);
  assertNonEmptyString(model.teaser, "teaser", id);
  assertNonEmptyString(model.teaserSummary, "teaserSummary", id);
  if (!model.service || !SLUG_RE.test(model.service.slug || "") || !model.service.name?.trim()) {
    throw new Error(`Experiência ${id}: serviço relacionado inválido.`);
  }
  if (!model.domain || !["1", "2", "3", "4"].includes(String(model.domain.id)) || !model.domain.title?.trim()) {
    throw new Error(`Experiência ${id}: domínio CLF-C02 inválido.`);
  }
  assertArray(model.tasks, "tasks", id);
  for (const task of model.tasks) {
    if (!TASK_RE.test(task)) throw new Error(`Experiência ${id}: tarefa CLF-C02 inválida (${task}).`);
  }
  assertArray(model.relatedRefs, "relatedRefs", id);
  for (const ref of model.relatedRefs) {
    if (!REF_RE.test(ref)) throw new Error(`Experiência ${id}: referência canônica inválida (${ref}).`);
  }

  assertNonEmptyString(model.learningObjective, "learningObjective", id);
  assertNonEmptyString(model.intro, "intro", id);
  assertNonEmptyString(model.scenario, "scenario", id);
  assertArray(model.assumptions, "assumptions", id);
  assertArray(model.participants, "participants", id, 2);
  for (const participant of model.participants) {
    assertNonEmptyString(participant.id, "participant.id", id);
    assertNonEmptyString(participant.name, "participant.name", id);
    assertNonEmptyString(participant.role, "participant.role", id);
    if (!Array.isArray(participant.icon) || participant.icon.length !== 2) {
      throw new Error(`Experiência ${id}: participante ${participant.id} sem ícone canônico.`);
    }
  }

  const sequences = model.sequences?.length ? model.sequences : [getSequence(model)];

  for (const seq of sequences) {
    const scope = `${id}/${seq.id}`;
    assertNonEmptyString(seq.id, "sequence.id", id);
    assertNonEmptyString(seq.title, "sequence.title", id);
    if (seq.configurationParams !== undefined && (!Array.isArray(seq.configurationParams)
        || seq.configurationParams.some((key) => typeof key !== "string"
          || !Object.hasOwn(seq.initialParams ?? {}, key)
          || !["boolean", "number", "string"].includes(typeof seq.initialParams[key])))) {
      throw new Error(`Experiência ${scope}: parâmetro de configuração inválido.`);
    }
    if (!seq.topology || !Array.isArray(seq.topology.viewBox) || seq.topology.viewBox.length !== 2) {
      throw new Error(`Experiência ${scope}: topologia SVG sem viewBox [largura, altura].`);
    }
    const [width, height] = seq.topology.viewBox;
    assertArray(seq.topology.nodes, "topology.nodes", scope, 2);
    const nodeIds = new Set();
    for (const node of seq.topology.nodes) {
      assertNonEmptyString(node.id, "node.id", scope);
      if (nodeIds.has(node.id)) throw new Error(`Experiência ${scope}: nó duplicado (${node.id}).`);
      nodeIds.add(node.id);
      assertNonEmptyString(node.title, `node(${node.id}).title`, scope);
      if (!Array.isArray(node.at) || node.at.length !== 2) {
        throw new Error(`Experiência ${scope}: coordenadas inválidas em ${node.id}.`);
      }
      const [cx, cy] = node.at;
      if (cx < 24 || cy < 24 || cx > width - 24 || cy > height - 24) {
        throw new Error(`Experiência ${scope}: nó ${node.id} fora da área segura do SVG.`);
      }
    }
    for (const boundary of seq.topology.boundaries ?? []) {
      if (!Object.hasOwn(BOUNDARY_KIND_META, boundary.kind)) {
        throw new Error(`Experiência ${scope}: limite desconhecido (${boundary.kind}).`);
      }
      const [bx, by, bw, bh] = boundary.box || [];
      if ([bx, by, bw, bh].some((n) => typeof n !== "number") || bx < 0 || by < 0 || bx + bw > width || by + bh > height) {
        throw new Error(`Experiência ${scope}: geometria inválida no limite ${boundary.id}.`);
      }
    }
    assertArray(seq.topology.edges, "topology.edges", scope, 1);
    const edgeIds = new Set();
    for (const edge of seq.topology.edges) {
      assertNonEmptyString(edge.id, "edge.id", scope);
      if (edgeIds.has(edge.id)) throw new Error(`Experiência ${scope}: conexão duplicada (${edge.id}).`);
      edgeIds.add(edge.id);
      if (!nodeIds.has(edge.from) || !nodeIds.has(edge.to)) {
        throw new Error(`Experiência ${scope}: conexão ${edge.id} referencia nó inexistente.`);
      }
      if (!Object.hasOwn(EDGE_KIND_META, edge.kind)) {
        throw new Error(`Experiência ${scope}: tipo de conexão inválido (${edge.kind}).`);
      }
      assertArray(edge.points, `edge(${edge.id}).points`, scope, 2);
    }

    assertArray(seq.states, "states", scope, 2);
    assertArray(seq.steps, "steps", scope, 2);
    for (const step of seq.steps) {
      assertNonEmptyString(step.id, "step.id", scope);
      assertNonEmptyString(step.title, "step.title", scope);
      assertNonEmptyString(step.happening, "step.happening", scope);
      assertNonEmptyString(step.guidedObservation, "step.guidedObservation", scope);
      assertNonEmptyString(step.resultExplanation, "step.resultExplanation", scope);
    }
    assertArray(seq.transitions, "transitions", scope, 1);
    assertArray(seq.events, "events", scope, 1);
    assertArray(seq.controls, "controls", scope, 1);
    if (!seq.animations || typeof seq.animations !== "object") {
      throw new Error(`Experiência ${scope}: definições de animação ausentes.`);
    }
    if (typeof seq.deriveVisualState !== "function") {
      throw new Error(`Experiência ${scope}: deriveVisualState(state) obrigatório.`);
    }
  }

  if (model.prediction !== undefined) validatePrediction(model.prediction, sequences, id);
  assertNonEmptyString(model.conceptSummary, "conceptSummary", id);
  assertArray(model.distinctions, "distinctions", id, 2);
  assertArray(model.references, "references", id, 1);
  for (const ref of model.references) {
    assertNonEmptyString(ref.label, "reference.label", id);
    if (!isOfficialAwsDocUrl(ref.url)) {
      throw new Error(`Experiência ${id}: referência não oficial ou insegura (${ref.url}).`);
    }
  }
  if (!model.staticAlternative || !model.staticAlternative.summary?.trim() || !Array.isArray(model.staticAlternative.rows) || !model.staticAlternative.rows.length) {
    throw new Error(`Experiência ${id}: alternativa estática acessível incompleta.`);
  }

  return model;
}

export function getSequence(model, sequenceId) {
  if (model.sequences?.length) {
    return model.sequences.find((seq) => seq.id === sequenceId) || model.sequences[0];
  }
  return {
    id: "main",
    title: model.title,
    topology: model.topology,
    initialParams: model.initialParams,
    configurationParams: model.configurationParams,
    states: model.states,
    steps: model.steps,
    transitions: model.transitions,
    events: model.events,
    controls: model.controls,
    animations: model.animations,
    deriveVisualState: model.deriveVisualState,
    reduceEvent: model.reduceEvent,
    applyStepParams: model.applyStepParams,
  };
}
