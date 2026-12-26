// Renderizador declarativo SVG + HTML acessível para animações interativas AWS.
// Utiliza ícones oficiais AWS (incluindo variantes Dark oficiais), sem placas brancas artificiais,
// com estados multimodais (cor + forma/símbolo + texto) e alternativa estática completa.

import { awsIconVariants, iconThemeClass } from "./aws-library-icons.js";
import { renderTransparentAwsIcon } from "./aws-animations-catalog.js";
import { roundedPath } from "./aws-library-diagrams.js";
import { ALLOWED_SPEEDS, BOUNDARY_KIND_META, EDGE_KIND_META, NODE_STATUS_META } from "./aws-animations-schema.js";
import { e } from "./ui.js";

const ICON_SIZE = 44;
const GROUP_ICON_SIZE = 22;
const MAX_ANIMATED_PACKETS = 6;

function renderSvgIcon(iconSpec, x, y, size) {
  if (!iconSpec) return "";
  const { light, dark } = awsIconVariants(...iconSpec);
  if (!light) return "";
  const attrs = `x="${x}" y="${y}" width="${size}" height="${size}"`;
  return dark
    ? `<image class="aws-svg-icon ${iconThemeClass.light}" href="${e(light)}" ${attrs}/>
       <image class="aws-svg-icon ${iconThemeClass.dark}" href="${e(dark)}" ${attrs}/>`
    : `<image class="aws-svg-icon" href="${e(light)}" ${attrs}/>`;
}

export function pointAlongPolyline(points, rawProgress) {
  const progress = Math.max(0, Math.min(1, Number(rawProgress) || 0));
  if (!points?.length) return { x: 0, y: 0 };
  if (points.length === 1) return { x: points[0][0], y: points[0][1] };

  const segments = [];
  let totalLength = 0;
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1];
    const [bx, by] = points[i];
    const len = Math.hypot(bx - ax, by - ay);
    segments.push({ ax, ay, bx, by, len });
    totalLength += len;
  }
  if (totalLength <= 0.001) return { x: points[0][0], y: points[0][1] };

  let target = progress * totalLength;
  for (const seg of segments) {
    if (target <= seg.len || seg === segments.at(-1)) {
      const ratio = seg.len > 0 ? Math.min(1, target / seg.len) : 0;
      return {
        x: +(seg.ax + (seg.bx - seg.ax) * ratio).toFixed(2),
        y: +(seg.ay + (seg.by - seg.ay) * ratio).toFixed(2),
      };
    }
    target -= seg.len;
  }
  const last = points.at(-1);
  return { x: last[0], y: last[1] };
}

function renderBoundary(boundary, visualBoundaries = {}) {
  const state = visualBoundaries[boundary.id] || {};
  if (state.hidden) return "";
  const kind = state.kind || boundary.kind;
  const title = state.title || boundary.title;
  const icon = Object.hasOwn(state, "icon") ? state.icon : boundary.icon;
  const [x, y, w, h] = boundary.box;
  return `<g class="aws-anim-boundary" data-boundary="${e(kind)}" data-boundary-id="${e(boundary.id)}"${state.emphasized ? ' data-emphasized="true"' : ""}>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>
    ${icon ? renderSvgIcon(["groups", icon], x + 8, y + 6, GROUP_ICON_SIZE) : ""}
    ${title ? `<text class="aws-anim-boundary-title" x="${x + (icon ? GROUP_ICON_SIZE + 14 : 12)}" y="${y + 21}">${e(title)}</text>` : ""}
  </g>`;
}

function renderEdge(edge, visualEdges = {}, markerPrefix) {
  const state = visualEdges[edge.id] || {};
  if (state.hidden) return "";
  const kind = state.kind || edge.kind || "traffic";
  const active = Boolean(state.active);
  const dimmed = Boolean(state.dimmed);
  const label = Object.hasOwn(state, "label") ? state.label : edge.label;
  const markerId = `${markerPrefix}-${active ? "active" : kind === "blocked" ? "blocked" : "base"}`;
  const dash = EDGE_KIND_META[kind]?.dash || "";
  const labelAnchor = edge.labelAt || pointAlongPolyline(edge.points, 0.5);
  const lx = Array.isArray(labelAnchor) ? labelAnchor[0] : labelAnchor.x;
  const ly = Array.isArray(labelAnchor) ? labelAnchor[1] : labelAnchor.y;
  const labelWidth = label ? Math.max(54, label.length * 6.8 + 16) : 0;

  return `<g class="aws-anim-edge" data-edge-id="${e(edge.id)}" data-edge-kind="${e(kind)}"${active ? ' data-active="true"' : ""}${dimmed ? ' data-dimmed="true"' : ""}>
    <path d="${roundedPath(edge.points, 8)}"${dash ? ` stroke-dasharray="${dash}"` : ""} marker-end="url(#${e(markerId)})"/>
    ${label ? `<g class="aws-anim-edge-label">
      <rect x="${+(lx - labelWidth / 2).toFixed(1)}" y="${+(ly - 11).toFixed(1)}" width="${+labelWidth.toFixed(1)}" height="20" rx="10"/>
      <text x="${lx}" y="${ly + 3}" text-anchor="middle">${e(label)}</text>
    </g>` : ""}
  </g>`;
}

