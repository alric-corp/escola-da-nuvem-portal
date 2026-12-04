import { awsLibraryHref } from "./aws-library-navigation.js";

const flashRef = /^[sfc]:[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function flashcardRoute(certification, refs = []) {
  const selected = [...new Set(refs)].filter((ref) => flashRef.test(ref)).sort();
  return `${certification}/flashcards${selected.length ? `/relacionados/${selected.join(",")}` : ""}`;
}

export function cleanFlashcardHref(certification, refs, current = location.href) {
  const environment = new URL(current);
  const address = new URL(environment.pathname, environment.origin);
  if (environment.searchParams.get("demo") === "1") address.searchParams.set("demo", "1");
  return awsLibraryHref(flashcardRoute(certification, refs), address.href);
}

export function resolveFlashcardFilter(segments) {
  if (!segments.length) return { mode: "daily", refs: [] };
  if (segments.length === 1 && segments[0] === "dificuldades") return { mode: "mistakes", refs: [] };
  if (segments[0] !== "relacionados" || segments.length !== 2 || segments[1].length > 5500) return null;
  const refs = segments[1].split(",");
  if (!refs.every((ref) => flashRef.test(ref))) return null;
  return { mode: "related", refs: [...new Set(refs)] };
}
