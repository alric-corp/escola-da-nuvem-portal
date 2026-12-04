import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { vpcDiagram } from "../frontend/data/aws-library/diagrams/services.js";
import { edgeLabel, edgePoints } from "../frontend/data/aws-library/diagrams/graph.js";

const [binary] = process.argv.slice(2);
const version = "32.7.4";
if (!binary || execFileSync(binary, ["--version"], { encoding: "utf8" }).trim() !== version) {
  throw new Error(`Informe o executável do draw.io Desktop ${version}.`);
}

const escape = (text) => text.replace(/[&<>"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[char]));
const [width, height] = vpcDiagram.size;
const palettes = {
  light: { surface: "#f7f9fd", node: "#ffffff", zone: "#f4f8ff", region: "#edf2f8", vpc: "#fbfcff",
    private: "#f4f5fc", public: "#edf8f4", border: "#7f91a6", text: "#1a2d47", sub: "#45586e", edge: "#466581" },
  dark: { surface: "#152334", node: "#1f3046", zone: "#18293d", region: "#19283a", vpc: "#172436",
    private: "#222c47", public: "#16383b", border: "#7c90ab", text: "#f2f6fe", sub: "#c2d0e1", edge: "#b5d3ed" },
};

function vertex(id, text, [x, y, w, h], style) {
  return `<mxCell id="${id}" value="${escape(text)}" style="${style};html=0;" vertex="1" parent="1"><mxGeometry x="${x}" y="${y}" width="${w}" height="${h}" as="geometry"/></mxCell>`;
}
function label(id, text, x, y, w, h, color, size, bold = false, align = "left") {
  return vertex(id, text, [x, y, w, h], `text;align=${align};verticalAlign=middle;whiteSpace=nowrap;resizable=0;spacing=0;fontFamily=Arial;fontColor=${color};fontSize=${size};fontStyle=${bold ? 1 : 0}`);
}

function drawio(palette) {
  const cells = [vertex("page-background", "", [0, 0, width, height], `fillColor=${palette.surface};strokeColor=none;locked=1`)];
  for (const [i, group] of vpcDiagram.groups.entries()) {
    const [x, y, w] = group.box;
    cells.push(vertex(`group-${i}`, "", group.box,
      `rounded=1;arcSize=7;fillColor=${palette[group.kind]};strokeColor=${palette.border};dashed=${group.kind === "zone" ? 1 : 0}`));
    cells.push(label(`group-label-${i}`, group.title, x + (group.icon ? 37 : 14), y + 4, w - 48, 22, palette.text, 14, true));
  }
  const nodes = new Map(vpcDiagram.nodes.map((node) => [node.id, node]));
  for (const [i, edge] of vpcDiagram.edges.entries()) {
    const points = edgePoints(nodes, edge);
    const point = ([x, y], attrs = "") => `<mxPoint x="${x}" y="${y}"${attrs}/>`;
    const stops = points.slice(1, -1).map((p) => point(p)).join("");
    cells.push(`<mxCell id="link-${i}" style="endArrow=block;endFill=1;strokeColor=${palette.edge};strokeWidth=2;rounded=0;html=0;" edge="1" parent="1"><mxGeometry relative="1" as="geometry">${point(points[0], ' as="sourcePoint"')}${point(points.at(-1), ' as="targetPoint"')}<Array as="points">${stops}</Array></mxGeometry></mxCell>`);
    const [x,y] = edgeLabel(points, edge);
    cells.push(label(`link-label-${i}`, edge.label, x - 70, y - 13, 140, 17, palette.sub, 13, true, "center"));
  }
  for (const node of vpcDiagram.nodes) {
    const [x, y, w] = node.box;
    cells.push(vertex(node.id, "", node.box, `rounded=1;arcSize=12;fillColor=${palette.node};strokeColor=${palette.border}`));
    cells.push(label(node.id + "-label", node.title, x + 51, y + 11, w - 53, 23, palette.text, 14, true));
    cells.push(label(node.id + "-sub", node.subtitle, x + 51, y + 32, w - 53, 21, palette.sub, 13));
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
