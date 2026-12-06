// Modelo declarativo dos diagramas da Biblioteca AWS (Visual Learning System V3).
//
// Cada diagrama declara nós, limites e conexões. Os nós ficam no grid de 8 px pelo centro do ícone (`at`).
// Os limites são calculados a partir dos membros, e as conexões são roteadas de forma ortogonal a partir
// dos lados dos ícones. O mesmo modelo calculado alimenta o SVG do portal, a exportação do draw.io,
// a descrição textual e os testes de sobreposição.

export const GRID = 8;
export const ICON = 48;
const PORT_GAP = 6;
const LABEL_GAP = 8;
const TITLE_LINE = 16;
const SUBTITLE_LINE = 15;
const GROUP_TITLE = 40;
const GROUP_PAD = 16;
const MARGIN = 24;

// Larguras aproximadas da Inter por classe de caractere, em em. Os testes de navegador medem o texto real
// e falham se um rótulo ultrapassar a área calculada aqui.
const narrow = new Set("iIjlt.,;:'|!·()[]f/ ");
const wide = new Set("mwMW@%");
export function textWidth(text, size = 13, weight = 600) {
  let em = 0;
  for (const char of String(text)) {
    if (char === " ") em += 0.28;
    else if (narrow.has(char)) em += 0.32;
    else if (wide.has(char)) em += 0.86;
    else if (/[A-ZÁÉÍÓÚÂÊÔÃÕÇ]/.test(char)) em += 0.67;
    else if (/[0-9]/.test(char)) em += 0.6;
    else if (char === "→" || char === "↔") em += 0.9;
    else em += 0.56;
  }
  return em * size * (weight >= 600 ? 1.04 : 1) * 1.04;
}

