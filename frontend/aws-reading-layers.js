import { readingLayers } from "./data/aws-library/visual/reading-layers.js";
import { e } from "./ui.js";

const split = (items, layer) => {
  const advanced = new Set(layer?.advanced ?? []);
  return [items.filter((_, index) => !advanced.has(index)), items.filter((_, index) => advanced.has(index))];
};
const deepen = (layer, body) => `<details class="aws-library-deepen"><summary>Aprofundar: ${e(layer.label)}</summary>${body}</details>`;

/** Lista com a camada essencial primeiro e a de aprofundamento por último, com o rótulo da camada. Não usa bloco
 * recolhível porque a lista já fica dentro de um bloco recolhido da ficha (sem acordeão dentro de acordeão). */
export function labeledLayerList(reference, field, items) {
  const layer = readingLayers[reference]?.[field];
  const [essential, advanced] = split(items, layer);
  const list = (values) => `<ul>${values.map((value) => `<li>${e(value)}</li>`).join("")}</ul>`;
  return list(essential) + (advanced.length ? `<p class="aws-library-layer-label">Aprofundar: ${e(layer.label)}</p>${list(advanced)}` : "");
}

/** Bloco inteiro como aprofundamento, quando repete em outra forma o que já está visível. */
export function layeredBlock(reference, field, html) {
  const layer = readingLayers[reference]?.[field];
  return layer ? deepen(layer, html) : html;
}

/** Parágrafos com a mesma divisão em camadas. */
export function layeredParagraphs(reference, field, items) {
  const layer = readingLayers[reference]?.[field];
  const [essential, advanced] = split(items, layer);
  const paragraphs = (values) => values.map((value) => `<p>${e(value)}</p>`).join("");
  return paragraphs(essential) + (advanced.length ? deepen(layer, paragraphs(advanced)) : "");
}
