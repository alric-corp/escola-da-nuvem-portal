import { awsIconAsset, serviceIconAsset } from "./aws-library-icons.js";
import { pictogram, pictogramNames } from "./aws-visual-pictograms.js";
import { e } from "./ui.js";

// Papéis dos participantes de um fluxo didático. Cada papel tem forma própria no CSS (aws-visual.css):
// serviços e recursos AWS usam o ícone oficial sem moldura; os demais papéis usam pictogramas neutros.
export const flowKinds = {
  service: "Serviço AWS",
  resource: "Recurso AWS",
  actor: "Pessoa ou equipe",
  system: "Sistema ou rede",
  data: "Dado, documento ou mensagem",
  event: "Evento",
  action: "Ação ou solicitação",
  decision: "Decisão ou regra",
  result: "Resultado",
  risk: "Falha ou alerta",
};
const official = new Set(["services", "resources"]);

// Referência visual: "services/lambda", "resources/queue" ou "pictogram/user".
export function visualReference(reference) {
  const [family, id] = String(reference).split("/");
  if (family === "pictogram") return pictogramNames.includes(id) ? { family, id } : null;
  if (family === "services") return serviceIconAsset(id).type === "service" ? { family, id } : null;
  if (family === "resources" || family === "groups") return awsIconAsset(family, id) ? { family, id } : null;
  return null;
}

export function flowIcon(reference, size = 40) {
  const resolved = visualReference(reference);
  if (!resolved) return "";
  const { family, id } = resolved;
  if (family === "pictogram") return pictogram(id, Math.round(size * 0.6));
  const light = family === "services" ? serviceIconAsset(id).url : awsIconAsset(family, id);
  const dark = family === "resources" ? awsIconAsset("resources-dark", id) : null;
  const image = (url, theme) => `<img${theme ? ` class="aws-visual-icon-${theme}"` : ""} src="${e(url)}" width="${size}" height="${size}" alt="" loading="lazy" decoding="async">`;
  return dark ? image(light, "light") + image(dark, "dark") : image(light);
}

function figure(kind, reference) {
  const family = String(reference).split("/")[0];
  return `<span class="aws-flow-figure" data-flow-kind="${e(kind)}"${official.has(family) ? " data-official" : ""} aria-hidden="true">${flowIcon(reference)}</span>`;
}

// Anotação compacta "papel:família/id", por exemplo "service:services/lambda" ou "actor:pictogram/user".
export function parseVisual(value) {
  const [kind, reference] = String(value).split(":");
  return Object.hasOwn(flowKinds, kind) && visualReference(reference) ? [kind, reference] : null;
}

const typedNodes = (nodes, visual) => Array.isArray(visual?.nodes) && visual.nodes.length === nodes.length &&
  visual.nodes.every((value) => parseVisual(value));

/**
 * Percurso didático. Com `nodes`, desenha a sequência de participantes e lista as etapas abaixo. Sem `nodes`,
 * apresenta as etapas numeradas. `visual` acrescenta o papel e o ícone de cada participante, sem alterar o texto.
 */
export function architectureFlow(flow, nodes, visual) {
  const schematic = Boolean(nodes?.length);
  const steps = schematic ? nodes : flow;
  const typed = schematic && typedNodes(nodes, visual);
  const participants = !schematic && Array.isArray(visual?.steps) && visual.steps.length === flow.length ? visual.steps : null;
  const item = (step, index) => {
    const [kind, reference] = typed ? parseVisual(visual.nodes[index]) : [];
    const extras = participants?.[index]?.filter(visualReference) ?? [];
    return `<li${typed ? ` data-flow-kind="${e(kind)}"` : ""}><span>${e(step)}</span>${typed ? figure(kind, reference) : ""}${
      extras.length ? `<span class="aws-flow-participants" aria-hidden="true">${extras.map((reference) => flowIcon(reference, 24)).join("")}</span>` : ""}${
      index < steps.length - 1 ? '<span class="aws-library-flow-arrow" aria-hidden="true">→</span>' : ""}</li>`;
  };
  return `<ol class="aws-library-flow${schematic ? " aws-library-flow-nodes" : ""}"${typed ? ' data-flow-visual="typed"' : ""} role="list" aria-label="${schematic ? "Percurso do fluxo" : "Etapas do fluxo"}">
    ${steps.map(item).join("")}
  </ol>
  ${schematic && flow.length ? `<ol class="aws-library-flow-detail" aria-label="Etapas do fluxo">${flow.map((step) => `<li>${e(step)}</li>`).join("")}</ol>` : ""}`;
}

/** Lista de componentes com o ícone oficial de cada serviço ou recurso identificado. */
export function componentList(components, references = []) {
  return `<ul class="aws-library-components">${components.map((component, index) => {
    const reference = references[index] && visualReference(references[index]) ? references[index] : null;
    return `<li${reference ? " data-component-icon" : ""}>${reference ? `<span class="aws-component-icon" aria-hidden="true">${flowIcon(reference, 24)}</span>` : ""}<span>${e(component)}</span></li>`;
  }).join("")}</ul>`;
}
