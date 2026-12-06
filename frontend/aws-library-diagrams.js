import { awsIconVariants, iconThemeClass } from "./aws-library-icons.js";
import { ICON, blockedPath, boundaryKinds, edgeKindNames, edgeKinds, undirectedKinds } from "./data/aws-library/diagrams/graph.js";
import { e } from "./ui.js";

const kindLabels = { process: "Fluxo didático", comparison: "Comparação visual" };

// Mesma resolução de variantes das placas e dos fluxos: a versão Dark oficial substitui a clara no tema escuro.
function iconImage([family, id], x, y, size) {
  const { light, dark } = awsIconVariants(family, id);
  if (!light) return "";
  const attributes = `x="${x}" y="${y}" width="${size}" height="${size}"`;
  return dark ? `<image class="aws-svg-icon ${iconThemeClass.light}" href="${e(light)}" ${attributes}/>
    <image class="aws-svg-icon ${iconThemeClass.dark}" href="${e(dark)}" ${attributes}/>`
    : `<image class="aws-svg-icon" href="${e(light)}" ${attributes}/>`;
}

const stepsAttribute = (steps) => steps?.size ? ` data-steps="${[...steps].join(" ")}"` : "";

const GROUP_ICON = 24;
const filled = new Set(["public", "private", "lane"]);
const groupTitle = ({ title, titleLines = [title], box: [x, y], icon }) => {
  if (!title) return "";
  const left = x + (icon ? GROUP_ICON + 8 : 12);
  return titleLines.length === 1 ? `<text x="${left}" y="${y + 17}">${e(title)}</text>`
    : `<text>${titleLines.map((line, index) => `<tspan x="${left}" y="${y + 17 + index * 16}">${e(line)}</tspan>`).join("")}</text>`;
};

// As colunas do Comparador mantêm o título no próprio limite. Nos demais limites, título e ícone ficam numa
// camada acima das conexões, com halo da cor do fundo, para que nenhuma linha atravesse o texto.
function groupGraphic(item) {
  const { kind, box: [x, y, w, h] } = item;
  return `<g class="aws-svg-group" data-boundary="${e(kind)}">
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2"/>
    ${kind === "lane" ? groupTitle(item) : ""}
  </g>`;
}

function haloFor(item, groups) {
  if (filled.has(item.kind)) return item.kind;
  const [x, y] = item.box;
  const inside = groups.filter((other) => other !== item && filled.has(other.kind) &&
    other.box[0] <= x && other.box[1] <= y && other.box[0] + other.box[2] >= x + 1 && other.box[1] + other.box[3] >= y + 1);
  return inside.sort((a, b) => a.box[2] * a.box[3] - b.box[2] * b.box[3])[0]?.kind ?? "canvas";
}

function groupLabel(item, groups) {
  if (item.kind === "lane" || (!item.title && !item.icon)) return "";
  const [x, y] = item.box;
  return `<g class="aws-svg-group-label" data-boundary-label="${e(item.kind)}" data-halo="${haloFor(item, groups)}">
    ${item.icon ? iconImage(["groups", item.icon], x, y, GROUP_ICON) : ""}${groupTitle(item)}
  </g>`;
}

function nodeGraphic({ id, at: [cx, cy], icon, titleLines, subtitleLines }, steps) {
  const top = cy + ICON / 2 + 8;
  const title = titleLines.map((line, index) => `<tspan x="${cx}" y="${top + 12 + index * 16}">${e(line)}</tspan>`).join("");
  const subtitleTop = top + titleLines.length * 16;
  const subtitle = subtitleLines.map((line, index) => `<tspan x="${cx}" y="${subtitleTop + 12 + index * 15}">${e(line)}</tspan>`).join("");
  return `<g class="aws-svg-node" data-node="${e(id)}" data-icon-family="${e(icon[0])}"${stepsAttribute(steps)}>
    ${iconImage(icon, cx - ICON / 2, cy - ICON / 2, ICON)}
    <text class="aws-svg-node-title" text-anchor="middle">${title}</text>
    ${subtitle ? `<text class="aws-svg-node-subtitle" text-anchor="middle">${subtitle}</text>` : ""}
  </g>`;
}