function renderNode(node, visualNodes = {}) {
  const state = visualNodes[node.id] || {};
  if (state.hidden) return "";
  const [cx, cy] = node.at;
  const statusKey = state.status || node.defaultStatus || "";
  const statusMeta = NODE_STATUS_META[statusKey];
  const statusLabel = state.statusLabel || statusMeta?.label || "";
  const statusSymbol = statusMeta?.symbol || "•";
  const statusTone = statusMeta?.tone || "neutral";
  const subtitle = Object.hasOwn(state, "subtitle") ? state.subtitle : node.subtitle || "";
  const badge = state.badge || "";
  const load = typeof state.load === "number" ? Math.max(0, Math.min(100, Math.round(state.load))) : null;
  const loadTone = load === null ? "neutral" : load >= 80 ? "danger" : load >= 65 ? "warning" : "success";

  const titleY = cy + ICON_SIZE / 2 + 15;
  const subtitleY = titleY + 15;
  let extraY = subtitle ? subtitleY + 8 : titleY + 8;

  let loadMarkup = "";
  if (load !== null) {
    const barW = 84;
    const fillW = Math.round((barW * load) / 100);
    loadMarkup = `<g class="aws-anim-node-load" data-tone="${loadTone}">
      <rect class="aws-anim-load-track" x="${cx - barW / 2}" y="${extraY}" width="${barW}" height="6" rx="3"/>
      <rect class="aws-anim-load-fill" x="${cx - barW / 2}" y="${extraY}" width="${fillW}" height="6" rx="3"/>
      <text class="aws-anim-load-text" x="${cx}" y="${extraY + 18}" text-anchor="middle">Carga ${load}%</text>
    </g>`;
    extraY += 24;
  }

  let statusMarkup = "";
  if (statusLabel) {
    const text = `${statusSymbol} ${statusLabel}`;
    const pillW = Math.max(76, text.length * 6.4 + 16);
    statusMarkup = `<g class="aws-anim-node-status" data-tone="${e(statusTone)}">
      <rect x="${+(cx - pillW / 2).toFixed(1)}" y="${extraY}" width="${+pillW.toFixed(1)}" height="20" rx="10"/>
      <text x="${cx}" y="${extraY + 14}" text-anchor="middle">${e(text)}</text>
    </g>`;
  }

  return `<g class="aws-anim-node" data-node-id="${e(node.id)}"${state.dimmed ? ' data-dimmed="true"' : ""}${state.emphasized ? ' data-emphasized="true"' : ""}${statusKey ? ` data-node-status="${e(statusKey)}"` : ""}>
    ${state.emphasized ? `<circle class="aws-anim-node-halo" cx="${cx}" cy="${cy}" r="${ICON_SIZE / 2 + 8}"/>` : ""}
    ${renderSvgIcon(node.icon, cx - ICON_SIZE / 2, cy - ICON_SIZE / 2, ICON_SIZE)}
    ${badge ? `<g class="aws-anim-node-badge"><rect x="${cx + 10}" y="${cy - ICON_SIZE / 2 - 8}" width="${Math.max(28, badge.length * 6.5 + 10)}" height="18" rx="9"/><text x="${cx + 10 + Math.max(28, badge.length * 6.5 + 10) / 2}" y="${cy - ICON_SIZE / 2 + 5}" text-anchor="middle">${e(badge)}</text></g>` : ""}
    <text class="aws-anim-node-title" x="${cx}" y="${titleY}" text-anchor="middle">${e(state.title || node.title)}</text>
    ${subtitle ? `<text class="aws-anim-node-subtitle" x="${cx}" y="${subtitleY}" text-anchor="middle">${e(subtitle)}</text>` : ""}
    ${loadMarkup}
    ${statusMarkup}
  </g>`;
}

