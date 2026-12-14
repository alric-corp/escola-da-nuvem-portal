import { awsLibraryCertifications, awsLibrarySearchTerms, awsServiceNames, matchesAwsLibrarySearch } from "../data/aws-library/index.js";
import { clfEdition, libraryCoverage } from "../data/aws-library/certifications.js";
import { getFundamental } from "../data/aws-library/clf-c02/fundamentals/index.js";
import infrastructure from "./infrastructure.js";
import networkSecurity from "./network-security.js";
import conceptsIntegration from "./concepts-integration.js";
import transferTools from "./transfer-tools.js";

/** @typedef {{id: string, label: string, ref: ["service" | "fundamental", string], values: string[], when: string, limits: string, keywords: string[], scenario: {situation: string, reason: string}, flow?: string[], feature?: boolean, scope?: "in-scope" | "context" | "out-of-scope"}} Participant */
export const comparisonCatalog = "clf-c02/comparador";
export const minSelected = 2;
export const maxSelected = 4;

export const comparisonCategories = [
  { id: "computacao", name: "Computação e contêineres", accent: "slate", icon: "grid" },
  { id: "armazenamento", name: "Armazenamento", accent: "teal", icon: "inbox" },
  { id: "bancos-de-dados", name: "Bancos de dados", accent: "violet", icon: "grid" },
  { id: "redes", name: "Redes", accent: "teal", icon: "network" },
  { id: "integracao", name: "Integração", accent: "violet", icon: "network" },
  { id: "seguranca", name: "Segurança e governança", accent: "slate", icon: "library" },
  { id: "finops", name: "Custos e modelos de compra", accent: "teal", icon: "grid" },
  { id: "inteligencia-artificial", name: "Inteligência artificial", accent: "violet", icon: "message" },
  { id: "analytics", name: "Analytics", accent: "slate", icon: "grid" },
  { id: "conceitos", name: "Conceitos fundamentais", accent: "violet", icon: "book" },
];
export const comparisonCategory = (id) => comparisonCategories.find((category) => category.id === id);

const certification = awsLibraryCertifications.find(({ code }) => code === "CLF-C02");
const services = new Map(certification.services.map((service) => [service.slug, service]));
export const comparisons = [...infrastructure, ...networkSecurity, ...conceptsIntegration, transferTools].map((group) => ({
  ...group,
  slug: group.id,
  certificationCodes: [certification.code],
  coverage: [libraryCoverage(clfEdition, group.participants.filter(({ scope }) => scope !== "out-of-scope")
    .flatMap(({ ref: [kind, id] }) => kind === "service" ? services.get(id).coverage[0].tasks : getFundamental(id).tasks),
  "comparative", "foundational", "reviewed")],
  reviewedAt: group.reviewedAt ?? "2026-12-04",
  initial: group.initial ?? group.participants.slice(0, minSelected).map(({ id }) => id),
}));
const byId = new Map(comparisons.map((group) => [group.id, group]));
export const getComparison = (id) => byId.get(id);

export function comparisonReference([kind, id]) {
  if (kind === "service") {
    const service = services.get(id);
    return service && { path: `${certification.id}/${id}`, title: service.name, search: [...awsServiceNames(service), ...service.aliases] };
  }
  if (kind === "fundamental") {
    const topic = getFundamental(id);
    return topic && { path: `${certification.id}/fundamentos/${id}`, title: topic.title, search: [topic.title, topic.english, ...topic.keywords, ...(topic.aliases ?? [])] };
  }
}

export function filterComparisons({ query = "", category = "" } = {}) {
  const terms = awsLibrarySearchTerms(query);
  return comparisons.filter((group) => {
    if (category && group.category !== category) return false;
    return matchesAwsLibrarySearch([
      group.title, group.description, comparisonCategory(group.category).name,
      ...group.participants.flatMap(({ id, label, keywords, ref }) =>
        [id, label, ...keywords, ...(comparisonReference(ref)?.search ?? [])]),
    ], terms);
  });
}

const maxFor = (group) => Math.min(maxSelected, group.participants.length);

function validSelection(group, ids) {
  return Array.isArray(ids) && ids.length >= minSelected && ids.length <= maxFor(group)
    && new Set(ids).size === ids.length && ids.every((id) => group.participants.some((item) => item.id === id));
}

export function selectedParticipants(group, ids) {
  const selected = validSelection(group, ids) ? ids : group.initial;
  return group.participants.filter(({ id }) => selected.includes(id));
}

export function toggleParticipant(group, ids, id, checked) {
  if (!group.participants.some((participant) => participant.id === id)) return ids;
  const next = checked ? [...new Set([...ids, id])] : ids.filter((selected) => selected !== id);
  return validSelection(group, next) ? selectedParticipants(group, next).map((participant) => participant.id) : ids;
}

export function comparisonPath(group, ids) {
  const path = `${comparisonCatalog}/${group.slug}`;
  return ids ? `${path}/${selectedParticipants(group, ids).map(({ id }) => id).join(",")}` : path;
}

// Reverse lookup uses canonical IDs so cards and future practice links follow the same catalog.
export function comparisonsForReference(kind, id) {
  return comparisons.flatMap((group) => {
    const related = group.participants.filter(({ ref }) => ref[0] === kind && ref[1] === id).map((participant) => participant.id);
    if (!related.length) {
      return group.relatedRefs?.some((ref) => ref[0] === kind && ref[1] === id) ? [{ group, path: comparisonPath(group) }] : [];
    }
    const selection = group.initial.some((participant) => related.includes(participant)) ? group.initial :
      [...new Set([...related, ...group.initial])].slice(0, maxFor(group));
    return [{ group, path: comparisonPath(group, selection) }];
  });
}
