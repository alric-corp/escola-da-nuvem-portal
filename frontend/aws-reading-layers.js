import { readingLayers } from "./data/aws-library/visual/reading-layers.js";
import { e } from "./ui.js";

const split = (items, layer) => {
  const advanced = new Set(layer?.advanced ?? []);
  return [items.filter((_, index) => !advanced.has(index)), items.filter((_, index) => advanced.has(index))];
};
const deepen = (layer, body) => `<details class="aws-library-deepen"><summary>Aprofundar: ${e(layer.label)}</summary>${body}</details>`;

/** Lista com a camada essencial visível e o aprofundamento em bloco nativo recolhível. */
export function layeredList(reference, field, items) {
  const layer = readingLayers[reference]?.[field];
  const [essential, advanced] = split(items, layer);
  const list = (values) => `<ul>${values.map((value) => `<li>${e(value)}</li>`).join("")}</ul>`;
  return list(essential) + (advanced.length ? deepen(layer, list(advanced)) : "");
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
