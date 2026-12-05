import { awsIconAsset, serviceIconAsset } from "./aws-library-icons.js";
import { edgeKinds, edgeLabel, edgePoints } from "./data/aws-library/diagrams/graph.js";
import { e } from "./ui.js";

function iconImage(reference, x, y, size) {
  if (!reference) return "";
  const [kind, id] = reference;
  const url = kind === "services" ? serviceIconAsset(id).url : awsIconAsset(kind, id);
  if (!url) return "";
  return `<rect class="aws-svg-icon-paper" x="${x - 2}" y="${y - 2}" width="${size + 4}" height="${size + 4}" rx="4"/>
    <image href="${e(url)}" x="${x}" y="${y}" width="${size}" height="${size}"/>`;
}

function groupGraphic({ title, kind, box: [x, y, w, h], icon }) {
  return `<g class="aws-svg-group" data-boundary="${e(kind)}">
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9"/>
    ${iconImage(icon && ["groups", icon], x + 10, y + 7, 19)}
    <text x="${x + (icon ? 36 : 13)}" y="${y + 22}">${e(title)}</text>
  </g>`;
}

function nodeGraphic({ box: [x,y,w,h], title, subtitle, icon }) {
  return `<g class="aws-svg-node">
    <rect class="aws-svg-node-box" x="${x}" y="${y}" width="${w}" height="${h}" rx="9"/>
    ${iconImage(icon, x + 10, y + (h - 32) / 2, 32)}
    <text x="${x + 51}" y="${y + (subtitle ? 27 : 38)}">${e(title)}</text>
    ${subtitle ? `<text class="aws-svg-node-subtitle" x="${x + 51}" y="${y + 46}">${e(subtitle)}</text>` : ""}
  </g>`;
}

function edgeGraphic(nodes, edge, marker) {
  const points = edgePoints(nodes, edge);
  const [x, y] = edgeLabel(points, edge);
  const path = points.map((point, i) => (i ? "L" : "M") + point.join(" ")).join(" ");
  return `<g class="aws-svg-connector" data-edge="${e(edge.kind || "default")}">
    <path d="${path}" marker-end="url(#${marker})"${edge.both ? ` marker-start="url(#${marker})"` : ""}/>
    ${edge.label ? `<text x="${x}" y="${y}" text-anchor="middle">${e(edge.label)}</text>` : ""}
  </g>`;
}

function exportedDrawing(graph) {
  const [w,h] = graph.size;
  return `<g class="aws-svg-export">
    ${["light", "dark"].map((theme) => {
      const url = new URL(`./assets/aws-diagrams/${graph.export}-${theme}.svg`, import.meta.url);
      return `<image class="aws-svg-export-${theme}" href="${e(url.href)}" width="${w}" height="${h}"/>`;
    }).join("")}
    ${graph.groups.map(({ icon, box: [x, y] }) => iconImage(icon && ["groups", icon], x + 10, y + 7, 19)).join("")}
    ${graph.nodes.map(({ icon, box: [x, y] }) => iconImage(icon, x + 10, y + 16.5, 32)).join("")}
  </g>`;
}

function lessonDetails({ steps, result, limits, sources }) {
  return `<ol aria-label="Etapas do cenário visual">${steps.map((step) => `<li>${e(step)}</li>`).join("")}</ol>
    <p><strong>Resultado esperado</strong> ${e(result)}</p>
    <p><strong>Limitações do cenário</strong></p><ul>${limits.map((limit) => `<li>${e(limit)}</li>`).join("")}</ul>
    <p><strong>Referências oficiais do cenário</strong></p><ul>${sources.map(({ label, url }) =>
      `<li><a class="text-link" href="${e(url)}" target="_blank" rel="noopener noreferrer">${e(label)}</a></li>`).join("")}</ul>`;
}

export function diagramFigure(graph, id) {
  const [w, h] = graph.size;
  const key = e(`aws-diagram-${id}`);
  const marker = `${key}-arrow`;
  const nodes = new Map(graph.nodes.map((node) => [node.id, node]));
  const groups = graph.groups ?? [];
  const kinds = [...new Set(graph.edges.map((edge) => edge.kind || "default"))];
  return `<figure class="aws-diagram" aria-labelledby="${key}-title" data-layout="${graph.export ? "drawio" : "native"}">
    <figcaption>
      <div class="aws-diagram-caption">
        <p class="aws-diagram-kind">${graph.type === "process" ? "Fluxo didático" : graph.type === "comparison" ? "Comparação visual" : "Arquitetura didática"}</p>
        <h3 id="${key}-title">${e(graph.title)}</h3>
        <p>${e(graph.summary)}</p>
        ${graph.lesson ? `<p><strong>Cenário visual</strong> ${e(graph.lesson.scenario)}</p>` : ""}
        ${graph.focus?.[id] ? `<p><strong>Nesta ficha</strong> ${e(graph.focus[id])}</p>` : ""}
      </div>
      <button type="button" class="button secondary aws-diagram-expand" data-aws-diagram-expand
        aria-haspopup="dialog" aria-label="Ampliar diagrama de ${e(graph.title)}">Ampliar</button>
    </figcaption>
    <p class="aws-diagram-pan">Deslize ou use as setas para percorrer o diagrama.</p>
    <div class="aws-diagram-frame">
      <div class="aws-diagram-scroll" role="region" aria-label="Diagrama com rolagem horizontal" tabindex="0">
        <svg class="aws-diagram-canvas" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-labelledby="${key}-title">
          ${graph.export ? exportedDrawing(graph) : `
            <defs><marker id="${marker}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path class="aws-svg-arrow" d="M 0 0 L 10 5 L 0 10 Z"/></marker></defs>
            ${groups.map(groupGraphic).join("")}
            ${graph.edges.map((edge) => edgeGraphic(nodes, edge, marker)).join("")}
            ${graph.nodes.map(nodeGraphic).join("")}`}
        </svg>
      </div>
    </div>
    <ul class="aws-diagram-legend" aria-label="Legenda dos fluxos">${kinds.map((kind) =>
      `<li><span data-edge="${e(kind)}" aria-hidden="true"></span>${e(edgeKinds[kind])}</li>`).join("")}</ul>
    <details class="aws-diagram-description">
      <summary>Descrição do diagrama</summary>
      ${groups.length ? `<p>Limites ou agrupamentos. ${groups.map(({ title }) => e(title)).join(" · ")}.</p>` : ""}
      <ul>${graph.edges.map(({ from, to, label, both }) =>
        `<li>${e(nodes.get(from).title)} ${both ? "↔" : "→"} ${e(nodes.get(to).title)}${label ? ` · ${e(label)}` : ""}</li>`).join("")}</ul>
      ${graph.lesson ? lessonDetails(graph.lesson) : ""}
    </details>
    <dialog class="aws-diagram-dialog" aria-labelledby="${key}-dialog-title">
      <header><h2 id="${key}-dialog-title">${e(graph.title)}</h2>
      <form method="dialog"><button type="submit" class="button secondary" autofocus>Fechar</button></form></header>
    </dialog>
  </figure>`;
}