// Cantos arredondados nas mudanças de direção, sem alterar os pontos da rota.
export function roundedPath(points, radius = 8) {
  let path = `M${points[0].join(" ")}`;
  for (let index = 1; index < points.length - 1; index++) {
    const [px, py] = points[index - 1], [cx, cy] = points[index], [nx, ny] = points[index + 1];
    const r = Math.min(radius, Math.hypot(cx - px, cy - py) / 2, Math.hypot(nx - cx, ny - cy) / 2);
    const toward = ([ax, ay], [bx, by], distance) => {
      const length = Math.hypot(bx - ax, by - ay) || 1;
      return [ax + (bx - ax) / length * distance, ay + (by - ay) / length * distance];
    };
    const before = toward([cx, cy], [px, py], r), after = toward([cx, cy], [nx, ny], r);
    path += ` L${before.map((value) => +value.toFixed(2)).join(" ")} Q${cx} ${cy} ${after.map((value) => +value.toFixed(2)).join(" ")}`;
  }
  return `${path} L${points.at(-1).join(" ")}`;
}

// Ponta aberta (tráfego de rede, resposta e mensagem assíncrona) ou cheia (demais tipos com sentido).
const openArrow = new Set(["traffic", "return", "async"]);
const markerFor = (kind, key) => undirectedKinds.has(kind) ? null : `${key}-${openArrow.has(kind) ? "open" : "arrow"}`;

const blockedMark = ([x, y]) => `<path class="aws-svg-blocked-mark" d="M${x - 6} ${y - 6} L${x + 6} ${y + 6} M${x + 6} ${y - 6} L${x - 6} ${y + 6}"/>`;

function edgeGraphic(edge, key) {
  const kind = edge.kind || "default";
  const steps = edge.step ? new Set([edge.step]) : null;
  const marker = markerFor(kind, key);
  const ends = marker ? ` marker-end="url(#${marker})"${edge.both ? ` marker-start="url(#${marker})"` : ""}` : "";
  let body;
  if (kind === "blocked") {
    const { points, mark } = blockedPath(edge.points);
    body = `<path d="${roundedPath(points)}"/>${blockedMark(mark)}`;
  } else if (kind === "replication") {
    // Linha dupla: trilho largo e núcleo na cor do fundo.
    const d = roundedPath(edge.points);
    body = `<path class="aws-svg-connector-rail" d="${d}"${ends}/><path class="aws-svg-connector-core" d="${d}"/>`;
  } else body = `<path d="${roundedPath(edge.points)}"${ends}/>`;
  return `<g class="aws-svg-connector" data-edge="${e(kind)}"${stepsAttribute(steps)}>${body}</g>`;
}

// Amostra da legenda desenhada com as mesmas classes das conexões.
function legendSwatch(kind) {
  const arrow = undirectedKinds.has(kind) ? "" : openArrow.has(kind)
    ? '<path class="aws-svg-legend-chevron" d="M31 2 L38 6 L31 10"/>' : '<path class="aws-svg-legend-arrow" d="M30 2 L38 6 L30 10 Z"/>';
  const line = kind === "blocked" ? `<path d="M2 6 H26"/>${blockedMark([31, 6])}`
    : kind === "replication" ? '<path class="aws-svg-connector-rail" d="M2 6 H32"/><path class="aws-svg-connector-core" d="M2 6 H32"/>'
      : `<path d="M2 6 H${arrow ? 32 : 38}"/>`;
  return `<svg class="aws-diagram-legend-swatch" viewBox="0 0 40 12" width="40" height="12" aria-hidden="true">
    <g class="aws-svg-connector" data-edge="${e(kind)}">${line}${arrow}</g></svg>`;
}

const relation = { blocked: "✕", assoc: "—" };

function badgeGraphic([x, y], step) {
  return `<g class="aws-svg-step" data-steps="${step}"><circle cx="${x}" cy="${y}" r="9"/>
    <text x="${x}" y="${y + 4}" text-anchor="middle">${step}</text></g>`;
}

function labelGraphic(edge) {
  const steps = edge.step ? ` data-steps="${edge.step}"` : "";
  if (!edge.labelBox) return edge.badge ? badgeGraphic(edge.badge, edge.step) : "";
  const [x, y, w, h] = edge.labelBox;
  const lines = edge.labelText;
  const textX = x + (edge.badge ? 24 : 0) + (w - (edge.badge ? 24 : 0)) / 2;
  return `<g class="aws-svg-edge-label"${steps}>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(9, h / 2)}"/>
    <text text-anchor="middle">${lines.map((line, index) => `<tspan x="${textX}" y="${y + 15 + index * 15}">${e(line)}</tspan>`).join("")}</text>
  </g>${edge.badge ? badgeGraphic(edge.badge, edge.step) : ""}`;
}

