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
// Constantes vêm do contrato (parte A); não são redeclaradas aqui.
import { GAP_CODES, RECOVERY_CERTIFICATION, RECOVERY_SCHEMA_VERSION, STEP_KINDS, validateRecoveryPlan } from "./recovery-contract.js";
export const recoverySchemaVersion = RECOVERY_SCHEMA_VERSION;
export const recoveryCertification = RECOVERY_CERTIFICATION;
export const stepKinds = STEP_KINDS;
export const gapCodes = GAP_CODES;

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
// Treino geral existente; a ref do contrato é a própria rota de simulado.
const practiceRoutes = new Set([practiceModePath(recoveryCertification, "quick"), practiceModePath(recoveryCertification, "review")]);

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
      return practiceRoutes.has(ref) ? { surface: "practice", path: ref, title: "Treino de simulados" } : null;
    default:
      return null;
  }
}

/** Query string relativa para um recurso resolvido (sem host). */
export const stepQuery = ({ surface, path }) =>
  `?${new URLSearchParams({ [surface === "practice" ? "simulados" : "biblioteca"]: path })}`;

// Texto livre curto e sem URL ou sequências longas de dígitos (regras editoriais além do contrato).
const safeText = (value) => !/https?:|www\./i.test(value) && !/\d{5,}/.test(value);

/**
 * Valida um plano: primeiro o contrato (parte A, frontend/recovery-contract.js), depois as regras
 * de conteúdo (ref existe, lacuna coerente). Devolve só códigos e caminhos, nunca valores do plano.
 */
export function validatePlan(plan) {
  const contract = validateRecoveryPlan(plan);
  // As mensagens do contrato citam só caminho e regra; ainda assim ficam prefixadas por origem.
  if (!contract.ok) return { valid: false, errors: contract.errors.map((message) => `contract:${message}`) };
  const errors = [];
  const fail = (path, code) => errors.push(`${path}:${code}`);
  if (plan.planId.length > 32) fail("planId", "invalid");
  plan.topics.forEach((topic, i) => {
    const at = `topics[${i}]`;
    if (!safeText(topic.title) || !safeText(topic.reason)) fail(at, "text-invalid");
    if (topic.estimateMinutes < 5) fail(at, "estimate-invalid");
    topic.steps.forEach((step, j) => {
      const sat = `${at}.steps[${j}]`;
      const resolved = step.ref === null ? null : resolveStep(step);
      if (step.ref !== null && !resolved) return fail(sat, "ref-unresolved");
      const gap = step.gap;
      if (gap === null) return;
      if (gap.code === "no-theme-filter" && (step.kind !== "training" || !resolved)) fail(sat, "gap-mismatch");
      if (gap.code === "no-challenge" && step.kind !== "challenge") fail(sat, "gap-mismatch");
      if (gap.code === "no-reference" && !["read", "compare", "flashcards"].includes(step.kind)) fail(sat, "gap-mismatch");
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
