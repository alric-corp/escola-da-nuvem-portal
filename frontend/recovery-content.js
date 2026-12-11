// Mapa e resolvedor puros do conteúdo canônico da trilha de recuperação (#165, parte C).
// Só lê catálogos já publicados (referências s:/f:/c:, desafios, rotas de simulados).
// Não cria desafio, filtro nem treino por tema: o que não existe vira `gap` explícito.
import { awsLibraryCertifications } from "./data/aws-library/index.js";
import { fundamentals } from "./data/aws-library/clf-c02/fundamentals/index.js";
import { comparisons, comparisonPath } from "./aws-comparisons/index.js";
import { challengeCatalog, challengeCertification } from "./data/aws-challenges/catalog.js";
import { challengePath, challengeForReference } from "./aws-challenges-navigation.js";
import { flashcardRoute } from "./aws-flashcards-navigation.js";
import { practiceModePath } from "./practice-navigation.js";

export const recoverySchemaVersion = 1;
export const recoveryCertification = "clf-c02";
export const stepKinds = Object.freeze(["read", "compare", "flashcards", "challenge", "training"]);
export const gapCodes = Object.freeze(["no-challenge", "no-theme-filter", "no-reference"]);
export const trainingModes = Object.freeze(["quick", "review"]);

const certification = awsLibraryCertifications.find(({ code }) => code === "CLF-C02");
const catalogs = [
  ["s", certification.services, ({ slug, name }) => [slug, name, `${certification.id}/${slug}`]],
  ["f", fundamentals, ({ id, title }) => [id, title, `${certification.id}/fundamentos/${id}`]],
  ["c", comparisons, (group) => [group.id, group.title, comparisonPath(group)]],
];
const canonical = new Map(catalogs.flatMap(([prefix, items, read]) => items.map((item) => {
  const [id, title, path] = read(item);
  return [`${prefix}:${id}`, { ref: `${prefix}:${id}`, title, path }];
})));

/** Todas as referências canônicas conhecidas (cópia). */
export const canonicalRefs = () => [...canonical.keys()];

/** Resolve uma referência s:/f:/c: para título e rota da Biblioteca; null se desconhecida. */
export function resolveRef(ref) {
  return typeof ref === "string" && canonical.has(ref) ? { ...canonical.get(ref), surface: "library" } : null;
}

const challengeById = new Map(challengeCatalog.map((entry) => [entry.id, entry]));
const practiceRoutes = { quick: practiceModePath(recoveryCertification, "quick"), review: practiceModePath(recoveryCertification, "review") };

/** Desafio existente que cobre a referência, ou null (sem inventar desafio por tema). */
export const challengeFor = (ref) => {
  const entry = resolveRef(ref) ? challengeForReference(ref) : undefined;
  return entry ? { id: entry.id, title: entry.title, path: challengePath(entry.id), surface: "library" } : null;
};

/**
 * Resolve o recurso real de um passo. Retorna { surface, path, title } ou null.
 * surface "library" usa ?biblioteca=<path>; "practice" usa ?simulados=<path>.
 */
export function resolveStep({ kind, ref } = {}) {
  switch (kind) {
    case "read": {
      const hit = typeof ref === "string" && /^[sf]:/.test(ref) ? resolveRef(ref) : null;
      return hit && { surface: "library", path: hit.path, title: hit.title };
    }
    case "compare": {
      const hit = typeof ref === "string" && ref.startsWith("c:") ? resolveRef(ref) : null;
      return hit && { surface: "library", path: hit.path, title: hit.title };
    }
    case "flashcards": {
      const hit = resolveRef(ref);
      return hit && { surface: "library", path: flashcardRoute(recoveryCertification, [ref]), title: hit.title };
    }
    case "challenge": {
      const entry = typeof ref === "string" ? challengeById.get(ref) : undefined;
      return entry && entry.id && challengeCertification === recoveryCertification
        ? { surface: "library", path: challengePath(entry.id), title: entry.title } : null;
    }
    case "training":
      return trainingModes.includes(ref) ? { surface: "practice", path: practiceRoutes[ref], title: "Treino de simulados" } : null;
    default:
      return null;
  }
}

/** Query string relativa para um recurso resolvido (sem host). */
export const stepQuery = ({ surface, path }) =>
  `?${new URLSearchParams({ [surface === "practice" ? "simulados" : "biblioteca"]: path })}`;