export function renderPacketsMarkup(snapshot) {
  const { sequence, visual, stepProgress, hasPlaybackFrame, reducedMotion } = snapshot;
  const staticPositions = reducedMotion || !hasPlaybackFrame;
  const edgeMap = new Map(sequence.topology.edges.map((edge) => [edge.id, edge]));
  const packets = (visual.packets || []).slice(0, MAX_ANIMATED_PACKETS);

  return packets.map((packet, idx) => {
    const edge = edgeMap.get(packet.edgeId);
    if (!edge) return "";
    const points = packet.reverse ? [...edge.points].reverse() : edge.points;
    let progress;
    if (packet.blockedAt !== undefined) {
      progress = staticPositions
        ? packet.blockedAt
        : Math.min(packet.blockedAt, ((stepProgress * 1.4 + (packet.offset || 0)) % 1.15));
    } else if (staticPositions) {
      progress = packet.staticAt ?? Math.min(0.84, 0.3 + idx * 0.22);
    } else {
      const speedFactor = packet.cycles || 1.5;
      progress = (stepProgress * speedFactor + (packet.offset ?? idx * 0.28)) % 1;
    }

    const { x, y } = pointAlongPolyline(points, progress);
    const kind = packet.kind || "traffic";
    const label = packet.label || "HTTP";
    const blocked = packet.kind === "blocked" || packet.blockedAt !== undefined;
    const pillW = Math.max(38, label.length * 6.5 + (blocked ? 22 : 14));

    return `<g class="aws-anim-packet" data-packet-kind="${e(kind)}" transform="translate(${x} ${y})">
      <rect x="${+(-pillW / 2).toFixed(1)}" y="-11" width="${+pillW.toFixed(1)}" height="22" rx="${blocked ? 4 : 11}"/>
      <text x="0" y="4" text-anchor="middle">${e(blocked ? `✕ ${label}` : label)}</text>
    </g>`;
  }).join("");
}

function renderLegend(sequence, visual) {
  const visibleEdges = sequence.topology.edges.filter(({ id }) => !visual.edges?.[id]?.hidden);
  const edgeKinds = [...new Set([
    ...visibleEdges.map(({ id, kind }) => visual.edges?.[id]?.kind || kind),
    ...(visual.packets || []).map(({ kind }) => kind || "traffic"),
  ])];
  const boundaryKinds = [...new Set((sequence.topology.boundaries || [])
    .filter(({ id }) => !visual.boundaries?.[id]?.hidden)
    .map(({ id, kind }) => visual.boundaries?.[id]?.kind || kind))];
  return `<ul class="aws-anim-legend" aria-label="Legenda visual da topologia">
    ${edgeKinds.map((kind) => `<li><span class="aws-anim-legend-line" data-edge-kind="${e(kind)}" aria-hidden="true"></span><span>${e(EDGE_KIND_META[kind]?.label || kind)}</span></li>`).join("")}
    ${boundaryKinds.map((kind) => `<li><span class="aws-anim-legend-box" data-boundary="${e(kind)}" aria-hidden="true"></span><span>${e(BOUNDARY_KIND_META[kind] || kind)}</span></li>`).join("")}
  </ul>`;
}

function addressText(text) {
  return e(text).replace(/\b(?:\d{1,3}\.){3}\d{1,3}(?:\/\d{1,2})?\b/g, '<code class="aws-anim-address">$&</code>');
}

