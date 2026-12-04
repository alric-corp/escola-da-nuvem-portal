import { clfEdition, libraryCoverage, libraryEditions } from "./certifications.js";
import { clfServiceTasks } from "./clf-c02/scope.js";
import { clfC02Categories } from "./clf-c02/categories.js";
import { platformServices } from "./clf-c02/platform.js";
import { operationsServices } from "./clf-c02/operations.js";
import { connectedServices } from "./clf-c02/connected-services.js";

/** @typedef {{ label: string, url: string }} OfficialLink */
/** @typedef {{ scenario: string, nodes?: string[], components: string[], flow: string[], result: string }} ArchitectureExample */
/**
 * @typedef {Object} ServiceContent
 * @property {string} slug
 * @property {string} name
 * @property {string[]} aliases
 * @property {"essencial" | "importante" | "complementar"} examRelevance
 * @property {string} summary
 * @property {string} whatIs
 * @property {string[]} useCases
 * @property {string} analogy
 * @property {string} concreteExample
 * @property {ArchitectureExample} architectureExample
 * @property {string[]} commonPitfalls
 * @property {string[]} relatedServices
 * @property {OfficialLink[]} officialLinks
 * @property {string[]} [tags]
 */

/** @type {Record<string, ServiceContent[]>} */
const byCategory = { ...platformServices, ...operationsServices, ...connectedServices };
const collator = new Intl.Collator("pt-BR", { sensitivity: "base", numeric: true });
const categories = clfC02Categories;
const canonicalServices = categories.flatMap(({ id }) =>
  byCategory[id].map((service) => ({ ...service, category: id }))
    .sort((a, b) => collator.compare(a.name, b.name)),
);
const services = canonicalServices.map((service) => ({
  ...service,
  coverage: [libraryCoverage(clfEdition, clfServiceTasks(service), "in-scope", "foundational", "reviewed")],
  certificationCodes: [clfEdition.code],
}));
const bySlug = new Map(services.map((service) => [service.slug, service]));
export const awsLibraryService = (slug) => bySlug.get(slug);

// O recorte contém referências às entidades canônicas. Uma edição passa a
// apresentar conteúdo quando há associações revisadas para o seu guia.
export const awsLibraryCertifications = libraryEditions.map((edition) => {
  const included = services.filter((service) => service.coverage.some((coverage) =>
    coverage.certification === edition.code && coverage.guideVersion === edition.guideVersion && coverage.review === "reviewed"));
  return {
    ...edition,
    services: included,
    categories: categories.map((category) => ({
      ...category, count: included.filter((service) => service.category === category.id).length,
    })).filter(({ count }) => count),
  };
});

const searchable = (value) => value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase()
  .replace(/[^\p{Letter}\p{Number}]+/gu, " ").trim();

export const awsLibrarySearchTerms = (query) => searchable(query).split(" ").filter(Boolean);

export function matchesAwsLibrarySearch(values, terms) {
  const text = searchable(values.join(" "));
  return terms.every((term) => text.includes(term));
}

export function filterAwsLibraryServices(certification, { query = "", category = "", essentials = false } = {}) {
  const terms = awsLibrarySearchTerms(query);
  return certification.services.filter((service) => {
    if (category && service.category !== category) return false;
    if (essentials && service.examRelevance !== "essencial") return false;
    if (!terms.length) return true;
    const categoryName = certification.categories.find(({ id }) => id === service.category)?.name || "";
    return matchesAwsLibrarySearch([service.name, service.slug, ...service.aliases, service.summary, categoryName], terms);
  });
}
