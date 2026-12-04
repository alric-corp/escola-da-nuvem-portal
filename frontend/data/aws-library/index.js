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

const code = "CLF-C02";
/** @type {Record<string, ServiceContent[]>} */
const byCategory = { ...platformServices, ...operationsServices, ...connectedServices };
const collator = new Intl.Collator("pt-BR", { sensitivity: "base", numeric: true });
const categories = clfC02Categories.map((category) => ({ ...category, count: byCategory[category.id].length }));
const services = categories.flatMap(({ id }) =>
  byCategory[id].map((service) => ({ ...service, category: id, certificationCodes: [code] }))
    .sort((a, b) => collator.compare(a.name, b.name)),
);

export const awsLibraryCertifications = [{
  id: "clf-c02",
  code,
  title: "AWS Certified Cloud Practitioner",
  badge: "./assets/practitioner.png",
  description: "Serviços e conceitos essenciais para o exame. Consulte exemplos, arquiteturas simples e diferenças entre serviços que costumam ser confundidos.",
  guideUrl: "https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/clf-02-in-scope-services.html",
  categories,
  services,
}];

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
