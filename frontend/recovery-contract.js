// Contrato do plano de recuperação CLF-C02 (#165, parte A). Módulo puro: só valida formato.
// Não resolve refs no índice gerado, não lê identidade e não carrega vínculo com aluno.
// shortcut: a existência de cada ref no índice do build fica para o teste de conteúdo (parte C/D).

export const RECOVERY_SCHEMA_VERSION = 1;
export const RECOVERY_CERTIFICATION = "clf-c02";
export const STEP_KINDS = Object.freeze(["read", "compare", "flashcards", "challenge", "training"]);
export const GAP_CODES = Object.freeze(["no-challenge", "no-theme-filter", "no-reference"]);
export const LIMITS = Object.freeze({ topics: 12, steps: 8, title: 80, reason: 280, minutes: 240 });

const TOKEN = /^[a-z0-9][a-z0-9-]{0,63}$/u;
const PLAN_ID = /^plan-[a-z0-9-]{1,48}$/u;
const SAFE_TEXT = /^[\p{L}\p{N} .,;:()\/+-]+$/u;
const REF = {
  read: /^[sfc]:[a-z0-9][a-z0-9-]{0,63}$/u,
  compare: /^[sfc]:[a-z0-9][a-z0-9-]{0,63}$/u,
  flashcards: /^[sfc]:[a-z0-9][a-z0-9-]{0,63}$/u,
  challenge: TOKEN,
  // Rotas de simulado existentes: <cert>/treino-rapido|revisar-erros ou <cert>/<nível>/<exame>.
  training: /^[a-z0-9-]{1,32}(\/[a-z0-9-]{1,48}){1,2}$/u,
};
const PLAN_KEYS = ["schemaVersion", "certification", "planId", "revision", "topics"];
const TOPIC_KEYS = ["topicId", "title", "reason", "estimateMinutes", "steps"];
const STEP_KEYS = ["kind", "ref", "gap"];

const isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value)
  && [Object.prototype, null].includes(Object.getPrototypeOf(value));
const text = (value, max) => typeof value === "string" && value.length >= 1 && value.length <= max
  && value === value.trim() && SAFE_TEXT.test(value);

// Chaves fora da lista (nome, e-mail, nota, resposta, sub, turma, texto livre) são rejeitadas por nome de campo, sem eco do valor.
function exactKeys(value, allowed, path, errors) {
  for (const key of Object.keys(value)) if (!allowed.includes(key)) errors.push(`${path}: campo não permitido "${key.slice(0, 32)}"`);
  for (const key of allowed) if (!(key in value)) errors.push(`${path}: campo obrigatório ausente "${key}"`);
}

function validateStep(step, path, errors) {
  if (!isObject(step)) return errors.push(`${path}: passo inválido`);
  exactKeys(step, STEP_KEYS, path, errors);
  if (!STEP_KINDS.includes(step.kind)) return errors.push(`${path}.kind: valor inválido`);
  const { ref, gap } = step;
  if (gap === null) {
    if (typeof ref !== "string" || !REF[step.kind].test(ref)) errors.push(`${path}.ref: formato inválido`);
  } else if (!isObject(gap) || Object.keys(gap).join() !== "code" || !GAP_CODES.includes(gap.code)) {
    errors.push(`${path}.gap: deve ser null ou { code } conhecido`);
  } else if (gap.code === "no-theme-filter") {
    // Integração #165: a lacuna "sem treino por tema" acompanha o treino geral existente, que mantém sua rota.
    if (step.kind !== "training" || typeof ref !== "string" || !REF.training.test(ref)) errors.push(`${path}.ref: lacuna no-theme-filter exige treino com rota válida`);
  } else if (ref !== null) errors.push(`${path}.ref: deve ser null quando há lacuna`);
}

function validateTopic(topic, path, errors) {
  if (!isObject(topic)) return errors.push(`${path}: tópico inválido`);
  exactKeys(topic, TOPIC_KEYS, path, errors);
  if (typeof topic.topicId !== "string" || !TOKEN.test(topic.topicId)) errors.push(`${path}.topicId: formato inválido`);
  if (!text(topic.title, LIMITS.title)) errors.push(`${path}.title: texto inválido ou longo demais`);
  if (!text(topic.reason, LIMITS.reason)) errors.push(`${path}.reason: texto inválido ou longo demais`);
  if (!Number.isInteger(topic.estimateMinutes) || topic.estimateMinutes < 1 || topic.estimateMinutes > LIMITS.minutes) {
    errors.push(`${path}.estimateMinutes: inteiro de 1 a ${LIMITS.minutes}`);
  }
  if (!Array.isArray(topic.steps) || topic.steps.length < 1 || topic.steps.length > LIMITS.steps) {
    return errors.push(`${path}.steps: de 1 a ${LIMITS.steps} passos`);
  }
  topic.steps.forEach((step, index) => validateStep(step, `${path}.steps[${index}]`, errors));
}

// Retorna { ok, errors }. As mensagens citam só caminho e regra, nunca o valor recebido (exceto nome de campo truncado).
export function validateRecoveryPlan(plan) {
  const errors = [];
  if (!isObject(plan)) return { ok: false, errors: ["plano: objeto esperado"] };
  exactKeys(plan, PLAN_KEYS, "plano", errors);
  if (plan.schemaVersion !== RECOVERY_SCHEMA_VERSION) errors.push("plano.schemaVersion: deve ser 1");
  if (plan.certification !== RECOVERY_CERTIFICATION) errors.push("plano.certification: deve ser clf-c02");
  if (typeof plan.planId !== "string" || !PLAN_ID.test(plan.planId)) errors.push("plano.planId: token sintético plan-<id>");
  if (!Number.isInteger(plan.revision) || plan.revision < 1 || plan.revision > 2_147_483_647) errors.push("plano.revision: inteiro positivo");
  if (!Array.isArray(plan.topics) || plan.topics.length < 1 || plan.topics.length > LIMITS.topics) {
    errors.push(`plano.topics: de 1 a ${LIMITS.topics} tópicos`);
  } else {
    plan.topics.forEach((topic, index) => validateTopic(topic, `plano.topics[${index}]`, errors));
    const ids = plan.topics.map((topic) => topic?.topicId);
    if (new Set(ids).size !== ids.length) errors.push("plano.topics: topicId repetido");
  }
  return { ok: errors.length === 0, errors };
}

export const isRecoveryPlan = (plan) => validateRecoveryPlan(plan).ok;
