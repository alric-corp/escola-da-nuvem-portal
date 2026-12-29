import { awsIconCatalog } from "../../../assets/aws-icons/catalog.js";
import { getComparison } from "../../../aws-comparisons/index.js";
import { pictogramNames } from "../../../aws-visual-pictograms.js";
import { getFundamental } from "../clf-c02/fundamentals/index.js";
import { awsLibraryService } from "../index.js";
import { conceptVisuals } from "./concepts.js";

import { wellArchitectedWaveAScenarios } from "./well-architected.js";
import { wellArchitectedWaveBScenarios } from "./well-architected-wave-b.js";
import { wellArchitectedWaveCScenarios } from "./well-architected-wave-c.js";

export { wellArchitectedWaveAScenarios, wellArchitectedWaveBScenarios, wellArchitectedWaveCScenarios };
export const wellArchitectedScenarios = [
  ...wellArchitectedWaveAScenarios, ...wellArchitectedWaveBScenarios, ...wellArchitectedWaveCScenarios,
];

const frameworkUrl = "https://docs.aws.amazon.com/wellarchitected/latest/framework/";

// Nomes da edição vigente de Cloud Workloads. O quarto campo marca tradução editorial.
const principleGroups = {
  "excelencia-operacional": {
    page: "ops-design-principles.html",
    titles: [
      ["OP1", "Implemente observabilidade para insights acionáveis", "Implement observability for actionable insights"],
      ["OP2", "Automatize com segurança onde possível", "Safely automate where possible"],
      ["OP3", "Faça alterações frequentes, pequenas e reversíveis", "Make frequent, small, reversible changes"],
      ["OP4", "Refine as operações com frequência", "Refine operations frequently", true],
      ["OP5", "Preveja a falha", "Anticipate failure"],
      ["OP6", "Aprenda com todos os eventos operacionais e métricas", "Learn from all operational events and metrics"],
      ["OP7", "Use serviços gerenciados", "Use managed services"],
    ],
  },
  seguranca: {
    page: "sec-design-principles.html",
    titles: [
      ["SEG1", "Implementar uma base sólida de identidade", "Implement a strong identity foundation"],
      ["SEG2", "Manter a rastreabilidade", "Maintain traceability"],
      ["SEG3", "Aplicar segurança em todas as camadas", "Apply security at all layers"],
      ["SEG4", "Automatizar as práticas recomendadas de segurança", "Automate security best practices"],
      ["SEG5", "Proteger dados em trânsito e em repouso", "Protect data in transit and at rest"],
      ["SEG6", "Manter as pessoas afastadas dos dados", "Keep people away from data"],
      ["SEG7", "Preparar para eventos de segurança", "Prepare for security events"],
    ],
  },
  confiabilidade: {
    page: "rel-design-principles.html",
    titles: [
      ["REL1", "Recuperar de falhas automaticamente", "Automatically recover from failure"],
      ["REL2", "Teste os procedimentos de recuperação", "Test recovery procedures"],
      ["REL3", "Escale horizontalmente para aumentar a disponibilidade agregada da workload", "Scale horizontally to increase aggregate workload availability"],
      ["REL4", "Pare de tentar adivinhar a capacidade", "Stop guessing capacity"],
      ["REL5", "Gerencie mudanças por meio de automação", "Manage change through automation", true],
    ],
  },
  "eficiencia-de-desempenho": {
    page: "perf-design-principles.html",
    titles: [
      ["PERF1", "Use serviços gerenciados para reduzir a complexidade operacional", "Use managed services to reduce operational complexity", true],
      ["PERF2", "Implante as cargas mais perto dos clientes", "Deploy workloads closer to your customers", true],
      ["PERF3", "Crie arquiteturas escaláveis", "Build scalable architectures", true],
      ["PERF4", "Experimente com mais frequência", "Experiment more often"],
      ["PERF5", "Considere a solidariedade mecânica", "Consider mechanical sympathy"],
      ["PERF6", "Projete para mudanças e demanda variável", "Design for change and variable demand", true],
    ],
  },
  "otimizacao-de-custos": {
    page: "cost-design-principles.html",
    titles: [
      ["CUS1", "Implemente o gerenciamento financeiro na nuvem", "Implement Cloud Financial Management"],
      ["CUS2", "Adote um modelo de consumo", "Adopt a consumption model"],
      ["CUS3", "Meça os resultados de negócio em relação aos custos", "Measure business outcomes relative to costs", true],
      ["CUS4", "Use serviços gerenciados e automação", "Use managed services and automation", true],
      ["CUS5", "Implemente a alocação granular de custos", "Implement granular cost allocation", true],
    ],
  },
  sustentabilidade: {
    page: "sus-design-principles.html",
    titles: [
      ["SUS1", "Entenda seu impacto", "Understand your impact"],
      ["SUS2", "Defina metas de sustentabilidade", "Establish sustainability goals"],
      ["SUS3", "Maximize a utilização", "Maximize utilization"],
      ["SUS4", "Antecipe e adote ofertas de hardware e software novas e mais eficientes", "Anticipate and adopt new, more efficient hardware and software offerings"],
      ["SUS5", "Alinhe a abordagem computacional à complexidade do problema", "Align computational approach to problem complexity", true],
      ["SUS6", "Minimize a pegada dos dados e do processamento deles", "Minimize the footprint of data and its processing", true],
    ],
  },
};