function exportedDrawing(graph) {
  const [w, h] = graph.size;
  return `<g class="aws-svg-export">
    ${["light", "dark"].map((theme) => {
      const url = new URL(`./assets/aws-diagrams/${graph.export}-${theme}.svg`, import.meta.url);
      return `<image class="aws-svg-export-${theme}" href="${e(url.href)}" width="${w}" height="${h}"/>`;
    }).join("")}
    ${graph.groups.map(({ icon, box: [x, y] }) => icon ? iconImage(["groups", icon], x, y, GROUP_ICON) : "").join("")}
    ${graph.nodes.map(({ icon, at: [cx, cy] }) => iconImage(icon, cx - ICON / 2, cy - ICON / 2, ICON)).join("")}
  </g>`;
}

function lessonDetails({ result, limits, sources }) {
  return `<p><strong>Resultado esperado</strong> ${e(result)}</p>
    <p><strong>Limitações do cenário</strong></p><ul>${limits.map((limit) => `<li>${e(limit)}</li>`).join("")}</ul>
    <p><strong>Referências oficiais do cenário</strong></p><ul>${sources.map(({ label, url }) =>
      `<li><a class="text-link" href="${e(url)}" target="_blank" rel="noopener noreferrer">${e(label)}</a></li>`).join("")}</ul>`;
}

// As etapas do roteiro ficam visíveis. Quando as conexões indicam a etapa, cada item destaca seu percurso no
// diagrama por CSS (:has), sem script e sem guardar preferência.
function lessonSteps(graph, key) {
  const { steps } = graph.lesson;
  // A exportação do draw.io é uma imagem estática: as etapas aparecem numeradas, sem destaque interativo.
  const linked = new Set(graph.export ? [] : graph.edges.map(({ step }) => step).filter(Boolean));
  const list = (item, index) => linked.has(index + 1)
    ? `<li><label><input type="radio" name="${key}-step" value="${index + 1}" data-diagram-step="${index + 1}">
        <span class="aws-diagram-step-number"><span class="sr-only">Etapa </span>${index + 1}</span><span>${e(item)}</span></label></li>`
    : `<li>${linked.size ? '<span class="aws-diagram-step-spacer" aria-hidden="true"></span>' : ""}<span class="aws-diagram-step-number"><span class="sr-only">Etapa </span>${index + 1}</span><span>${e(item)}</span></li>`;
  const items = `<ol class="aws-diagram-step-list" aria-label="Etapas do cenário visual">${steps.map(list).join("")}</ol>`;
  const scenario = `<p class="aws-diagram-scenario"><strong>Cenário visual</strong> ${e(graph.lesson.scenario)}</p>`;
  if (!linked.size) return `<div class="aws-diagram-steps">${scenario}${items}</div>`;
  return `<fieldset class="aws-diagram-steps" data-linked>
    <legend>Etapas do cenário</legend>
    ${scenario}
    <p class="aws-diagram-steps-hint">Selecione uma etapa para destacar o percurso no diagrama.</p>
    <label class="aws-diagram-step-all"><input type="radio" name="${key}-step" value="0" data-diagram-step="0" checked>
      <span>Ver o diagrama completo</span></label>
    ${items}
  </fieldset>`;
}

function nodeSteps(graph) {
  const steps = new Map(graph.nodes.map(({ id }) => [id, new Set()]));
  for (const { from, to, step } of graph.edges) {
    if (!step) continue;
    steps.get(from).add(step);
    steps.get(to).add(step);
  }
  return steps;
}

// Desenho de um arranjo calculado. O arranjo estreito usa o mesmo grafo, com outras posições.
function canvas(graph, key, title, steps) {
  const [w, h] = graph.size;
  const groups = graph.groups ?? [];
  return `<svg class="aws-diagram-canvas" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-labelledby="${title}">
          <defs><marker id="${key}-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="10.5" markerHeight="10.5" orient="auto-start-reverse">
            <path class="aws-svg-arrow" d="M 0 0 L 10 5 L 0 10 Z"/></marker>
            <marker id="${key}-open" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="12" markerHeight="12" orient="auto-start-reverse">
            <path class="aws-svg-arrow-open" d="M 1.5 1 L 9 5 L 1.5 9"/></marker></defs>
          ${graph.export ? exportedDrawing(graph) : `
            ${groups.map(groupGraphic).join("")}
            ${graph.edges.map((edge) => edgeGraphic(edge, key)).join("")}
            ${groups.map((item) => groupLabel(item, groups)).join("")}
            ${graph.nodes.map((item) => nodeGraphic(item, steps.get(item.id))).join("")}
            ${graph.edges.map(labelGraphic).join("")}`}
        </svg>`;
}