function renderTelemetryWidgets(visual) {
  const blocks = [];

  if (visual.capacityMeter) {
    const { min, desired, available, max, note } = visual.capacityMeter;
    blocks.push(`<section class="aws-anim-widget" aria-label="Capacidade do grupo Auto Scaling">
      <h4 class="aws-anim-widget-title">Capacidade do grupo (didática)</h4>
      <dl class="aws-anim-capacity-grid">
        <div><dt>Mínima</dt><dd>${e(String(min))}</dd></div>
        <div data-highlight="desired"><dt>Desejada</dt><dd>${e(String(desired))}</dd></div>
        <div data-highlight="${available === desired ? "synced" : "pending"}"><dt>Disponíveis (InService)</dt><dd>${e(String(available))}</dd></div>
        <div><dt>Máxima</dt><dd>${e(String(max))}</dd></div>
      </dl>
      ${note ? `<p class="aws-anim-widget-note">${e(note)}</p>` : ""}
    </section>`);
  }

  if (visual.packetInspector) {
    const { stage, sourceIp, translatedIp, destIp, status, note } = visual.packetInspector;
    blocks.push(`<section class="aws-anim-widget aws-anim-ip-widget" aria-label="Inspeção de endereços IP">
      <h4 class="aws-anim-widget-title">Cabeçalho IP na etapa · ${e(stage)}</h4>
      <dl class="aws-anim-ip-grid">
        <div><dt>IP de origem</dt><dd>${addressText(sourceIp)}</dd></div>
        ${translatedIp ? `<div><dt>Após tradução / mapeamento</dt><dd>${addressText(translatedIp)}</dd></div>` : ""}
        <div><dt>IP de destino</dt><dd>${addressText(destIp)}</dd></div>
        <div><dt>Situação</dt><dd>${addressText(status)}</dd></div>
      </dl>
      ${note ? `<p class="aws-anim-widget-note">${addressText(note)}</p>` : ""}
    </section>`);
  }

  if (visual.dnsInspector) {
    const { domain, cacheState, ttlLabel, returnedIp, targetLabel, note } = visual.dnsInspector;
    blocks.push(`<section class="aws-anim-widget" aria-label="Estado do resolvedor DNS e TTL">
      <h4 class="aws-anim-widget-title">Resolvedor DNS e cache (${e(domain)})</h4>
      <dl class="aws-anim-ip-grid">
        <div><dt>Cache do resolvedor</dt><dd>${e(cacheState)}</dd></div>
        <div><dt>TTL ilustrativo</dt><dd>${e(ttlLabel)}</dd></div>
        <div><dt>Resposta DNS</dt><dd>${addressText(returnedIp)}</dd></div>
        <div><dt>Destino efetivo</dt><dd>${e(targetLabel)}</dd></div>
      </dl>
      ${note ? `<p class="aws-anim-widget-note">${e(note)}</p>` : ""}
    </section>`);
  }

  if (visual.routeTables?.length) {
    const columns = ["Destino", "Alvo", "Estado"];
    blocks.push(`<div class="aws-anim-route-tables">
      ${visual.routeTables.map((table) => `<section class="aws-anim-widget aws-anim-route-widget" aria-label="${e(table.title)}">
        <h4 class="aws-anim-widget-title">${e(table.title)}</h4>
        <table class="aws-anim-route-table" role="table" aria-label="${e(table.title)}">
          <thead role="rowgroup"><tr role="row">${columns.map((label) => `<th role="columnheader" scope="col">${label}</th>`).join("")}</tr></thead>
          <tbody role="rowgroup">
            ${table.routes.map((route) => {
              const status = route.active ? "▶ Usada nesta etapa" : route.missing ? "✕ Ausente" : e(route.status || "Ativa");
              const values = [`<code>${e(route.destination)}</code>`, `<code>${e(route.target)}</code>`, status];
              return `<tr role="row"${route.active ? ' data-route-active="true"' : ""}${route.missing ? ' data-route-missing="true"' : ""}>
                ${values.map((value, index) => `<td role="cell"><span class="aws-anim-route-label" aria-hidden="true">${columns[index]}</span>${value}</td>`).join("")}
              </tr>`;
            }).join("")}
          </tbody>
        </table>
      </section>`).join("")}
    </div>`);
  }

  return blocks.length ? `<div class="aws-anim-widgets">${blocks.join("")}</div>` : "";
}

function renderNodeStateList(sequence, visual) {
  const items = sequence.topology.nodes
    .filter((node) => !visual.nodes?.[node.id]?.hidden)
    .map((node) => {
      const state = visual.nodes?.[node.id] || {};
      const statusMeta = NODE_STATUS_META[state.status || node.defaultStatus || ""];
      const statusText = state.statusLabel || statusMeta?.label || "Participante";
      const symbol = statusMeta?.symbol || "•";
      const tone = statusMeta?.tone || "neutral";
      const load = typeof state.load === "number" ? ` · Carga ${Math.round(state.load)}%` : "";
      const sub = Object.hasOwn(state, "subtitle") ? state.subtitle : node.subtitle;
      return `<li class="aws-anim-state-chip" data-tone="${e(tone)}">
        <strong>${e(state.title || node.title)}</strong>
        <span>${e(`${symbol} ${statusText}${load}`)}${sub ? ` · ${e(sub)}` : ""}</span>
      </li>`;
    });
  return `<ul class="aws-anim-state-list" aria-label="Resumo textual dos componentes nesta etapa">${items.join("")}</ul>`;
}

// O traçado e a cor das conexões só existem no desenho. Aqui o mesmo estado diz por onde há tráfego e o que está bloqueado.
function renderConnectionList(sequence, visual) {
  const titleOf = (id) => visual.nodes?.[id]?.title || sequence.topology.nodes.find((node) => node.id === id).title;
  const groups = new Map();
  for (const edge of sequence.topology.edges) {
    const state = visual.edges?.[edge.id] || {};
    const kind = state.kind || edge.kind;
    const packets = (visual.packets || []).filter(({ edgeId }) => edgeId === edge.id);
    const barrier = packets.find((packet) => packet.kind === "blocked" || packet.blockedAt !== undefined);
    const blocked = kind === "blocked" || Boolean(barrier);
    if (state.hidden || kind === "control" || !(state.active || blocked || packets.length)) continue;
    const label = barrier?.label || (Object.hasOwn(state, "label") ? state.label : edge.label);
    const meaning = blocked ? "✕ Bloqueada" : EDGE_KIND_META[kind].label;
    const text = [...new Set([meaning, label].filter(Boolean))].join(" · ");
    const key = `${edge.from}|${text}`;
    const group = groups.get(key) || { from: titleOf(edge.from), to: [], text, tone: blocked ? "danger" : state.active ? "success" : "neutral" };
    group.to.push(titleOf(edge.to));
    groups.set(key, group);
  }
  if (!groups.size) return "<p>Nenhum tráfego nesta etapa.</p>";
  const list = new Intl.ListFormat("pt-BR");
  return `<ul class="aws-anim-state-list" aria-label="Resumo textual das conexões nesta etapa">${[...groups.values()].map((group) => `<li class="aws-anim-state-chip" data-tone="${group.tone}">
        <strong>${e(`${group.from} → ${list.format(group.to)}`)}</strong>
        <span>${e(group.text)}</span>
      </li>`).join("")}</ul>`;
}

