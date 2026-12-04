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

export function awsIconTile(kind, id, { size = 40, eager = false, fallback = "book" } = {}) {
  const { url, type } = kind === "services"
    ? serviceIconAsset(id)
    : { url: awsIconAsset(kind, id), type: kind };
  return `<span class="aws-icon-tile" data-aws-icon="${url ? type : "neutral"}" aria-hidden="true">
    ${url ? `<img src="${e(url)}" width="${size}" height="${size}" alt="" loading="${eager ? "eager" : "lazy"}" decoding="async">` :
      icon(fallback, size)}
  </span>`;
}

export function comparisonIcon(participant) {
  if (awsIconAsset("resources", participant.id)) return ["resources", participant.id];
  if (participant.ref[0] === "service") return ["services", participant.ref[1]];
  return ["concept", participant.id];
}
