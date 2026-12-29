import { awsLibraryHref, resolveAwsLibraryRoute } from "./aws-library-navigation.js";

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

// Os atalhos simples da Jornada também participam do retorno por entrada de
// histórico. Preserve os IDs da própria Jornada nas recomendações dinâmicas.
export function markJourneyFlashcards(root) {
  const seen = new Map();
  for (const link of root.querySelectorAll(".study-journey a[data-aws-library-path]:not([id])")) {
    const path = link.dataset.awsLibraryPath;
    const { flashcards } = resolveAwsLibraryRoute(path);
    const filter = flashcards && resolveFlashcardFilter(flashcards);
    if (!filter) continue;
    const section = link.closest("section")?.getAttribute("aria-labelledby") || "journey";
    const key = `flash-origin-${section}-${filter.mode}`;
    const index = seen.get(key) || 0;
    seen.set(key, index + 1);
    link.id = `${key}-${index}`;
    link.dataset.studyJourneyOrigin = "";
  }
}

// Só a navegação iniciada no convite real pode guardar a montagem validada.
// Nada da resposta, do histórico ou da posição é serializado em URL ou storage.
export function captureFlashcardSource(link, path, { owner, generation, challengeRefs }) {
  if (!link || !owner) return null;
  const destination = link.dataset.awsLibraryPath;
  const origin = { owner, generation, destination, sourceEntry: window.navigation?.currentEntry?.key };
  if (link.matches(".study-journey [data-study-journey-origin]")) return { ...origin, journey: true };
  if (!path) return null;
  const { certification, service, foundation, challenge } = resolveAwsLibraryRoute(path);
  const root = link.closest("[data-challenge-root]");
  if (root) {
    if (!challengeRefs?.length || root.dataset.challengeRoot !== challenge ||
        !link.closest("[data-challenge-result]:not([hidden]) [data-study-guidance]:not([hidden])") ||
        flashcardRoute(certification.id, challengeRefs) !== destination) return null;
  } else {
    const ref = service ? `s:${service.slug}` : foundation ? `f:${foundation}` : null;
    if (!ref || link.closest("[data-flashcard-ref]")?.dataset.flashcardRef !== ref ||
        flashcardRoute(certification.id, [ref]) !== destination) return null;
  }
  return { ...origin, path, root, top: link.getBoundingClientRect().top };
}

export function focusFlashcardSource(source) {
  const container = source.root || document.querySelector(".aws-library-page [data-flashcard-ref]");
  return focusLinkAt(container?.querySelector(`a[data-aws-library-path="${CSS.escape(source.destination)}"]`), source.top);
}

/** Dá foco ao link de origem na mesma altura da tela em que ele estava, abrindo os blocos que o contêm. */
export function focusLinkAt(link, previousTop) {
  if (!link?.isConnected) return false;
  for (let details = link.closest("details"); details; details = details.parentElement.closest("details")) details.open = true;
  if (!link.checkVisibility()) return false;
  link.focus({ preventScroll: true });
  const rect = link.getBoundingClientRect();
  const viewport = getComputedStyle(document.documentElement);
  const minimum = parseFloat(viewport.scrollPaddingTop) || 0;
  const maximum = innerHeight - (parseFloat(viewport.scrollPaddingBottom) || 0) - rect.height;
  const top = Math.max(minimum, Math.min(previousTop, maximum));
  window.scrollBy({ top: rect.top - top, behavior: "instant" });
  return true;
}