function renderStepPanel(step, visual, { explain = true } = {}) {
  const texts = [
    ["O que está acontecendo", visual.happeningOverride || step.happening],
    ["Observação guiada", visual.observationOverride || step.guidedObservation],
    ...(explain ? [["Por que isso acontece", visual.resultOverride || step.resultExplanation]] : []),
  ];
  return `<section class="aws-anim-step-panel" aria-label="Explicação da etapa atual">
        <div class="aws-anim-step-grid">
          ${texts.map(([title, text]) => `<div>
            <h4>${title}</h4>
            <p>${addressText(text)}</p>
          </div>`).join("")}
        </div>
      </section>`;
}

function renderScenarioControls(snapshot, eventId, feedback) {
  const { sequence, params } = snapshot;
  const messages = (control) => [control.event, control.incrementEvent, control.decrementEvent].includes(eventId)
    ? feedback
    : "";
  return `<div class="aws-anim-scenario-controls" role="group" aria-label="Ações interativas do cenário">
    ${sequence.controls.map((control) => {
      if (control.type === "stepper") {
        const currentVal = params[control.param];
        return `<div class="aws-anim-stepper">
          <span class="aws-anim-stepper-label" id="aws-anim-ctrl-${e(sequence.id)}-${e(control.id)}">${e(control.label)}: <strong>${e(String(currentVal))}</strong></span>
          <div class="aws-anim-stepper-buttons" role="group" aria-labelledby="aws-anim-ctrl-${e(sequence.id)}-${e(control.id)}">
            <button type="button" class="button secondary aws-anim-btn-compact" data-anim-event="${e(control.decrementEvent)}" aria-label="Diminuir ${e(control.label)}">−</button>
            <button type="button" class="button secondary aws-anim-btn-compact" data-anim-event="${e(control.incrementEvent)}" aria-label="Aumentar ${e(control.label)}">+</button>
          </div>
        </div>${messages(control)}`;
      }
      if (control.type === "toggle") {
        const active = Boolean(params[control.param]);
        const label = active ? control.activeLabel || control.label : control.inactiveLabel || control.label;
        return `<button type="button" class="button secondary aws-anim-toggle" data-anim-event="${e(control.event)}" aria-pressed="${active}">
          <span aria-hidden="true">${active ? "✓" : "○"}</span> ${e(label)}
        </button>${messages(control)}`;
      }
      const isPrimary = control.variant === "primary";
      return `<button type="button" class="button ${isPrimary ? "primary" : "secondary"}" data-anim-event="${e(control.event)}"${control.payload ? ` data-anim-payload='${e(JSON.stringify(control.payload))}'` : ""}>
        ${e(control.label)}
      </button>${messages(control)}`;
    }).join("")}
  </div>`;
}

// predictionPhase: "pending" (pergunta sem teste), "tested" (resultado com "E se…?" por fazer) ou null (sem previsão ativa).
function renderStaticView(snapshot, predictionPhase, alertsMarkup) {
  const { model, sequence, stepIndex, stepCount, step, visual } = snapshot;
  const { staticAlternative } = model;
  const pending = predictionPhase === "pending";
  return `<div class="aws-anim-static-view" data-anim-static-equivalent>
    <h4 class="aws-anim-static-title" id="aws-anim-static-title-${e(model.id)}" tabindex="-1">Equivalente estático acessível</h4>
    <p class="aws-anim-static-intro">${pending
      ? "Este texto mostra como o cenário está agora. A explicação e as etapas em texto aparecem depois que você testar ou pular a previsão."
      : e(staticAlternative.summary)}</p>
    <div class="aws-anim-static-state" data-anim-static-state>
      <h4 class="aws-anim-static-heading">Estado atual do cenário</h4>
      <p class="aws-anim-step-counter">Etapa ${stepIndex + 1} de ${stepCount} · <strong>${e(visual.stepTitleOverride || step.title)}</strong></p>
      ${alertsMarkup}
      <div class="aws-anim-static-group">
        <h4 class="aws-anim-widget-title">Componentes</h4>
        ${renderNodeStateList(sequence, visual)}
      </div>
      <div class="aws-anim-static-group">
        <h4 class="aws-anim-widget-title">Conexões</h4>
        ${renderConnectionList(sequence, visual)}
      </div>
      ${renderTelemetryWidgets(visual)}
      ${renderStepPanel(step, visual, { explain: !pending })}
    </div>
    ${pending ? "" : renderStaticPath(model, sequence, predictionPhase === "tested")}
  </div>`;
}