const { pillars } = conceptVisuals["well-architected"];

export const wellArchitectedPillarIds = Object.freeze(pillars.map(({ id }) => id));
export const wellArchitectedPillars = Object.freeze(Object.fromEntries(pillars.map(({ id, name, english }) => [
  id, Object.freeze({ id, portuguese: name, english, url: frameworkUrl + principleGroups[id].page }),
])));
export const wellArchitectedPrinciples = Object.freeze(Object.fromEntries(
  Object.entries(principleGroups).flatMap(([pillarId, { page, titles }]) => titles.map(([code, portuguese, english, editorial = false]) => [
    code, Object.freeze({ code, pillarId, english, portuguese, url: frameworkUrl + page, editorial }),
  ])),
));

const referenceCatalogs = { s: awsLibraryService, f: getFundamental, c: getComparison };
const visualKinds = new Set(["service", "resource", "actor", "system", "data", "event", "action", "decision", "result", "risk"]);
const visualFamilies = new Set(["services", "resources", "groups"]);
const isText = (value) => typeof value === "string" && value.trim().length > 0;
const isRecord = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
const unique = (values) => new Set(values).size === values.length;

function isCatalogVisual(value) {
  const match = /^([a-z]+):([a-z]+)\/([a-z0-9]+(?:-[a-z0-9]+)*)$/.exec(value);
  if (!match) return false;
  const [, kind, family, id] = match;
  if (!visualKinds.has(kind)) return false;
  if (kind !== "result" && ["service", "resource"].includes(kind) !== ["services", "resources"].includes(family)) return false;
  if (family === "pictogram") return pictogramNames.includes(id);
  return visualFamilies.has(family) && Object.hasOwn(awsIconCatalog[family], id);
}

function isCatalogReference(value) {
  const match = /^([sfc]):([a-z0-9]+(?:-[a-z0-9]+)*)$/.exec(value);
  return Boolean(match && referenceCatalogs[match[1]](match[2]));
}

function isOfficialSource(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password && !url.port &&
      /(?:^|\.)aws\.amazon\.com$/.test(url.hostname);
  } catch {
    return false;
  }
}

function isReviewDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function isArchitectureSegment(segment, isValidVisual) {
  return isRecord(segment) && isText(segment.caption) && isText(segment.summary) &&
    Array.isArray(segment.nodes) && segment.nodes.length > 0 &&
    [...segment.nodes].every((node) => isRecord(node) && isText(node.label) && isText(node.visual) && isValidVisual(node.visual)) &&
    Array.isArray(segment.steps) && segment.steps.length > 0 && [...segment.steps].every(isText);
}