// Quebra em até `max` linhas sem cortar palavras. Uma palavra maior que a largura fica na própria linha.
export function wrap(text, width, size, weight, max = 2) {
  if (!text) return [];
  const words = String(text).split(" ");
  const lines = [];
  for (const word of words) {
    const last = lines.at(-1);
    if (last !== undefined && textWidth(`${last} ${word}`, size, weight) <= width) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  if (lines.length <= max) return lines;
  return [...lines.slice(0, max - 1), lines.slice(max - 1).join(" ")];
}

const round = (value) => Math.round(value * 2) / 2;

/**
 * Nó com ícone oficial e rótulo abaixo do ícone.
 * @param {string} id
 * @param {[string, string]} icon família e identificador no catálogo de ícones
 * @param {string} title
 * @param {[number, number]} at centro do ícone
 * @param {string} [subtitle]
 * @param {number} [width] largura reservada ao rótulo
 */
export function node(id, icon, title, at, subtitle = "", width = 152) {
  const titleLines = wrap(title, width - 8, 13, 600);
  const subtitleLines = wrap(subtitle, width - 8, 12, 400);
  const height = ICON + LABEL_GAP + titleLines.length * TITLE_LINE + subtitleLines.length * SUBTITLE_LINE;
  const [cx, cy] = at;
  return {
    id, icon, title, subtitle, at, width, titleLines, subtitleLines,
    box: [cx - width / 2, cy - ICON / 2, width, height],
  };
}
export const service = (id, slug, title, at, subtitle, width) => node(id, ["services", slug], title, at, subtitle, width);
export const resource = (id, slug, title, at, subtitle, width) => node(id, ["resources", slug], title, at, subtitle, width);

/**
 * Limite ou agrupamento. `members` lista nós e outros limites. `pad` acrescenta espaço [cima, direita, baixo, esquerda].
 * `overlay` identifica um limite que atravessa outros, como um grupo de Auto Scaling em duas zonas.
 */
export const group = (id, title, kind, members, options = {}) => ({ id, title, kind, members, ...options });

export const link = (from, to, label = "", options = {}) => ({ from, to, label, ...options });

export const groupIcons = {
  region: "region", vpc: "vpc", public: "public-subnet", private: "private-subnet", autoscaling: "auto-scaling",
};

/**
 * Semântica das conexões. Cada tipo tem traço e ponta próprios (aws-visual.css) e item de legenda com texto,
 * para que o significado não dependa só da cor. O tipo é escolhido pelo significado técnico de cada conexão,
 * nunca pelo nome do serviço. "default" continua válido para fluxos em que a forma de comunicação não é o objeto
 * de estudo; "sync" e "default" usam o mesmo traço contínuo e por isso não aparecem no mesmo diagrama.
 * Gateways, NAT, VPN, Direct Connect e endpoints encaminham tráfego de rede: essas conexões usam "traffic", não
 * "sync", que fica para a comunicação de aplicação.
 * Sentido da seta: chamada, tráfego e evento vão de quem inicia ao destino; a resposta volta a quem iniciou; a
 * consulta (poll) vai do consumidor à origem consultada; a associação não tem sentido.
 */
export const edgeKinds = {
  default: "Fluxo principal: dados ou ação no sentido da seta",
  sync: "Chamada síncrona: quem chama aguarda a resposta",
  traffic: "Encaminhamento de tráfego de rede: os pacotes seguem a rota",
  return: "Resposta: volta a quem iniciou a comunicação",
  async: "Mensagem assíncrona: fica guardada até ser consumida",
  event: "Evento ou notificação: a origem não aguarda o destino",
  poll: "Consulta (poll): o consumidor busca os dados na origem",
  replication: "Replicação, cópia ou contingência",
  blocked: "Caminho que não acontece",
  assoc: "Associação, sem fluxo de dados",
};

// Nome curto do tipo na descrição textual do diagrama.
export const edgeKindNames = {
  default: "fluxo principal", sync: "chamada síncrona", traffic: "encaminhamento de tráfego de rede", return: "resposta", async: "mensagem assíncrona",
  event: "evento ou notificação", poll: "consulta (poll)", replication: "replicação ou contingência",
  blocked: "caminho que não acontece", assoc: "associação",
};

// Sem ponta de seta: a associação não tem sentido e o caminho bloqueado não chega ao destino.
export const undirectedKinds = new Set(["assoc", "blocked"]);

export const boundaryKinds = {
  account: "Conta AWS",
  region: "Região AWS",
  vpc: "VPC",
  zone: "Availability Zone",
  public: "Sub-rede pública",
  private: "Sub-rede privada",
  autoscaling: "Grupo de Auto Scaling",
  onprem: "Ambiente fora da AWS",
  edge: "Borda da rede AWS",
  logical: "Agrupamento lógico",
  lane: "Coluna de comparação",
};

function union(boxes) {
  const x = Math.min(...boxes.map(([left]) => left));
  const y = Math.min(...boxes.map(([, top]) => top));
  const right = Math.max(...boxes.map(([left, , w]) => left + w));
  const bottom = Math.max(...boxes.map(([, top, , h]) => top + h));
  return [x, y, right - x, bottom - y];
}

function resolveGroups(groups, nodes, spacing = GROUP_PAD) {
  const byId = new Map(groups.map((item) => [item.id, item]));
  const boxes = new Map();
  const visit = (item, trail = []) => {
    if (boxes.has(item.id)) return boxes.get(item.id);
    if (trail.includes(item.id)) throw new Error(`Limite circular: ${[...trail, item.id].join(" → ")}`);
    if (item.box) {
      boxes.set(item.id, item.box);
      return item.box;
    }
    const memberBoxes = item.members.map((member) => {
      if (nodes.has(member)) return nodes.get(member).box;
      if (byId.has(member)) return visit(byId.get(member), [...trail, item.id]);
      throw new Error(`Membro desconhecido em ${item.id}: ${member}`);
    });
    const [top, right, bottom, left] = item.pad ?? [0, 0, 0, 0];
    const [x, y, w, h] = union(memberBoxes);
    const lines = titleLines(item);
    const titleSpace = item.title ? GROUP_TITLE + (lines.length - 1) * TITLE_LINE : spacing;
    const box = [x - spacing - left, y - titleSpace - top, w + 2 * spacing + left + right, h + titleSpace + spacing + top + bottom];
    // O título nunca ultrapassa o limite: a caixa cresce igualmente para os dois lados.
    const titleWidth = item.title ? Math.max(...lines.map((line) => textWidth(line, 12.5, 650))) + (item.icon ?? groupIcons[item.kind] ? 32 : 12) + 12 : 0;
    if (box[2] < titleWidth) {
      box[0] -= (titleWidth - box[2]) / 2;
      box[2] = titleWidth;
    }
    boxes.set(item.id, box.map(round));
    return boxes.get(item.id);
  };
  return groups.map((item) => ({ ...item, box: visit(item), icon: item.icon ?? groupIcons[item.kind], titleLines: titleLines(item) }));
}

// Título do limite em uma linha ou, com `titleWidth` (arranjo estreito), em até duas linhas sem cortar palavras.
function titleLines({ title, titleWidth }) {
  if (!title) return [];
  return titleWidth ? wrap(title, titleWidth, 12.5, 650, 2) : [title];
}

export function nodePorts(item) {
  const [cx, cy] = item.at;
  const [, y, , h] = item.box;
  return {
    top: [cx, cy - ICON / 2 - PORT_GAP],
    bottom: [cx, y + h + PORT_GAP],
    left: [cx - ICON / 2 - PORT_GAP, cy],
    right: [cx + ICON / 2 + PORT_GAP, cy],
  };
}

const horizontal = (side) => side === "left" || side === "right";

function sides(source, target, route) {
  const dx = target.at[0] - source.at[0];
  const dy = target.at[1] - source.at[1];
  const across = dx >= 0 ? ["right", "left"] : ["left", "right"];
  const down = dy >= 0 ? ["bottom", "top"] : ["top", "bottom"];
  if (Math.abs(dy) < 4) return across;
  if (Math.abs(dx) < 4) return down;
  if (route === "hv") return [across[0], down[1]];
  if (route === "vh") return [down[0], across[1]];
  return Math.abs(dx) >= Math.abs(dy) ? across : down;
}

function shift(point, side, offset = 0) {
  return horizontal(side) ? [point[0], point[1] + offset] : [point[0] + offset, point[1]];
}

export function routeEdge(nodes, edge) {
  const source = nodes.get(edge.from);
  const target = nodes.get(edge.to);
  if (!source || !target) throw new Error(`Conexão com nó desconhecido: ${edge.from} → ${edge.to}`);
  const [defaultFrom, defaultTo] = sides(source, target, edge.route);
  const fromSide = edge.fromSide ?? defaultFrom;
  const toSide = edge.toSide ?? defaultTo;
  const start = shift(nodePorts(source)[fromSide], fromSide, edge.fromOffset);
  const end = shift(nodePorts(target)[toSide], toSide, edge.toOffset);
  if (edge.via) return [start, ...edge.via, end];
  if (horizontal(fromSide) && horizontal(toSide)) {
    if (start[1] === end[1]) return [start, end];
    const middle = edge.middle ?? Math.round((start[0] + end[0]) / 2 / GRID) * GRID;
    return [start, [middle, start[1]], [middle, end[1]], end];
  }
  if (!horizontal(fromSide) && !horizontal(toSide)) {
    if (start[0] === end[0]) return [start, end];
    const middle = edge.middle ?? Math.round((start[1] + end[1]) / 2 / GRID) * GRID;
    return [start, [start[0], middle], [end[0], middle], end];
  }
  return horizontal(fromSide) ? [start, [end[0], start[1]], end] : [start, [start[0], end[1]], end];
}

export function labelLines(label, width = 150) {
  return String(label).split("\n").flatMap((line) => wrap(line, width, 12, 500, 3));
}

export function labelBox(points, edge) {
  if (!edge.label) return null;
  const lines = labelLines(edge.label, edge.labelWidth);
  const width = Math.max(...lines.map((line) => textWidth(line, 12, 500))) + 14 + (edge.badge ? 24 : 0);
  const height = lines.length * 15 + 7;
  let center = edge.labelAt;
  if (!center) {
    const segments = points.slice(1).map((point, index) => [points[index], point]);
    const [[ax, ay], [bx, by]] = segments.reduce((best, segment) =>
      Math.hypot(segment[1][0] - segment[0][0], segment[1][1] - segment[0][1]) >
        Math.hypot(best[1][0] - best[0][0], best[1][1] - best[0][1]) ? segment : best);
    center = [(ax + bx) / 2, (ay + by) / 2];
  }
  return [round(center[0] - width / 2), round(center[1] - height / 2), round(width), height];
}

// O caminho bloqueado para antes do destino, onde fica o ✕: a conexão não se completa.
export function blockedPath(points) {
  const [ax, ay] = points.at(-2), [bx, by] = points.at(-1);
  const length = Math.hypot(bx - ax, by - ay) || 1;
  const stop = Math.min(22, length / 2);
  const end = [bx - (bx - ax) / length * stop, by - (by - ay) / length * stop].map(round);
  return { points: [...points.slice(0, -1), end], mark: end };
}

// Marcador numérico da etapa: dentro da pílula do rótulo ou, sem rótulo, no meio do primeiro segmento.
function badgeAt(points, edge, box) {
  if (edge.badgeAt) return edge.badgeAt;
  if (box) return [box[0] + 12, box[1] + box[3] / 2];
  const [[ax, ay], [bx, by]] = [points[0], points[1]];
  return [(ax + bx) / 2, (ay + by) / 2];
}

// Opções de posição de uma conexão. Um arranjo alternativo substitui só estas; tipo, rótulo, etapa e sentido
// continuam vindo do modelo principal.
const routeOptions = ["route", "fromSide", "toSide", "fromOffset", "toOffset", "middle", "via", "labelAt", "labelWidth", "badgeAt"];
export const edgeKey = ({ from, to }) => `${from}>${to}`;

/**
 * Arranjo alternativo da mesma topologia, por exemplo o estreito para telas de celular. O arranjo declara só
 * posição: centro e largura de rótulo dos nós (`nodes`, `widths`), rotas das conexões pela chave "origem>destino"
 * (`edges`), folga dos limites (`groups`, `spacing`) e margem. Nós, conexões, limites, títulos, tipos,
 * etapas e textos continuam no modelo principal: não existe uma segunda fonte de verdade.
 */
export function arrangement(spec, name) {
  const layout = spec.layouts?.[name];
  if (!layout) return null;
  const keys = spec.edges.map(edgeKey);
  for (const key of Object.keys(layout.edges ?? {})) {
    if (!keys.includes(key)) throw new Error(`${spec.title} (${name}): conexão desconhecida ${key}`);
    if (keys.indexOf(key) !== keys.lastIndexOf(key)) throw new Error(`${spec.title} (${name}): conexão ambígua ${key}`);
  }
  for (const id of Object.keys(layout.groups ?? {})) {
    if (!(spec.groups ?? []).some((item) => item.id === id)) throw new Error(`${spec.title} (${name}): limite desconhecido ${id}`);
  }
  const nodes = spec.nodes.map((item) => {
    const at = layout.nodes[item.id];
    if (!at) throw new Error(`${spec.title} (${name}): sem posição para ${item.id}`);
    return node(item.id, item.icon, item.title, at, item.subtitle, layout.widths?.[item.id] ?? item.width);
  });
  const edges = spec.edges.map((edge) => ({
    ...Object.fromEntries(Object.entries(edge).filter(([key]) => !routeOptions.includes(key))),
    ...(layout.edges?.[edgeKey(edge)] ?? {}),
  }));
  const groups = (spec.groups ?? []).map(({ pad, box, ...item }) => ({ ...item, ...(layout.groups?.[item.id] ?? {}) }));
  const { layouts, export: exported, ...rest } = spec;
  return { ...rest, nodes, edges, groups, spacing: layout.spacing, margin: layout.margin };
}

/**
 * Calcula a geometria completa de um diagrama: limites, rotas, rótulos e área de desenho.
 * Os nós, os títulos e o conteúdo editorial permanecem como declarados. Os arranjos alternativos declarados
 * em `layouts` são calculados da mesma forma e ficam em `arrangements`.
 */
export function diagram(spec) {
  const graph = compute(spec);
  if (spec.layouts) graph.arrangements = Object.fromEntries(Object.keys(spec.layouts).map((name) => [name, compute(arrangement(spec, name))]));
  return graph;
}

function compute(spec) {
  const margin = spec.margin ?? MARGIN;
  const nodes = new Map(spec.nodes.map((item) => [item.id, item]));
  if (nodes.size !== spec.nodes.length) throw new Error(`Nó repetido em ${spec.title}`);
  const groups = resolveGroups(spec.groups ?? [], nodes, spec.spacing);
  const firstStep = new Set();
  const kinds = new Set(spec.edges.map(({ kind }) => kind || "default"));
  for (const kind of kinds) if (!Object.hasOwn(edgeKinds, kind)) throw new Error(`Tipo de conexão desconhecido em ${spec.title}: ${kind}`);
  if (kinds.has("default") && kinds.has("sync")) throw new Error(`${spec.title}: "default" e "sync" no mesmo diagrama`);
  const edges = spec.edges.map((edge) => {
    const points = routeEdge(nodes, edge);
    const badge = edge.step && (edge.badge ?? !firstStep.has(edge.step));
    if (edge.step) firstStep.add(edge.step);
    const box = labelBox(points, { ...edge, badge });
    const labelText = edge.label ? labelLines(edge.label, edge.labelWidth) : [];
    return { ...edge, points, labelBox: box, labelText, badge: badge ? badgeAt(points, edge, box) : null };
  });
  const extents = [
    ...spec.nodes.map(({ box }) => box), ...groups.map(({ box }) => box),
    ...edges.flatMap(({ points, labelBox: box }) => [union(points.map(([x, y]) => [x, y, 0, 0])), ...(box ? [box] : [])]),
  ];
  const [x, y, w, h] = union(extents);
  const offset = [margin - x, margin - y];
  const move = ([left, top, width, height]) => [left + offset[0], top + offset[1], width, height];
  const movePoint = ([px, py]) => [px + offset[0], py + offset[1]];
  return {
    ...spec,
    size: [Math.ceil((w + 2 * margin) / GRID) * GRID, Math.ceil((h + 2 * margin) / GRID) * GRID],
    nodes: spec.nodes.map((item) => ({ ...item, at: movePoint(item.at), box: move(item.box) })),
    groups: groups.map((item) => ({ ...item, box: move(item.box) })),
    edges: edges.map((edge) => ({
      ...edge, points: edge.points.map(movePoint), labelBox: edge.labelBox && move(edge.labelBox),
      badge: edge.badge && movePoint(edge.badge),
    })),
  };
}
