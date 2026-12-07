import { flashcardRoute } from "../aws-flashcards-navigation.js";
import { e, icon, plural } from "../ui.js";
import { routeAttrs } from "./aws-library.js";

const response = await fetch(new URL("../data/aws-flashcards/references.json", import.meta.url));
if (!response.ok) throw new Error("Referências dos flashcards indisponíveis.");
export const flashcardReferences = await response.json();

export function renderFlashcardLink(ref, certificationId, layout = "") {
  const item = flashcardReferences[ref];
  if (!item?.count) return "";
  // Variante compacta de "Praticar", na ficha de serviço: mesmo destino e mesma contagem, sem painel.
  if (layout === "service") return `<section class="aws-practice-item" aria-labelledby="flashcard-link-heading">
    <h3 id="flashcard-link-heading">Estude com Flashcards</h3>
    <p>${e(plural(item.count, "cartão relacionado", "cartões relacionados"))}</p>
    <a class="text-link" ${routeAttrs(flashcardRoute(certificationId, [ref]))}>Ver cartões relacionados ${icon("arrow", 16)}</a>
  </section>`;
  return `<section class="learning-panel flashcard-link-panel" aria-labelledby="flashcard-link-heading">
    <h2 id="flashcard-link-heading">Estude com Flashcards</h2>
    <p>${e(plural(item.count, "cartão relacionado", "cartões relacionados"))} a este conteúdo.</p>
    <a class="text-link" ${routeAttrs(flashcardRoute(certificationId, [ref]))}>Ver cartões relacionados ${icon("arrow", 16)}</a>
  </section>`;
}

export function hydrateFlashcardLink(root) {
  const mount = root?.querySelector("[data-flashcard-ref]");
  if (!mount) return;
  mount.innerHTML = renderFlashcardLink(mount.dataset.flashcardRef, mount.dataset.flashcardCertification, mount.dataset.practiceLayout);
}
