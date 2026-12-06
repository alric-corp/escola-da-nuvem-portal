// Gera o editável draw.io e as exportações SVG clara e escura da VPC a partir do modelo calculado em services.js.
// Uso: node scripts/export-aws-vpc.mjs /Applications/draw.io.app/Contents/MacOS/draw.io
// O portal sobrepõe os ícones oficiais da release às exportações; o draw.io desenha limites, conexões e textos.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { vpcDiagram } from "../frontend/data/aws-library/diagrams/services.js";
import { ICON, blockedPath } from "../frontend/data/aws-library/diagrams/graph.js";

const [binary] = process.argv.slice(2);
const version = "32.7.4";
if (!binary || execFileSync(binary, ["--version"], { encoding: "utf8" }).trim() !== version) {
  throw new Error(`Informe o executável do draw.io Desktop ${version}.`);
}

const escape = (text) => String(text).replace(/[&<>"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[char]));
const [width, height] = vpcDiagram.size;
// Mesmos valores dos tokens de diagrama em frontend/aws-visual.css: [contorno, texto, preenchimento].
const palettes = {
  light: {
    canvas: "#ffffff", ink: "#141e2f", muted: "#4b535e", line: "#3d4a5c", labelBorder: "#c9d1db", blocked: "#bd1f3d",
    region: ["#00a4a6", "#126a9c"], zone: ["#147eba", "#126a9c"], vpc: ["#8c4fff", "#6f36e0"],
    public: ["#7aa116", "#2f6e0e", "#f2f6e8"], private: ["#00a4a6", "#0e6d8f", "#e6f6f7"],
  },
  dark: {
    canvas: "#11161d", ink: "#ffffff", muted: "#b9bec6", line: "#b4c0ce", labelBorder: "#3b4552", blocked: "#ff8993",
    region: ["#00a4a6", "#7cc2fd"], zone: ["#4a9fe0", "#7cc2fd"], vpc: ["#8c4fff", "#b49cff"],
    public: ["#7aa116", "#a6d65f", "#1e271c"], private: ["#00a4a6", "#5fd4d6", "#0f272d"],
  },
};
const dashes = { region: "7 4", zone: "5 4" };
// Mesmos traços e pontas do renderizador (aws-visual.css): o significado da conexão não depende da cor.
const edgeStyles = {
  default: { width: 1.5, arrow: "block" },
  sync: { width: 1.75, arrow: "block" },
  traffic: { width: 2.25, arrow: "open" },
  return: { width: 1.25, arrow: "open", dash: "4 3" },
  async: { width: 1.5, arrow: "open", dash: "9 4" },
  event: { width: 2, arrow: "block", dash: "1 4" },
  poll: { width: 1.5, arrow: "block", dash: "10 3 2 3" },
  replication: { width: 1.5, arrow: "block", dash: "12 4" },
  blocked: { width: 1.5, arrow: "none", dash: "6 4" },
  assoc: { width: 1.25, arrow: "none" },
};
const filled = new Set(["public", "private"]);

let counter = 0;
const cellId = (prefix) => `${prefix}-${++counter}`;
function vertex(text, [x, y, w, h], style) {
  return `<mxCell id="${cellId("v")}" value="${escape(text)}" style="${style};html=0;" vertex="1" parent="1"><mxGeometry x="${x}" y="${y}" width="${w}" height="${h}" as="geometry"/></mxCell>`;
}
const textStyle = (color, size, bold, align = "center", background = "none") =>
  `text;align=${align};verticalAlign=middle;whiteSpace=nowrap;resizable=0;spacing=0;fontFamily=Arial;fontColor=${color};fontSize=${size};fontStyle=${bold ? 1 : 0};labelBackgroundColor=${background}`;

// Mesmo critério do renderizador: o halo do título usa o preenchimento do limite que o contém.
function halo(group, palette) {
  if (filled.has(group.kind)) return palette[group.kind][2];
  const [x, y] = group.box;
  const parent = vpcDiagram.groups.find((other) => other !== group && filled.has(other.kind) &&
    other.box[0] <= x && other.box[1] <= y && other.box[0] + other.box[2] >= x && other.box[1] + other.box[3] >= y);
  return parent ? palette[parent.kind][2] : palette.canvas;
}

function drawio(palette) {
  counter = 0;
  const cells = [vertex("", [0, 0, width, height], `fillColor=${palette.canvas};strokeColor=none;locked=1`)];
  for (const group of vpcDiagram.groups) {
    const [stroke, , fill] = palette[group.kind];
    cells.push(vertex("", group.box, `rounded=0;fillColor=${fill || "none"};strokeColor=${stroke};strokeWidth=${filled.has(group.kind) ? 1 : 1.5};` +
      `dashed=${dashes[group.kind] ? 1 : 0};dashPattern=${dashes[group.kind] || "1 0"}`));
  }
  const point = ([x, y], attributes = "") => `<mxPoint x="${x}" y="${y}"${attributes}/>`;
  const line = (points, style) => {
    const [start, ...rest] = points;
    const end = rest.pop();
    cells.push(`<mxCell id="${cellId("e")}" style="${style}" edge="1" parent="1"><mxGeometry relative="1" as="geometry">${point(start, ' as="sourcePoint"')}${point(end, ' as="targetPoint"')}<Array as="points">${rest.map((p) => point(p)).join("")}</Array></mxGeometry></mxCell>`);
  };
  for (const edge of vpcDiagram.edges) {
    const kind = edge.kind || "default";
    const { width: strokeWidth, arrow, dash } = edgeStyles[kind];
    const color = kind === "blocked" ? palette.blocked : palette.line;
    const fill = arrow === "block" ? 1 : 0;
    const style = `endArrow=${arrow};endFill=${fill};endSize=6;startArrow=${edge.both ? arrow : "none"};startFill=${fill};startSize=6;` +
      `strokeColor=${color};strokeWidth=${strokeWidth};rounded=1;arcSize=16;html=0;` + (dash ? `dashed=1;dashPattern=${dash};` : "");
    if (kind !== "blocked") {
      line(edge.points, style);
      continue;
    }
    // O caminho bloqueado para antes do destino, onde fica o ✕.
    const { points, mark: [x, y] } = blockedPath(edge.points);
    line(points, style);
    const cross = `endArrow=none;startArrow=none;strokeColor=${color};strokeWidth=2.25;html=0;`;
    line([[x - 6, y - 6], [x + 6, y + 6]], cross);
    line([[x + 6, y - 6], [x - 6, y + 6]], cross);
  }
  for (const group of vpcDiagram.groups) {
    const [x, y] = group.box;
    const [, color] = palette[group.kind];
    const left = x + (group.icon ? 32 : 12);
    cells.push(vertex(group.title, [left - 3, y + 7, group.title.length * 7.4 + 6, 18], textStyle(color, 12.5, true, "left", halo(group, palette))));
  }
  for (const item of vpcDiagram.nodes) {
    const [cx, cy] = item.at;
    const top = cy + ICON / 2 + 8;
    item.titleLines.forEach((line, index) => cells.push(vertex(line, [cx - item.width / 2, top + index * 16, item.width, 16], textStyle(palette.ink, 13, true))));
    const subtitleTop = top + item.titleLines.length * 16;
    item.subtitleLines.forEach((line, index) => cells.push(vertex(line, [cx - item.width / 2, subtitleTop + index * 15, item.width, 15], textStyle(palette.muted, 12, false))));
  }
  for (const edge of vpcDiagram.edges) {
    if (edge.labelBox) {
      const [x, y, w, h] = edge.labelBox;
      const shift = edge.badge ? 24 : 0;
      cells.push(vertex("", edge.labelBox, `rounded=1;arcSize=50;fillColor=${palette.canvas};strokeColor=${palette.labelBorder}`));
      cells.push(vertex(edge.labelText.join("\n"), [x + shift, y, w - shift, h], textStyle(palette.muted, 12, true)));
    }
    if (edge.badge) {
      const [bx, by] = edge.badge;
      cells.push(vertex(String(edge.step), [bx - 9, by - 9, 18, 18], `ellipse;fillColor=${palette.ink};strokeColor=none;fontColor=${palette.canvas};fontSize=11;fontStyle=1;fontFamily=Arial;align=center;verticalAlign=middle`));
    }
  }
  return `<mxfile host="Desktop" version="${version}" type="device"><diagram id="vpc" name="VPC em duas AZs"><mxGraphModel grid="0" page="1" pageScale="1" pageWidth="${width}" pageHeight="${height}"><root><mxCell id="0"/><mxCell id="1" parent="0"/>\n${cells.join("\n")}\n</root></mxGraphModel></diagram></mxfile>\n`;
}

const temporary = mkdtempSync(join(tmpdir(), "edn-drawio-"));
try {
  const editable = fileURLToPath(new URL("../docs/diagrams/biblioteca-aws/vpc.drawio", import.meta.url));
  writeFileSync(editable, drawio(palettes.light));
  for (const [theme, palette] of Object.entries(palettes)) {
    const source = theme === "light" ? editable : join(temporary, "vpc-dark.drawio");
    if (theme === "dark") writeFileSync(source, drawio(palette));
    const exported = join(temporary, `vpc-${theme}.svg`);
    execFileSync(binary, ["--disable-update", "--export", "--format", "svg", "--size", "page", "--theme", "light",
      "--transparent", "--embed-svg-fonts", "false", "--output", exported, source], { stdio: "inherit", timeout: 40_000 });
    // O export mantém os atributos de apresentação SVG ao lado do CSS redundante.
    const svg = readFileSync(exported, "utf8")
      .replace(/^<!DOCTYPE svg PUBLIC [^>]+>\r?\n/m, "")
      .replace(/ (?:style|data-cell-id)="[^"]*"/g, "");
    const output = new URL(`../frontend/assets/aws-diagrams/vpc-${theme}.svg`, import.meta.url);
    writeFileSync(output, svg);
  }
} finally {
  rmSync(temporary, { recursive: true, force: true });
}