function renderStaticPath(model, sequence, holdsNextAnswer) {
  const title = "Percurso guiado completo, a partir das condições iniciais";
  const path = `<ol class="aws-anim-static-states" role="list" aria-label="Resumo de estados de ${e(model.title)}">
      ${model.staticAlternative.rows.map(([stage, actor, action, outcome]) => `<li>
        <h5>${e(stage)}</h5>
        <dl>
          <div><dt>Responsável</dt><dd>${e(actor)}</dd></div>
          <div><dt>O que acontece</dt><dd>${e(action)}</dd></div>
          <div><dt>Resultado</dt><dd>${e(outcome)}</dd></div>
        </dl>
      </li>`).join("")}
    </ol>
    <ol class="aws-anim-static-steps" aria-label="Etapas detalhadas de ${e(sequence.title)}">
      ${sequence.steps.map((step, index) => `<li>
        <strong>Etapa ${index + 1} — ${e(step.title)}.</strong> ${e(step.happening)}
        <span><em>Por quê:</em> ${e(step.resultExplanation)}</span>
      </li>`).join("")}
    </ol>`;
  return holdsNextAnswer
    ? `<details class="aws-anim-details aws-anim-static-path">
      <summary>${title}. Contém a resposta do “E se…?”</summary>
      <div class="aws-anim-details-content">${path}</div>
    </details>`
    : `<div class="aws-anim-static-path">
      <h4 class="aws-anim-static-heading">${title}</h4>
      ${path}
    </div>`;
}