/** Valida o cenário sem alterar seus dados. O contexto pode consultar catálogos de referência e visual alternativos. */
export function validateWellArchitectedScenario(scenario, {
  isKnownReference = isCatalogReference, isValidVisual = isCatalogVisual,
} = {}) {
  const valid = (condition, field) => {
    if (!condition) throw new Error(`Cenário Well-Architected ${scenario?.id ?? "sem ID"}: ${field} inválido.`);
  };
  valid(isRecord(scenario) && typeof scenario.id === "string" && /^[ABC]\d{2}$/.test(scenario.id), "id");
  valid(scenario.wave === scenario.id[0], "wave");
  for (const field of ["title", "requirement", "secondaryEffects"]) valid(isText(scenario[field]), field);
  valid(Array.isArray(scenario.premises) && [...scenario.premises].every(isText), "premises");
  if (scenario.pilot !== undefined) {
    valid(isRecord(scenario.pilot), "pilot");
    const { columns, rows } = scenario.pilot;
    valid(Array.isArray(columns) && columns.length >= 2 && [...columns].every(isText), "pilot.columns");
    valid(Array.isArray(rows) && rows.length > 0 && [...rows].every((row) =>
      Array.isArray(row) && row.length === columns.length && [...row].every(isText)), "pilot.rows");
  }

  const { options, accepted, primaryPillars, principles, applications, tradeoff } = scenario;
  valid(Array.isArray(options) && options.length >= 2 && [...options].every((option) =>
    isRecord(option) && isText(option.id) && isText(option.label) && isText(option.feedback)), "options");
  const optionIds = options.map(({ id }) => id);
  valid(unique(optionIds) && unique(options.map(({ label }) => label.trim())), "options");
  valid(Array.isArray(accepted) && accepted.length > 0 && unique(accepted) &&
    [...accepted].every((id) => optionIds.includes(id)), "accepted");
  valid(Array.isArray(primaryPillars) && primaryPillars.length > 0 && unique(primaryPillars) &&
    [...primaryPillars].every((id) => isText(id) && Object.hasOwn(wellArchitectedPillars, id)), "primaryPillars");
  valid(Array.isArray(principles) && principles.length > 0 && unique(principles) &&
    [...principles].every((code) => isText(code) && Object.hasOwn(wellArchitectedPrinciples, code)), "principles");
  if (applications !== undefined) {
    valid(isRecord(applications) && Object.keys(applications).length === principles.length &&
      principles.every((code) => Object.hasOwn(applications, code) && isText(applications[code])), "applications");
  }
  if (tradeoff !== undefined) valid(isText(tradeoff), "tradeoff");

  const validateArchitecture = (value, name) => {
    valid(isArchitectureSegment(value, isValidVisual), name);
    if (value.continuations !== undefined) {
      valid(Array.isArray(value.continuations) &&
        [...value.continuations].every((segment) => isArchitectureSegment(segment, isValidVisual)), `${name}.continuations`);
    }
  };
  validateArchitecture(scenario.beforeArchitecture, "beforeArchitecture");
  if (scenario.wave !== "C" || scenario.afterArchitecture !== undefined) {
    validateArchitecture(scenario.afterArchitecture, "afterArchitecture");
    valid(isText(scenario.afterArchitecture.verification), "afterArchitecture.verification");
  }

  valid(Array.isArray(scenario.relatedRefs) && unique(scenario.relatedRefs) &&
    [...scenario.relatedRefs].every((ref) => isText(ref) && isKnownReference(ref)), "relatedRefs");
  valid(Array.isArray(scenario.sources) && scenario.sources.length > 0 && [...scenario.sources].every((source) =>
    isRecord(source) && isText(source.label) && isText(source.url) && isOfficialSource(source.url)), "sources");
  valid(isReviewDate(scenario.reviewedAt), "reviewedAt");
  return scenario;
}

export function validateWellArchitectedScenarios(scenarios, context) {
  if (!Array.isArray(scenarios) || !scenarios.length) throw new Error("Lista de cenários Well-Architected inválida.");
  const ids = new Set();
  for (const scenario of scenarios) {
    validateWellArchitectedScenario(scenario, context);
    if (ids.has(scenario.id)) throw new Error(`Cenário Well-Architected repetido: ${scenario.id}.`);
    ids.add(scenario.id);
  }
  return scenarios;
}