// Raias do Comparador: no celular, cada opção mostra a própria raia e, logo abaixo, as suas etapas. Nas telas
// largas, as etapas ficam embaixo da raia correspondente do desenho comparativo, na mesma largura.
function laneBlock(graph, key, lanes) {
  const [width] = graph.size;
  const content = width - 48;
  const percent = (value, total) => `${(value / total * 100).toFixed(3)}%`;
  const style = `grid-template-columns: repeat(${lanes.length}, ${percent(248, content)}); column-gap: ${percent(8, content)}; padding-inline: ${percent(24, width)}`;
  return `<div class="aws-compare-lanes-frame" style="max-inline-size: ${width}px">
    <div class="aws-compare-lanes" style="${style}">${lanes.map((lane, index) => `<div class="aws-compare-lane" role="group" aria-label="${e(lane.label)}">
      <div class="aws-compare-lane-canvas">${canvas(lane.graph, `${key}-lane-${index}`, `${key}-title`, nodeSteps(lane.graph))}</div>
      ${lane.steps}
    </div>`).join("")}</div>
  </div>`;
}

export function diagramFigure(graph, id, { lanes } = {}) {
  const key = e(`aws-diagram-${id}`);
  const narrow = graph.arrangements?.narrow;
  const titles = new Map(graph.nodes.map((item) => [item.id, item.title]));
  const groups = graph.groups ?? [];
  const kinds = [...new Set(graph.edges.map((edge) => edge.kind || "default"))];
  const boundaries = [...new Set(groups.map(({ kind }) => kind))].filter((kind) => kind !== "lane");
  const steps = nodeSteps(graph);
  return `<figure class="aws-diagram" aria-labelledby="${key}-title" data-layout="${graph.export ? "drawio" : "native"}"${narrow || lanes ? ' data-arrangements="wide narrow"' : ""} data-diagram-type="${e(graph.type || "architecture")}">
    <figcaption>
      <div class="aws-diagram-caption">
        <p class="aws-diagram-kind">${kindLabels[graph.type] || "Arquitetura didática"}</p>
        <h3 id="${key}-title">${e(graph.title)}</h3>
        <p>${e(graph.summary)}</p>
        ${graph.focus?.[id] ? `<p class="aws-diagram-focus"><strong>Nesta ficha</strong> ${e(graph.focus[id])}</p>` : ""}
      </div>
      <button type="button" class="button secondary aws-diagram-expand" data-aws-diagram-expand
        aria-haspopup="dialog" aria-label="Ampliar diagrama de ${e(graph.title)}">Ampliar</button>
    </figcaption>
    <p class="aws-diagram-pan">Deslize ou use as setas para percorrer o diagrama.</p>
    <div class="aws-diagram-frame">
      <div class="aws-diagram-scroll" role="region" aria-label="Diagrama com rolagem horizontal" tabindex="0">
        ${canvas(graph, key, `${key}-title`, steps)}
      </div>
    </div>
    ${lanes ? laneBlock(graph, key, lanes) : ""}
    ${narrow ? `<div class="aws-diagram-narrow" data-arrangement="narrow">
      ${canvas(narrow, `${key}-narrow`, `${key}-title`, steps).replace('class="aws-diagram-canvas"', `class="aws-diagram-canvas" style="max-inline-size: ${Math.round(narrow.size[0] * 1.25)}px"`)}
    </div>` : ""}
    <ul class="aws-diagram-legend" aria-label="Legenda do diagrama">${kinds.map((kind) =>
      `<li data-edge-kind="${e(kind)}">${legendSwatch(kind)}${e(edgeKinds[kind])}</li>`).join("")}${
      boundaries.map((kind) => `<li><span class="aws-diagram-legend-boundary" data-boundary="${e(kind)}" aria-hidden="true"></span>${e(boundaryKinds[kind])}</li>`).join("")}</ul>
    ${graph.lesson ? lessonSteps(graph, key) : ""}
    <details class="aws-diagram-description">
      <summary>Descrição do diagrama</summary>
      ${groups.length ? `<p>Limites ou agrupamentos. ${groups.map(({ title, kind }) => e(title || boundaryKinds[kind])).join(" · ")}.</p>` : ""}
      <ul>${graph.edges.map(({ from, to, label, both, step, kind = "default" }) =>
        `<li>${step ? `Etapa ${step}. ` : ""}${e(titles.get(from))} ${relation[kind] || (both ? "↔" : "→")} ${e(titles.get(to))}${label ? ` · ${e(label.replaceAll("\n", " "))}` : ""} (${edgeKindNames[kind]})</li>`).join("")}</ul>
      ${graph.lesson ? lessonDetails(graph.lesson) : ""}
    </details>
    <dialog class="aws-diagram-dialog" aria-labelledby="${key}-dialog-title">
      <header><h2 id="${key}-dialog-title">${e(graph.title)}</h2>
      <form method="dialog"><button type="submit" class="button secondary" autofocus>Fechar</button></form></header>
    </dialog>
  </figure>`;
}