export function renderWorkbenchBodyMarkup(snapshot, { scenarioEvent = null, confirmingRestart = false, restarted = false, predictionPhase = null } = {}) {
  const { model, sequence, stepIndex, stepCount, step, playing, speed, viewMode, visual, outcome, validationError, reducedMotion } = snapshot;
  const [w, h] = sequence.topology.viewBox;
  const stepTitle = visual.stepTitleOverride || step.title;
  const markerPrefix = `aws-anim-arrow-${model.id}-${sequence.id}`;
  const restartId = e(`aws-anim-restart-${model.id}`);

  const sequenceSwitcher = model.sequences?.length > 1
    ? `<div class="aws-anim-sequences" role="group" aria-label="Cenários desta demonstração">
        ${model.sequences.map((seq) => `<button type="button" class="button secondary aws-anim-seq-btn" data-anim-sequence="${e(seq.id)}" aria-pressed="${seq.id === sequence.id}">${e(seq.title)}</button>`).join("")}
      </div>`
    : "";

  const restartButton = `<button type="button" class="button secondary" data-anim-cmd="restart" aria-expanded="${confirmingRestart}"${confirmingRestart ? ` aria-controls="${restartId}"` : ""}>Reiniciar</button>`;
  const transportBar = `<div class="aws-anim-transport" role="group" aria-label="Controles de reprodução e etapas">
    ${viewMode === "static" ? "" : `<div class="aws-anim-transport-main">
      <button type="button" class="button primary" data-anim-cmd="toggle-play" aria-pressed="${playing}"${reducedMotion ? " disabled" : ""}>
        ${playing ? "Pausar" : "Reproduzir"}
      </button>
      <button type="button" class="button secondary" data-anim-cmd="prev-step"${stepIndex === 0 ? " disabled" : ""}>Etapa anterior</button>
      <button type="button" class="button secondary" data-anim-cmd="next-step"${stepIndex >= stepCount - 1 ? " disabled" : ""}>Próxima etapa</button>
      ${restartButton}
    </div>`}
    <div class="aws-anim-transport-meta">
      ${viewMode === "static" ? "" : `<label class="aws-anim-speed-label">
        <span>Velocidade</span>
        <select data-anim-speed aria-label="Velocidade da animação">
          ${ALLOWED_SPEEDS.map((val) => `<option value="${val}"${val === speed ? " selected" : ""}>${String(val).replace(".", ",")}×</option>`).join("")}
        </select>
      </label>`}
      <button type="button" class="button secondary" data-anim-cmd="toggle-static" aria-pressed="${viewMode === "static"}">
        ${viewMode === "static" ? "Voltar à simulação" : "Visualização estática"}
      </button>
      ${viewMode === "static" ? restartButton : ""}
    </div>
    ${confirmingRestart ? `<div class="aws-anim-restart-confirmation" id="${restartId}" role="group" aria-labelledby="${restartId}-title">
      <p id="${restartId}-title"><strong>Reiniciar cenário?</strong></p>
      <p id="${restartId}-description">As condições que você alterou voltarão aos valores iniciais.</p>
      <div class="aws-anim-restart-actions">
        <button type="button" class="button secondary" data-anim-cmd="cancel-restart" aria-describedby="${restartId}-description">Manter configuração</button>
        <button type="button" class="button primary" data-anim-cmd="confirm-restart">Confirmar reinício</button>
      </div>
    </div>` : ""}
    ${restarted ? '<div class="aws-anim-outcome aws-anim-restart-note"><p><strong>Reinício concluído.</strong> Etapa 1, em pausa.</p></div>' : ""}
  </div>`;

  const stepProgressNav = `<div class="aws-anim-progress">
    <div class="aws-anim-progress-head">
      <span class="aws-anim-step-counter">Etapa ${stepIndex + 1} de ${stepCount} · <strong>${e(stepTitle)}</strong></span>
      ${reducedMotion ? '<span class="aws-anim-reduced-badge">Movimento reduzido ativo · avance pelas etapas manualmente.</span>' : ""}
    </div>
    <ol class="aws-anim-step-pills" aria-label="Ir direto para uma etapa">
      ${sequence.steps.map((item, idx) => `<li>
        <button type="button" class="aws-anim-step-pill" data-anim-step="${idx}" aria-current="${idx === stepIndex ? "step" : "false"}">
          <span class="aws-anim-step-num">${idx + 1}</span>
          <span class="aws-anim-step-name">${e(item.shortTitle || item.title)}</span>
        </button>
      </li>`).join("")}
    </ol>
  </div>`;

  const alertsMarkup = `
    ${validationError ? `<p class="aws-anim-alert" data-tone="danger" role="alert"><strong>Ação indisponível:</strong> ${addressText(validationError)}</p>` : ""}
    ${outcome ? `<div class="aws-anim-outcome" data-tone="${e(outcome.tone || "info")}">
      <p><strong>${e(outcome.title)}:</strong> ${addressText(outcome.detail)}</p>
    </div>` : ""}`;

  const stageMarkup = viewMode === "static"
    ? renderStaticView(snapshot, predictionPhase, alertsMarkup)
    : `<div class="aws-anim-stage-wrap">
        <p class="aws-anim-pan-hint">Em telas estreitas, deslize horizontalmente ou use o resumo de componentes abaixo.</p>
        <div class="aws-anim-svg-scroll" role="region" aria-label="Topologia interativa de ${e(sequence.title)}" tabindex="0">
          <svg class="aws-anim-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${e(`${sequence.title} — Etapa ${stepIndex + 1}: ${stepTitle}`)}">
            <defs>
              <marker id="${e(markerPrefix)}-base" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path class="aws-anim-arrow-base" d="M 0 0 L 10 5 L 0 10 Z"/>
              </marker>
              <marker id="${e(markerPrefix)}-active" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path class="aws-anim-arrow-active" d="M 0 0 L 10 5 L 0 10 Z"/>
              </marker>
              <marker id="${e(markerPrefix)}-blocked" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path class="aws-anim-arrow-blocked" d="M 0 0 L 10 5 L 0 10 Z"/>
              </marker>
            </defs>
            <g class="aws-anim-boundaries">${(sequence.topology.boundaries || []).map((b) => renderBoundary(b, visual.boundaries)).join("")}</g>
            <g class="aws-anim-edges">${sequence.topology.edges.map((edge) => renderEdge(edge, visual.edges, markerPrefix)).join("")}</g>
            <g class="aws-anim-nodes">${sequence.topology.nodes.map((node) => renderNode(node, visual.nodes)).join("")}</g>
            <g class="aws-anim-packets" data-anim-packets aria-hidden="true">${renderPacketsMarkup(snapshot)}</g>
          </svg>
        </div>
        ${renderLegend(sequence, visual)}
        ${renderNodeStateList(sequence, visual)}
      </div>
      ${renderTelemetryWidgets(visual)}
      ${renderStepPanel(step, visual)}
      <section class="aws-anim-experiment" aria-label="Experimente alterar condições">
        <h4>Experimente no cenário</h4>
        ${renderScenarioControls(snapshot, scenarioEvent, alertsMarkup)}
        ${scenarioEvent ? "" : alertsMarkup}
      </section>`;

  return `${sequenceSwitcher}
    ${transportBar}
    ${viewMode === "static" ? "" : stepProgressNav}
    ${stageMarkup}`;
}

export function renderPredictionQuestion(modelId, round, variation = false) {
  return `<fieldset class="aws-anim-forecast">
    <legend><span>${variation ? "E se…?" : "Antes de começar, preveja"}</span> ${e(round.question)}</legend>
    ${round.options.map((option, index) => `<label>
      <input type="radio" name="forecast-${e(modelId)}" value="${index}">
      <span>${e(option)}</span>
    </label>`).join("")}
    <div class="aws-anim-forecast-actions">
      <button type="button" class="button primary" data-prediction-test disabled>Testar previsão</button>
      <button type="button" class="button secondary" data-prediction-skip>Pular previsão</button>
    </div>
  </fieldset>`;
}

