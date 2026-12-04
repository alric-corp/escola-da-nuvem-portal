import { diagramFigure } from "../aws-library-diagrams.js";
import { serviceDiagrams } from "../data/aws-library/diagrams/services.js";

export function serviceDiagram(id) {
  const diagram = Object.hasOwn(serviceDiagrams, id) && serviceDiagrams[id];
  return diagram ? diagramFigure(diagram, id) : "";
}

export function hydrateServiceDiagram(root) {
  const slot = root?.querySelector("[data-aws-diagram-service]");
  if (slot && !slot.firstElementChild) slot.innerHTML = serviceDiagram(slot.dataset.awsDiagramService);
}
