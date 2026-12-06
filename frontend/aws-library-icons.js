import { awsIconCatalog } from "./assets/aws-icons/catalog.js";
import { awsLibraryService } from "./data/aws-library/index.js";
import { e, icon } from "./ui.js";

export function awsIconAsset(kind, id) {
  const family = Object.hasOwn(awsIconCatalog, kind) && awsIconCatalog[kind];
  if (!family || typeof family !== "object" || !Object.hasOwn(family, id)) return null;
  const file = `./assets/aws-icons/${kind}/${id}.svg`;
  return new URL(file, import.meta.url).href;
}

export function serviceIconAsset(id) {
  const specific = awsIconAsset("services", id);
  if (specific) return { url: specific, type: "service" };
  const category = awsIconAsset("categories", awsLibraryService(id)?.category);
  if (category) return { url: category, type: "category-fallback" };
  return { url: null, type: "neutral" };
}

/**
 * Variantes oficiais de um ícone por tema. A AWS publica a versão para fundo escuro somente dos ícones gerais
 * com glifo escuro (família "resources-dark"). Serviços, categorias, grupos e os demais recursos foram
 * desenhados para os dois fundos e usam o mesmo arquivo nos dois temas.
 * @returns {{ light: string | null, dark: string | null, type: string }}
 */
export function awsIconVariants(kind, id) {
  const { url, type } = kind === "services" ? serviceIconAsset(id) : { url: awsIconAsset(kind, id), type: kind };
  if (!url) return { light: null, dark: null, type: "neutral" };
  return { light: url, dark: kind === "resources" ? awsIconAsset("resources-dark", id) : null, type };
}

// Classes compartilhadas por placas, fluxos e diagramas: o CSS mostra só a variante do tema resolvido
// (Claro, Escuro ou Sistema), sem filtro, sem placa e sem alterar a geometria do arquivo oficial.
export const iconThemeClass = { light: "aws-icon-light", dark: "aws-icon-dark" };

export function awsIconImages({ light, dark }, { size = 40, eager = false } = {}) {
  if (!light) return "";
  const image = (url, theme) => `<img${theme ? ` class="${iconThemeClass[theme]}"` : ""} src="${e(url)}" width="${size}" height="${size}" alt="" loading="${eager ? "eager" : "lazy"}" decoding="async">`;
  return dark ? image(light, "light") + image(dark, "dark") : image(light);
}

export function awsIconTile(kind, id, { size = 40, eager = false, fallback = "book" } = {}) {
  const variants = awsIconVariants(kind, id);
  return `<span class="aws-icon-tile" data-aws-icon="${variants.type}" aria-hidden="true">
    ${variants.light ? awsIconImages(variants, { size, eager }) : icon(fallback, size)}
  </span>`;
}

export function comparisonIcon(participant) {
  if (awsIconAsset("resources", participant.id)) return ["resources", participant.id];
  if (participant.ref[0] === "service") return ["services", participant.ref[1]];
  return ["concept", participant.id];
}