export function renderPredictionResult(round, choice, snapshot) {
  const observed = !snapshot.validationError && snapshot.outcome
    && Object.entries(round.observed).every(([key, value]) => snapshot.params[key] === value);
  if (!observed) {
    return '<p tabindex="-1" data-prediction-error>O cenário mudou. Reinicie para testar a previsão.</p>';
  }
  const matched = choice === round.correct;
  const observeLabel = snapshot.viewMode === "static" ? "Ver equivalente estático" : "Ver no diagrama";
  return `<div data-prediction-result>
    <h4 tabindex="-1">${matched ? "Você previu o resultado" : "O resultado foi diferente"}</h4>
    <dl>
      <div><dt>Sua previsão</dt><dd>${e(round.options[choice])}</dd></div>
      <div><dt>O que aconteceu</dt><dd>${e(matched ? snapshot.outcome.title : round.options[round.correct])}</dd></div>
    </dl>
    <p>${e(round.explanation)}</p>
    <div class="aws-anim-forecast-actions">
      <button type="button" class="button secondary" data-prediction-observe>${observeLabel}</button>
      ${round.variation ? '<button type="button" class="button secondary" data-prediction-vary>E se…? Mudar uma condição</button>' : ""}
    </div>
  </div>`;
}

export function renderWorkbenchShell(snapshot) {
  const { model } = snapshot;
  const headingId = `aws-anim-heading-${model.id}`;
  const predict = model.prediction?.sequenceId === snapshot.sequenceId;
  return `<article class="aws-anim-workbench" data-aws-anim-workbench="${e(model.id)}" aria-labelledby="${e(headingId)}">
    <header class="aws-anim-header">
      <div class="aws-anim-header-copy">
        <div class="aws-anim-meta">
          ${renderTransparentAwsIcon(model.service.icon, 38)}
          <div>
            <p class="aws-library-exam-code">Domínio ${e(model.domain.id)} · Tarefas ${e(model.tasks.join(", "))} · CLF-C02</p>
            <h3 id="${e(headingId)}" tabindex="-1">${e(model.title)}</h3>
          </div>
        </div>
      </div>
      <button type="button" class="button secondary aws-anim-close" data-anim-cmd="close" aria-label="Fechar demonstração de ${e(model.title)}">Fechar demonstração</button>
    </header>
    <div class="sr-only" role="status" aria-live="polite" aria-atomic="true" data-anim-live>${predict ? "" : e(snapshot.announcement)}</div>
    <div data-anim-prediction${predict ? "" : " hidden"}>${predict ? renderPredictionQuestion(model.id, model.prediction) : ""}</div>
    <div class="aws-anim-body" data-anim-body>${renderWorkbenchBodyMarkup(snapshot)}</div>
    <div data-anim-introduction${predict ? " hidden" : ""}>
      <p class="aws-anim-objective"><strong>Objetivo de aprendizagem:</strong> ${e(model.learningObjective)}</p>
      <p class="aws-anim-intro">${e(model.intro)} <span class="aws-anim-illustrative-note">Tempos e métricas são ilustrativos para estudo conceitual.</span></p>
    </div>
    <footer class="aws-anim-footer">
      <details class="aws-anim-details">
        <summary>Síntese do conceito, diferenciações e premissas</summary>
        <div class="aws-anim-details-content">
          <p><strong>Síntese:</strong> ${e(model.conceptSummary)}</p>
          <p><strong>Diferenciações e pontos de atenção para a prova:</strong></p>
          <ul>${model.distinctions.map((item) => `<li><strong>${e(item.title)}:</strong> ${e(item.text)}</li>`).join("")}</ul>
          ${model.exceptionalBehavior ? `<p><strong>${e(model.exceptionalBehavior.title)}:</strong> ${e(model.exceptionalBehavior.text)}</p>` : ""}
          <p><strong>Premissas didáticas deste cenário:</strong></p>
          <ul>${model.assumptions.map((item) => `<li>${e(item)}</li>`).join("")}</ul>
        </div>
      </details>
      ${model.reflectionQuestion ? `<p>${e(model.reflectionQuestion.prompt)}</p><details class="aws-anim-details">
        <summary>Ver resposta comentada</summary>
        <div class="aws-anim-details-content">
          <p>${e(model.reflectionQuestion.answer)}</p>
        </div>
      </details>` : ""}
      <div class="aws-anim-sources">
        <strong>Referências oficiais AWS:</strong>
        <ul>
          ${model.references.map(({ label, url }) => `<li><a class="text-link" href="${e(url)}" target="_blank" rel="noopener noreferrer">${e(label)}</a></li>`).join("")}
        </ul>
      </div>
    </footer>
  </article>`;
}
