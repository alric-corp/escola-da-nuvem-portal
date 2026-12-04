import { awsLibraryCertifications } from "./data/aws-library/index.js";

const queryKey = "biblioteca";
export const awsLibraryPath = (search) => new URLSearchParams(search).get(queryKey);
export const awsLibraryHome = awsLibraryCertifications[0].id;

export function awsLibraryHref(path, current = location.href) {
  const url = new URL(current);
  if (path === null) url.searchParams.delete(queryKey);
  else {
    url.searchParams.set(queryKey, path);
    url.searchParams.delete("simulados");
  }
  url.hash = "";
  return url.pathname + url.search;
}

export function resolveAwsLibraryRoute(path) {
  const [id, slug, ...rest] = (path || awsLibraryHome).split("/");
  const certification = awsLibraryCertifications.find((entry) => entry.id === id);
  if (certification?.code === "CLF-C02" && slug === "fundamentos" && rest.length <= 1 && rest[0] !== "") {
    return { certification, service: null, unknown: false, foundation: rest[0] ?? "" };
  }
  if (certification?.code === "CLF-C02" && slug === "comparador") {
    const [group, participants] = rest;
    return {
      certification, service: null, unknown: false,
      comparison: rest.length > 2 || group === "" ? null : group ?? "",
      participants: participants?.split(","),
    };
  }
  if (certification?.code === "CLF-C02" && slug === "flashcards")
    return { certification, service: null, unknown: false, flashcards: rest };
  const service = slug && certification?.services.find((entry) => entry.slug === slug);
  return {
    certification: certification || awsLibraryCertifications[0],
    service: rest.length ? null : service || null,
    unknown: !certification || (slug !== undefined && !service) || rest.length > 0,
  };
}