const token = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
// Texto livre curto e sem marcação, e-mail, URL ou sequências longas de dígitos.
const safeText = (value, max) => typeof value === "string" && value.trim() === value && value.length > 0 && value.length <= max &&
  !/[<>@\u0000-\u001f]/.test(value) && !/https?:|www\./i.test(value) && !/\d{5,}/.test(value);

/**
 * Valida um plano (schemaVersion 1). Devolve só códigos e caminhos estruturais,
 * nunca valores do plano, para que erros possam ser exibidos sem vazar conteúdo.
 */
export function validatePlan(plan) {
  const errors = [];
  const fail = (path, code) => errors.push(`${path}:${code}`);
  if (!plan || typeof plan !== "object" || Array.isArray(plan)) return { valid: false, errors: ["plan:invalid"] };
  const allowed = ["schemaVersion", "certification", "planId", "revision", "topics"];
  if (Object.keys(plan).some((key) => !allowed.includes(key))) fail("plan", "unknown-field");
  if (plan.schemaVersion !== recoverySchemaVersion) fail("schemaVersion", "invalid");
  if (plan.certification !== recoveryCertification) fail("certification", "invalid");
  if (typeof plan.planId !== "string" || !/^plan-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(plan.planId) || plan.planId.length > 32) fail("planId", "invalid");
  if (!Number.isSafeInteger(plan.revision) || plan.revision < 1) fail("revision", "invalid");
  if (!Array.isArray(plan.topics) || !plan.topics.length || plan.topics.length > 12) {
    fail("topics", "invalid");
    return { valid: false, errors };
  }
  const topicIds = new Set();
  plan.topics.forEach((topic, i) => {
    const at = `topics[${i}]`;
    if (!topic || typeof topic !== "object" || Array.isArray(topic)) return fail(at, "invalid");
    if (Object.keys(topic).some((key) => !["topicId", "title", "reason", "estimateMinutes", "steps"].includes(key))) fail(at, "unknown-field");
    if (typeof topic.topicId !== "string" || !token.test(topic.topicId) || topic.topicId.length > 40) fail(at, "topicId-invalid");
    else if (topicIds.has(topic.topicId)) fail(at, "topicId-duplicate");
    else topicIds.add(topic.topicId);
    if (!safeText(topic.title, 80)) fail(at, "title-invalid");
    if (!safeText(topic.reason, 280)) fail(at, "reason-invalid");
    if (!Number.isSafeInteger(topic.estimateMinutes) || topic.estimateMinutes < 5 || topic.estimateMinutes > 240) fail(at, "estimate-invalid");
    if (!Array.isArray(topic.steps) || !topic.steps.length || topic.steps.length > 8) return fail(at, "steps-invalid");
    topic.steps.forEach((step, j) => {
      const sat = `${at}.steps[${j}]`;
      if (!step || typeof step !== "object" || Array.isArray(step)) return fail(sat, "invalid");
      if (Object.keys(step).some((key) => !["kind", "ref", "gap"].includes(key))) fail(sat, "unknown-field");
      if (!stepKinds.includes(step.kind)) return fail(sat, "kind-invalid");
      const gap = step.gap ?? null;
      if (gap !== null && (typeof gap !== "object" || Object.keys(gap).some((key) => key !== "code") || !gapCodes.includes(gap.code)))
        return fail(sat, "gap-invalid");
      const resolved = step.ref === null ? null : resolveStep(step);
      if (step.ref !== null && !resolved) return fail(sat, "ref-unresolved");
      if (gap === null && !resolved) fail(sat, "gap-missing");
      if (gap && gap.code !== "no-theme-filter" && resolved) fail(sat, "gap-contradicts-ref");
      if (gap && gap.code === "no-theme-filter" && (step.kind !== "training" || !resolved)) fail(sat, "gap-mismatch");
      if (gap?.code === "no-challenge" && step.kind !== "challenge") fail(sat, "gap-mismatch");
      if (gap?.code === "no-reference" && !["read", "compare", "flashcards"].includes(step.kind)) fail(sat, "gap-mismatch");
    });
  });
  return { valid: !errors.length, errors };
}

/** Resumo de cobertura: passos resolvidos e lacunas por tipo, para o mapeamento. */
export function coverage(plans) {
  const total = { steps: 0, resolved: 0, gaps: Object.fromEntries(gapCodes.map((code) => [code, 0])) };
  for (const plan of plans) for (const topic of plan.topics) for (const step of topic.steps) {
    total.steps += 1;
    if (step.ref !== null && resolveStep(step)) total.resolved += 1;
    if (step.gap) total.gaps[step.gap.code] += 1;
  }
  return total;
}
