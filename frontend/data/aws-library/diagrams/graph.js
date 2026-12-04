// As dimensões e posições pertencem à composição didática de cada diagrama.
export const serviceNode = (id, service, title, x, y, subtitle = "", width = 168) =>
  ({ id, icon: ["services", service], title, subtitle, box: [x, y, width, 65] });
export const resourceNode = (id, resource, title, x, y, subtitle = "", width = 168) =>
  ({ id, icon: ["resources", resource], title, subtitle, box: [x, y, width, 65] });
export const boundary = (title, kind, box, icon) => ({ title, kind, box, icon });
export const link = (from, to, label, options = {}) => ({ from, to, label, ...options });

function port([x, y, w, h], side) {
  return {
    top: [x + w / 2, y],
    right: [x + w, y + h / 2],
    bottom: [x + w / 2, y + h],
    left: [x, y + h / 2],
  }[side];
}

export function edgePoints(nodes, edge) {
  return [
    port(nodes.get(edge.from).box, edge.fromSide || "right"),
    ...(edge.via ?? []),
    port(nodes.get(edge.to).box, edge.toSide || "left"),
  ];
}

export function edgeLabel(points, edge) {
  if (edge.labelAt) return edge.labelAt;
  const [a, b] = points.slice(1).map((point, index) => [points[index], point])
    .reduce((largest, pair) => Math.hypot(pair[1][0] - pair[0][0], pair[1][1] - pair[0][1]) >
      Math.hypot(largest[1][0] - largest[0][0], largest[1][1] - largest[0][1]) ? pair : largest);
  return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 9];
}

export const edgeKinds = {
  default: "Caminho principal",
  event: "Evento, consulta ou ação de controle",
  replication: "Replicação ou contingência",
};
