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
 * @property {string} name Nome curto oficial, como a AWS o usa depois da primeira menção (Amazon EC2, IAM).
 * @property {string} [fullName] Nome oficial por extenso, só quando a AWS define uma sigla (Amazon Elastic Compute Cloud).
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

// Nome curto e nome por extenso: os dois aparecem na ficha e nas listagens e entram na busca.
export const awsServiceNames = (service) => service.fullName ? [service.name, service.fullName] : [service.name];

// #103: título de apresentação "Marca + sigla (expansão sem a marca)", como Amazon EC2 (Elastic Compute Cloud).
// A marca vem do nome por extenso do inventário, nunca de heurística: IAM e ACM, sem prefixo no nome curto, ficam
// AWS IAM e AWS ACM porque o nome oficial é "AWS ...". Sem `fullName`, o título é o nome curto, sem parênteses.
// Só apresentação: `name`, `fullName`, busca e ordenação continuam usando os campos armazenados.
const awsBrands = ["Amazon", "AWS"];
export function awsServiceTitle({ name, fullName }) {
  if (!fullName) return { short: name, expansion: "", text: name };
  const brand = awsBrands.find((candidate) => fullName.startsWith(`${candidate} `));
  const short = !brand || name.startsWith(`${brand} `) ? name : `${brand} ${name}`;
  const expansion = brand ? fullName.slice(brand.length + 1) : fullName;
  return { short, expansion, text: `${short} (${expansion})` };
}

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
    return matchesAwsLibrarySearch([...awsServiceNames(service), service.slug, ...service.aliases, service.summary, categoryName], terms);
  });
}
