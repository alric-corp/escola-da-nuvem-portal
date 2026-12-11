import { awsLibraryCertifications } from "./data/aws-library/index.js";
import { challengeCertification } from "./data/aws-challenges/catalog.js";
import { parseChallengeFilter } from "./aws-challenges-navigation.js";
import { catalogReadingFromStart, studyStartOverview } from "./data/aws-library/clf-c02/start-path.js";

const queryKey = "biblioteca";
export const awsLibraryPath = (search) => new URLSearchParams(search).get(queryKey);
export const awsLibraryHome = "certificacoes";
export const awsLibraryLegacyHome = awsLibraryCertifications[0].id;
const catalogSections = { categories: "categorias", tasks: "tarefas", alphabet: "servicos-a-z" };

export function awsLibraryCatalogPath(certificationId, view = "categories", categoryId) {
  const base = `${certificationId}/${catalogSections[view]}`;
  return categoryId ? `${base}/${categoryId}` : base;
}

export function awsLibraryHref(path, current = location.href) {
  const url = new URL(current);
  if (path === null) url.searchParams.delete(queryKey);
  else {
    url.searchParams.set(queryKey, path);
    url.searchParams.delete("jornada");
    url.searchParams.delete("simulados");
  }
  url.hash = "";
  return url.pathname + url.search;
}

export function resolveAwsLibraryRoute(path) {
  if (path === awsLibraryHome) return { home: true };
  if (path === studyStartOverview) return { ...resolveAwsLibraryRoute(awsLibraryLegacyHome), startPathOverview: true };
  if (path?.startsWith(`${studyStartOverview}/`)) {
    const reading = catalogReadingFromStart(path);
    if (reading) return { ...resolveAwsLibraryRoute(reading), startPathReading: true };
  }
  const [id, slug, ...rest] = (path || awsLibraryLegacyHome).split("/");
  const certification = awsLibraryCertifications.find((entry) => entry.id === id);
  if (certification?.areas.includes("services")) {
    const entry = Object.entries(catalogSections).find(([, segment]) => segment === slug);
    if (entry) {
      const [catalogView] = entry;
      const catalogCategory = rest.length === 1 && catalogView === "categories"
        ? certification.categories.find(({ id }) => id === rest[0])
        : undefined;
      if (!rest.length || catalogCategory)
        return { certification, service: null, unknown: false, catalogView, catalogCategory };
    }
  }
  if (id === challengeCertification && slug === "desafios" && rest[0] === "dominio") {
    const challengeFilter = parseChallengeFilter(rest.slice(1));
    return challengeFilter ? { certification, service: null, unknown: false, challenge: "", challengeFilter } :
      { certification, service: null, unknown: true };
  }
  if (id === challengeCertification && slug === "desafios" && rest.length <= 1 && rest[0] !== "") {
    return { certification, service: null, unknown: false, challenge: rest[0] ?? "" };
  }
  if (certification?.areas.includes("fundamentals") && slug === "fundamentos" && rest.length <= 1 && rest[0] !== "") {
    return { certification, service: null, unknown: false, foundation: rest[0] ?? "" };
  }
  if (certification?.areas.includes("comparison") && slug === "comparador") {
    const [group, participants] = rest;
    return {
      certification, service: null, unknown: false,
      comparison: rest.length > 2 || group === "" ? null : group ?? "",
      participants: participants?.split(","),
    };
  }
  if (certification?.areas.includes("flashcards") && slug === "flashcards")
    return { certification, service: null, unknown: false, flashcards: rest };
  const service = slug && certification?.services.find((entry) => entry.slug === slug);
  return {
    certification: certification || awsLibraryCertifications[0],
    service: rest.length ? null : service || null,
    unknown: !certification || (slug !== undefined && !service) || rest.length > 0,
  };
}
