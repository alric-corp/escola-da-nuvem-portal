// Visual Learning System da Biblioteca AWS: topologia preservada, geometria dos diagramas, anotações dos fluxos,
// ilustrações conceituais e preservação do conteúdo editorial. Sem navegador.
import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";

globalThis.location = { hostname: "portal.test", search: "", href: "https://portal.test/" };
const { serviceDiagrams } = await import("../frontend/data/aws-library/diagrams/services.js");
const { comparisonBlueprints, comparisonGraph, foundationDiagramTopics, foundationGraph } = await import("../frontend/data/aws-library/diagrams/comparisons.js");
const { ICON, boundaryKinds, textWidth } = await import("../frontend/data/aws-library/diagrams/graph.js");
const { comparisons } = await import("../frontend/aws-comparisons/index.js");
const { awsLibraryCertifications } = await import("../frontend/data/aws-library/index.js");
const { fundamentals } = await import("../frontend/data/aws-library/clf-c02/fundamentals/index.js");
const { architectureFlow, componentList, parseVisual, visualReference } = await import("../frontend/aws-visual-flows.js");
const { exampleFlowVisuals } = await import("../frontend/data/aws-library/visual/example-flows.js");
const { comparisonFlowVisuals } = await import("../frontend/data/aws-library/visual/comparison-flows.js");
const { foundationFlowVisuals } = await import("../frontend/data/aws-library/visual/foundation-flows.js");
const { conceptVisuals } = await import("../frontend/data/aws-library/visual/concepts.js");
const { conceptVisual } = await import("../frontend/aws-visual-concepts.js");
const { diagramFigure } = await import("../frontend/aws-library-diagrams.js");
const { fundamentalsPage } = await import("../frontend/pages/aws-fundamentals.js");
const { awsLibraryPage } = await import("../frontend/pages/aws-library.js");

const certification = awsLibraryCertifications.find(({ id }) => id === "clf-c02");
const services = certification.services;

function allGraphs() {
  const graphs = new Map();
  for (const [slug, graph] of Object.entries(serviceDiagrams)) {
    if (graphs.has(graph)) continue;
    graphs.set(graph, `serviço ${slug}`);
    // Os arranjos alternativos (estreito) passam pelas mesmas verificações de geometria.
    for (const [name, arranged] of Object.entries(graph.arrangements ?? {})) graphs.set(arranged, `serviço ${slug} (${name})`);
  }
  for (const id of Object.keys(comparisonBlueprints)) {
    const { participants } = comparisons.find((item) => item.id === id);
    graphs.set(comparisonGraph(id, participants), `comparação ${id}`);
    // Seleções parciais também precisam respeitar a geometria.
    if (participants.length > 2) graphs.set(comparisonGraph(id, participants.slice(1, 3)), `comparação ${id} parcial`);
  }
  for (const id of Object.keys(foundationDiagramTopics)) graphs.set(foundationGraph(id), `fundamento ${id}`);
  return [...graphs].map(([graph, name]) => ({ graph, name }));
}

const intersects = ([ax, ay, aw, ah], [bx, by, bw, bh], tolerance = 0) =>
  ax + tolerance < bx + bw && bx + tolerance < ax + aw && ay + tolerance < by + bh && by + tolerance < ay + ah;
const contains = ([ax, ay, aw, ah], [bx, by, bw, bh]) => bx >= ax && by >= ay && bx + bw <= ax + aw && by + bh <= ay + ah;
const iconBox = ({ at: [cx, cy] }) => [cx - ICON / 2, cy - ICON / 2, ICON, ICON];
function textBox({ at: [cx, cy], titleLines, subtitleLines }) {
  const width = Math.max(...titleLines.map((line) => textWidth(line, 13, 600)), ...subtitleLines.map((line) => textWidth(line, 12, 400)));
  return [cx - width / 2, cy + ICON / 2 + 8, width, titleLines.length * 16 + subtitleLines.length * 15];
}
const segmentBox = ([ax, ay], [bx, by]) => [Math.min(ax, bx), Math.min(ay, by), Math.abs(bx - ax) || 0.01, Math.abs(by - ay) || 0.01];

function members(graph) {
  const groups = new Map(graph.groups.map((group) => [group.id, group]));
  const resolve = (group) => new Set(group.members.flatMap((member) => groups.has(member) ? [...resolve(groups.get(member))] : [member]));
  return new Map(graph.groups.map((group) => [group.id, resolve(group)]));
}

// Mudanças de topologia da V4. Cada conexão acrescentada ou com sentido corrigido vem do texto da própria lição
// ou do resumo do diagrama: a resposta volta pelo API Gateway, o mapeamento de origem de eventos consulta a fila
// e o fluxo, o resolvedor repassa a resposta, o segredo volta pelo endpoint, o WAF bloqueia requisições, o NAT
// devolve as respostas e a internet não inicia conexão com a instância privada. O Route 53 consulta a saúde do
// alvo e o esquema segue do Data Catalog ao Athena, no mesmo sentido dos demais dados do diagrama.
const v4Changes = {
  added: {
    "API serverless com Lambda e DynamoDB": [["lambda", "api", "Resultado"], ["api", "client", "Resposta da API"]],
    "Distribuição de pedidos com SNS, SQS e Lambda": [["worker", "orders", "Consulta a fila"]],
    "Posições de veículos em processamento contínuo": [["consumer", "stream", "Lê registros"]],
    "Route 53 altera o destino em uma falha regional": [["resolver", "browser", "Repassa a resposta"]],
    "Uma aplicação lê um segredo por um endpoint privado": [["secrets", "endpoint", "Devolve o segredo"], ["endpoint", "app", ""]],
    "Proteção de borda para a página de login": [["distribution", "origin", "Bloqueadas pela regra"]],
    "VPC com saída à internet por zona": [["nat-a", "ec2-a", "Respostas"], ["nat-b", "ec2-b", "Respostas"], ["internet", "ec2-a", "Sem entrada direta"]],
    "Distribuição, consumo e roteamento": [["sqs-lambda", "sqs-queue", "Consulta"]],
  },
  reversed: {
    "Route 53 altera o destino em uma falha regional": [["primary", "dns", "Saúde do alvo"]],
    "Preparação e consulta de vendas no data lake": [["athena", "catalog", "Esquema"]],
  },
};

test("a topologia dos 70 grafos é a da main com as mudanças documentadas da V4, e cada conexão tem o tipo revisado", async () => {
  const base = JSON.parse(readFileSync(new URL("./fixtures/aws-diagram-topology-base.json", import.meta.url), "utf8"));
  const reviewed = JSON.parse(readFileSync(new URL("./fixtures/aws-diagram-edge-kinds.json", import.meta.url), "utf8"));
  const edgeList = (edges) => edges.map((edge) => JSON.stringify(edge)).sort();
  const topology = (graph) => ({
    title: graph.title, summary: graph.summary, type: graph.type || "architecture",
    nodes: graph.nodes.map(({ id, icon, title, subtitle }) => [id, icon.join("/"), title, subtitle || ""]).sort(),
    edges: edgeList(graph.edges.map(({ from, to, label, both }) => [from, to, label || "", Boolean(both)])),
    groups: (graph.groups ?? []).map(({ title }) => title).sort(),
    lesson: graph.lesson ?? null, focus: graph.focus ?? null,
  });
  // A base registra o tipo de conexão da main; a V4 substitui os tipos pela revisão semântica registrada à parte.
  const expected = (item) => {
    const reversed = v4Changes.reversed[item.title] ?? [];
    const added = v4Changes.added[item.title] ?? [];
    const edges = item.edges.map(([from, to, label, , both]) =>
      reversed.some(([a, b, text]) => a === from && b === to && text === label) ? [to, from, label, both] : [from, to, label, both]);
    return { ...item, edges: edgeList([...edges, ...added.map(([from, to, label]) => [from, to, label, false])]) };
  };
  const kinds = (graph) => graph.edges.map(({ from, to, label, kind }) => JSON.stringify([from, to, label || "", kind || "default"])).sort();
  assert.deepEqual(Object.keys(serviceDiagrams).sort(), Object.keys(base.services).sort());
  // A correção técnica do Textract (achado da OP 3) é verificada no teste próprio.
  for (const [slug, graph] of Object.entries(serviceDiagrams)) {
    if (slug !== "textract") assert.deepEqual(topology(graph), expected(base.services[slug]), slug);
    assert.deepEqual(kinds(graph), reviewed.services[slug].map((edge) => JSON.stringify(edge)).sort(), `${slug}: tipos revisados`);
  }
  const textract = topology(serviceDiagrams.textract);
  assert.deepEqual({ ...textract, nodes: undefined, edges: undefined }, { ...base.services.textract, nodes: undefined, edges: undefined });
  for (const id of Object.keys(base.comparisons)) {
    const { participants } = comparisons.find((item) => item.id === id);
    const graph = comparisonGraph(id, participants);
    assert.deepEqual(topology(graph), expected(base.comparisons[id]), id);
    assert.deepEqual(kinds(graph), reviewed.comparisons[id].map((edge) => JSON.stringify(edge)).sort(), `${id}: tipos revisados`);
  }
  // Toda mudança documentada existe de fato.
  const titles = new Set([...Object.values(serviceDiagrams).map(({ title }) => title), ...Object.values(comparisonBlueprints).map(({ title }) => title)]);
  for (const title of [...Object.keys(v4Changes.added), ...Object.keys(v4Changes.reversed)]) assert.ok(titles.has(title), title);
});

test("os limites usam tipos com significado e cada nó fica inteiro dentro ou fora de cada limite", () => {
  for (const { graph, name } of allGraphs()) {
    const membership = members(graph);
    for (const group of graph.groups) {
      assert.ok(Object.hasOwn(boundaryKinds, group.kind), `${name}: tipo ${group.kind}`);
      for (const node of graph.nodes) {
        const footprint = node.box;
        if (group.kind === "lane") continue;
        if (membership.get(group.id).has(node.id)) assert.ok(contains(group.box, footprint), `${name}: ${node.id} fora de ${group.title}`);
        else assert.ok(!intersects(group.box, footprint), `${name}: ${node.id} atravessa ${group.title}`);
      }
      for (const other of graph.groups) {
        if (other === group || group.overlay || other.overlay || !intersects(group.box, other.box)) continue;
        assert.ok(contains(group.box, other.box) || contains(other.box, group.box), `${name}: ${group.title} e ${other.title} se cruzam`);
      }
    }
    if (graph.type === "comparison") {
      for (const node of graph.nodes) assert.equal(graph.groups.filter((lane) => contains(lane.box, node.box)).length, 1, `${name}: ${node.id}`);
    }
  }
});

test("diagramas sem sobreposições: nós, rótulos, títulos de limites e rotas ortogonais que contornam outros nós", () => {
  for (const { graph, name } of allGraphs()) {
    const [width, height] = graph.size;
    const nodes = graph.nodes;
    for (const [index, node] of nodes.entries()) {
      assert.ok(contains([0, 0, width, height], node.box), `${name}: ${node.id} fora da área`);
      for (const other of nodes.slice(index + 1)) {
        assert.ok(!intersects(iconBox(node), iconBox(other)) && !intersects(textBox(node), textBox(other)) &&
          !intersects(iconBox(node), textBox(other)) && !intersects(textBox(node), iconBox(other)), `${name}: ${node.id} × ${other.id}`);
      }
    }
    const labels = graph.edges.filter(({ labelBox }) => labelBox);
    for (const [index, edge] of labels.entries()) {
      for (const node of nodes) {
        assert.ok(!intersects(edge.labelBox, iconBox(node)) && !intersects(edge.labelBox, textBox(node)), `${name}: rótulo ${edge.label} sobre ${node.id}`);
      }
      for (const other of labels.slice(index + 1)) assert.ok(!intersects(edge.labelBox, other.labelBox), `${name}: ${edge.label} × ${other.label}`);
    }
    for (const group of graph.groups.filter(({ title }) => title)) {
      const lines = group.titleLines ?? [group.title];
      const title = [group.box[0] + (group.icon ? 32 : 12), group.box[1] + 4, Math.max(...lines.map((line) => textWidth(line, 12.5, 650))), 18 + (lines.length - 1) * 16];
      assert.ok(title[0] + title[2] <= group.box[0] + group.box[2] + 0.5, `${name}: título ${group.title} maior que o limite`);
      for (const node of nodes) assert.ok(!intersects(title, iconBox(node)) && !intersects(title, textBox(node)), `${name}: título ${group.title} sobre ${node.id}`);
      for (const edge of labels) assert.ok(!intersects(title, edge.labelBox), `${name}: título ${group.title} sob ${edge.label}`);
    }
    for (const edge of graph.edges) {
      const ends = new Set([edge.from, edge.to]);
      for (let index = 1; index < edge.points.length; index++) {
        const [a, b] = [edge.points[index - 1], edge.points[index]];
        assert.ok(Math.abs(a[0] - b[0]) < 0.5 || Math.abs(a[1] - b[1]) < 0.5, `${name}: ${edge.from}→${edge.to} não ortogonal`);
        for (const node of nodes.filter(({ id }) => !ends.has(id))) {
          assert.ok(!intersects(segmentBox(a, b), iconBox(node), 0.5) && !intersects(segmentBox(a, b), textBox(node), 0.5),
            `${name}: ${edge.from}→${edge.to} atravessa ${node.id}`);
        }
      }
    }
  }
});

test("etapas numeradas existem no roteiro e a figura apresenta o roteiro visível com destaque por etapa", () => {
  for (const { graph, name } of allGraphs()) {
    const steps = new Set(graph.edges.map(({ step }) => step).filter(Boolean));
    if (!steps.size) continue;
    assert.ok(graph.lesson, name);
    for (const step of steps) assert.ok(step >= 1 && step <= graph.lesson.steps.length, `${name}: etapa ${step}`);
    const html = diagramFigure(graph, "teste");
    assert.equal((html.match(/data-diagram-step="/g) ?? []).length, graph.export ? 0 : steps.size + 1, name);
    assert.match(html, /aria-label="Etapas do cenário visual"/);
    for (const text of graph.lesson.steps) assert.ok(html.includes(text.replaceAll("&", "&amp;")), `${name}: ${text}`);
  }
});

test("anotações dos fluxos usam papéis conhecidos, ícones do catálogo e acompanham o texto editorial", () => {
  for (const service of services) {
    const visual = exampleFlowVisuals[service.slug];
    const { nodes, components, flow } = service.architectureExample;
    assert.ok(visual, service.slug);
    assert.equal(visual.components.length, components.length, service.slug);
    for (const reference of visual.components.filter(Boolean)) assert.ok(visualReference(reference), `${service.slug}: ${reference}`);
    if (nodes) assert.ok(visual.nodes?.length === nodes.length && visual.nodes.every(parseVisual), service.slug);
    else assert.equal(visual.nodes, undefined, service.slug);
    if (visual.steps) assert.ok(visual.steps.length === flow.length && visual.steps.flat().every(visualReference), service.slug);
  }
  assert.deepEqual(Object.keys(exampleFlowVisuals).sort(), services.map(({ slug }) => slug).sort());
  const comparisonFlows = comparisons.flatMap((group) => group.participants.filter(({ flow }) => flow?.length).map((participant) => [`${group.id}/${participant.id}`, participant.flow]));
  assert.deepEqual(Object.keys(comparisonFlowVisuals).sort(), comparisonFlows.map(([key]) => key).sort());
  for (const [key, flow] of comparisonFlows) assert.ok(comparisonFlowVisuals[key].length === flow.length && comparisonFlowVisuals[key].every(parseVisual), key);
  const foundationFlows = fundamentals.filter(({ visual }) => visual?.type === "flow");
  assert.deepEqual(Object.keys(foundationFlowVisuals).sort(), foundationFlows.map(({ id }) => id).sort());
  for (const topic of foundationFlows) assert.ok(foundationFlowVisuals[topic.id].length === topic.visual.nodes.length && foundationFlowVisuals[topic.id].every(parseVisual), topic.id);
  // Serviços e recursos AWS só aparecem como serviço, recurso ou resultado; conceitos usam pictogramas neutros.
  const all = [...Object.values(exampleFlowVisuals).flatMap(({ nodes = [] }) => nodes), ...Object.values(comparisonFlowVisuals).flat(), ...Object.values(foundationFlowVisuals).flat()];
  for (const value of all) {
    const [kind, reference] = parseVisual(value);
    if (/^(services|resources)\//.test(reference)) assert.ok(["service", "resource", "result"].includes(kind), value);
    else assert.ok(!["service", "resource"].includes(kind), value);
  }
});

test("o percurso visual preserva texto, ordem e contratos de leitura das 111 fichas", () => {
  for (const service of services) {
    const { nodes, flow, components } = service.architectureExample;
    const html = architectureFlow(flow, nodes, exampleFlowVisuals[service.slug]);
    const steps = nodes?.length ? nodes : flow;
    const items = [...html.matchAll(/<li[^>]*><span>([^<]*)<\/span>/g)].map(([, text]) => text);
    assert.deepEqual(items.slice(0, steps.length), steps.map((step) => step.replaceAll("&", "&amp;")), service.slug);
    assert.equal((html.match(/class="aws-library-flow-arrow" aria-hidden="true"/g) ?? []).length, steps.length - 1, service.slug);
    if (nodes?.length) {
      assert.match(html, /data-flow-visual="typed"/, service.slug);
      for (const step of flow) assert.ok(html.includes(step), `${service.slug}: ${step}`);
    }
    const list = componentList(components, exampleFlowVisuals[service.slug].components);
    for (const component of components) assert.ok(list.includes(`<span>${component.replaceAll("&", "&amp;")}</span>`), `${service.slug}: ${component}`);
    assert.doesNotMatch(html + list, /<script|javascript:|on\w+=/i);
  }
});

test("ilustrações conceituais preservam os textos das exibições anteriores e cobrem os treze conceitos", () => {
  const preserved = {
    "responsabilidade-compartilhada": ["Cliente", "Segurança na nuvem", "Dados, identidades, permissões e configurações sob seu controle.",
      "AWS", "Segurança da nuvem", "Infraestrutura física, rede e virtualização que sustentam os serviços."],
    "infraestrutura-global": ["Região AWS", "Zona de Disponibilidade A", "Zona de Disponibilidade B", "Data centers", "Rede de borda",
      "Pontos de presença próximos a quem acessa o conteúdo."],
    "elasticidade-e-resiliencia": ["Escala vertical", "Mais capacidade por instância.", "Escala horizontal", "Mais instâncias para dividir a carga."],
  };
  for (const [id, texts] of Object.entries(preserved)) {
    const html = conceptVisual(id);
    for (const text of texts) assert.ok(html.includes(text), `${id}: ${text}`);
  }
  for (const id of Object.keys(conceptVisuals)) {
    const topic = fundamentals.find((item) => item.id === id);
    assert.ok(topic, id);
    const page = fundamentalsPage(certification, id, { query: "", domain: "" });
    assert.match(page, /class="aws-concept"/, id);
    for (const row of topic.visual.rows ?? []) for (const cell of row) assert.ok(page.includes(cell.replaceAll("&", "&amp;")), `${id}: ${cell}`);
  }
  assert.deepEqual(Object.keys(conceptVisuals).sort(), ["aws-caf", "economia-da-nuvem", "elasticidade-e-resiliencia", "estrategias-de-migracao", "identidades-e-permissoes", "infraestrutura-global", "integracao-e-eventos",
    "modelos-de-compra", "modelos-de-nuvem", "multi-az-e-recuperacao", "responsabilidade-compartilhada", "tipos-de-armazenamento", "well-architected"]);
  for (const { rows, columns, parties } of Object.values(conceptVisuals).filter(({ type }) => type === "matrix")) {
    for (const [, cells] of rows) assert.ok(cells.length === columns.length && [...cells].every((cell) => Object.hasOwn(parties, cell)));
  }
});

test("a ficha preserva o conteúdo editorial integral e organiza o índice em Aprender, Aprofundar e Praticar (V5, #99)", async () => {
  const { filterAwsLibraryServices } = await import("../frontend/data/aws-library/index.js");
  for (const service of services) {
    const html = awsLibraryPage({ certification, service });
    const text = (value) => assert.ok(html.includes(String(value).replaceAll("&", "&amp;").replaceAll('"', "&quot;")), `${service.slug}: ${value}`);
    for (const value of [service.name, service.summary, service.whatIs, service.analogy, service.concreteExample, ...service.useCases,
      ...service.commonPitfalls, service.architectureExample.scenario, service.architectureExample.result,
      ...service.architectureExample.components, ...service.architectureExample.flow, ...(service.architectureExample.nodes ?? [])]) text(value);
    // V5: os aliases saem do texto da ficha, mas a busca continua encontrando o serviço por cada um deles.
    assert.doesNotMatch(html, /Palavras-chave e nomes de busca/, service.slug);
    for (const alias of service.aliases)
      assert.ok(filterAwsLibraryServices(certification, { query: alias }).includes(service), `${service.slug}: busca por ${alias}`);
    const index = [...html.matchAll(/data-aws-library-section="aws-library-([\w-]+)"/g)].map(([, id]) => id);
    const levels = [...html.matchAll(/class="aws-library-index-level"[^>]*>([^<]+)</g)].map(([, label]) => label);
    assert.deepEqual(levels, ["Aprender", "Aprofundar", "Praticar"], service.slug);
    const hasDemos = ["ec2", "auto-scaling", "cloudwatch", "route-53", "vpc"].includes(service.slug);
    const learn = ["what-is", "use-cases", "example", "architecture", ...(hasDemos ? ["interactive"] : []), "analogy"];
    const order = [...learn, "pitfalls", "related", "sources", "practice"];
    // O índice completo (telas largas) e o índice recolhido (celular) seguem a mesma ordem da página.
    assert.deepEqual(index, [...order, ...order], service.slug);
    const sections = [...html.matchAll(/<h2 id="aws-library-([\w-]+)"/g)].map(([, id]) => id);
    assert.deepEqual(sections.filter((id) => [...learn, "further", "practice"].includes(id)), [...learn, "further", "practice"], `${service.slug}: ordem das seções`);
    // Depois da Analogia, os blocos opcionais são recolhidos, no mesmo nível e com as âncoras antigas no resumo.
    const deepen = html.slice(html.indexOf('<h2 id="aws-library-further"'), html.indexOf('<h2 id="aws-library-practice"'));
    assert.deepEqual([...deepen.matchAll(/<summary id="aws-library-([\w-]+)"/g)].map(([, id]) => id), ["pitfalls", "related", "sources"], service.slug);
    assert.doesNotMatch(deepen, /<details[^>]* open/, service.slug);
    assert.doesNotMatch(deepen, /<details(?:(?!<\/details>).)*<details/s, `${service.slug}: sem bloco recolhido dentro de outro`);
    // Conclusão e navegação ficam fora de qualquer bloco recolhido.
    const tail = html.slice(html.indexOf('class="aws-service-continue"'));
    assert.match(tail, /data-study-content="s:/);
    assert.doesNotMatch(tail.slice(0, tail.indexOf("Voltar à categoria")), /<details/, service.slug);
  }
});

test("Textract: a aplicação chama AnalyzeExpense com a referência do objeto e recebe os campos", () => {
  const { nodes, edges } = serviceDiagrams.textract;
  const edge = (from, to) => edges.find((item) => item.from === from && item.to === to);
  assert.deepEqual(nodes.map(({ id }) => id).sort(), ["app", "extract", "receipt", "review"]);
  assert.match(edge("app", "extract").label, /^AnalyzeExpense/);
  assert.ok(edge("app", "receipt") && edge("receipt", "extract") && edge("extract", "app") && edge("app", "review"));
  // O resultado volta ao chamador; nem o objeto aciona a análise nem o Textract entrega à equipe diretamente.
  assert.equal(edges.filter(({ from }) => from === "receipt").length, 1);
  assert.equal(edge("receipt", "extract").kind, undefined);
  assert.equal(edge("extract", "review"), undefined);
  assert.deepEqual(edges.filter(({ to }) => to === "review").map(({ from }) => from), ["app"]);
});

test("camadas de leitura mantêm todo o texto e deixam visível a camada essencial", () => {
  const lambda = services.find(({ slug }) => slug === "lambda");
  const html = awsLibraryPage({ certification, service: lambda });
  // V5: as pegadinhas já ficam num bloco recolhido; a camada de aprofundamento vem por último, rotulada, sem um
  // segundo bloco recolhível dentro dele.
  const pitfalls = html.slice(html.indexOf('<summary id="aws-library-pitfalls"'), html.indexOf('<summary id="aws-library-related"'));
  const [visibleFirst, labeled] = pitfalls.split('<p class="aws-library-layer-label">Aprofundar: limites de duração por modalidade</p>');
  assert.ok(labeled, "camada de aprofundamento rotulada");
  assert.ok(labeled.includes(lambda.commonPitfalls[0]));
  for (const item of lambda.commonPitfalls.slice(1)) assert.ok(visibleFirst.includes(item), item);
  assert.match(visibleFirst, /avalie Fargate ou EC2/);
  assert.doesNotMatch(pitfalls, /aws-library-deepen/);
  const purchase = fundamentalsPage(certification, "modelos-de-compra", { query: "", domain: "" });
  const topic = fundamentals.find(({ id }) => id === "modelos-de-compra");
  const [essential, advanced] = purchase.split('<details class="aws-library-deepen">');
  // LIB-01: a distinção entre os Savings Plans fica na camada essencial; as regras das RI seguem em Aprofundar.
  assert.ok(essential.includes(topic.explanation[0]) && essential.includes(topic.explanation[2]) && advanced.includes(topic.explanation[1]));
  // EC2: o exemplo da ficha repete o cenário do diagrama e fica como versão em texto, depois do diagrama e das etapas.
  const ec2 = services.find(({ slug }) => slug === "ec2");
  const page = awsLibraryPage({ certification, service: ec2 });
  const [diagramPart, example] = page.split('<details class="aws-library-deepen">');
  // O diagrama entra no espaço reservado pela ficha (carregado sob demanda), antes da versão em texto.
  assert.match(diagramPart, /data-aws-diagram-service="ec2"/);
  assert.match(example, /^<summary>Aprofundar: exemplo da ficha em texto, com o mesmo cenário do diagrama<\/summary>/);
  const { scenario, components, flow, result } = ec2.architectureExample;
  for (const text of [scenario, ...components, ...flow, result]) assert.ok(example.includes(text.replaceAll("&", "&amp;")), text);
  for (const service of services.filter(({ slug }) => !["lambda", "ec2"].includes(slug))) {
    assert.doesNotMatch(awsLibraryPage({ certification, service }), /aws-library-deepen/, service.slug);
  }
});

test("7 Rs: diagrama, cenários, Comparador e Flashcards cobrem as sete estratégias sem revelar respostas no HTML", async () => {
  const { conceptVisuals } = await import("../frontend/data/aws-library/visual/concepts.js");
  const { decisionScenarios } = await import("../frontend/data/aws-library/visual/decisions.js");
  const { default: conceptCards } = await import("../frontend/data/aws-flashcards/concepts.js");
  const { default: depthCards } = await import("../frontend/data/aws-flashcards/depth.js");
  const ids = ["retire", "retain", "rehost", "relocate", "repurchase", "replatform", "refactor"];
  const visual = conceptVisuals["estrategias-de-migracao"];
  assert.deepEqual(visual.groups.map(({ id, strategies }) => [id, strategies.map((item) => item.id)]),
    [["manter", ["retire", "retain"]], ["mover", ["rehost", "relocate"]], ["transformar", ["repurchase", "replatform", "refactor"]]]);
  for (const item of visual.groups.flatMap(({ strategies }) => strategies))
    for (const field of ["purpose", "example", "changes", "preserves"]) assert.ok(item[field].length > 20, `${item.id}.${field}`);
  // Cenários: uma resposta por R, três opções distintas e explicação para cada alternativa errada.
  const practice = decisionScenarios["estrategias-de-migracao"];
  assert.deepEqual(practice.items.map(({ answer }) => answer).sort(), [...ids].sort());
  for (const { id, options, answer, others, explanation } of practice.items) {
    assert.equal(new Set(options).size, 3, id);
    assert.ok(options.includes(answer), id);
    assert.deepEqual(Object.keys(others).sort(), options.filter((option) => option !== answer).sort(), id);
    assert.ok(explanation.length > 40, id);
  }
  assert.ok(new Set(practice.items.map(({ options, answer }) => options.indexOf(answer))).size > 1, "a resposta não fica sempre na mesma posição");
  const page = fundamentalsPage(certification, "estrategias-de-migracao", { query: "", domain: "" });
  assert.equal((page.match(/data-aws-decision-check=/g) ?? []).length, 7);
  for (const { explanation, others } of practice.items) for (const text of [explanation, ...Object.values(others)])
    assert.ok(!page.includes(text), `explicação no HTML inicial: ${text}`);
  assert.doesNotMatch(page, /A resposta é/);
  // Comparador 7/7 com a seleção inicial de antes.
  const group = comparisons.find(({ id }) => id === "estrategias-de-migracao");
  assert.deepEqual(group.participants.map(({ id }) => id), ids);
  assert.deepEqual(group.initial, ["rehost", "replatform", "refactor"]);
  for (const participant of group.participants) assert.equal(participant.values.length, group.dimensions.length, participant.id);
  // Flashcards: os IDs antigos continuam, e cada R tem um cartão cuja resposta o nomeia.
  const cards = [...conceptCards, ...depthCards];
  for (const id of ["concept-migration-retain", "recall-migracao-remover-legado", "concept-compare-migration-change-depth"])
    assert.ok(cards.some(([cardId]) => cardId === id), id);
  const migration = cards.filter(([, , , , , , refs]) => refs.includes("f:estrategias-de-migracao"));
  for (const label of ["Retire", "Retain", "Rehost", "Relocate", "Repurchase", "Replatform", "Refactor"])
    assert.ok(migration.some(([, , , , answer]) => answer.startsWith(label)), label);
});

test("#108: cinco métodos do S3 com responsabilidades, camadas e nível na prova coerentes com as fontes oficiais", async () => {
  const { encryptionMethods, encryptionLayers, encryptionResponsibilities } = await import("../frontend/data/aws-library/visual/encryption-methods.js");
  const { visualReference, parseVisual } = await import("../frontend/aws-visual-flows.js");
  assert.deepEqual(encryptionMethods.map(({ id }) => id), ["client-side", "sse-s3", "sse-kms", "sse-c", "dsse-kms"]);
  for (const method of encryptionMethods) {
    for (const field of ["label", "name", "where", "encrypts", "key", "layersText", "audit", "effort", "useCase"])
      assert.ok(method[field].trim().length > 2, `${method.id}.${field}`);
    assert.equal(method.nodes.length, method.visual.length, method.id);
    for (const value of method.visual) assert.ok(parseVisual(value) && visualReference(value.split(":")[1]), `${method.id}: ${value}`);
    assert.equal(method.steps.length, 3, method.id);
    // A coluna das etapas é a mais estreita a 320 px com texto a 200% (cerca de 11 caracteres por linha). No CI, com
    // as fontes do Linux, "independente" se partiu nessa coluna, embora coubesse no macOS. Por isso, etapas e nós usam
    // só palavras com menos de 11 caracteres.
    for (const text of [...method.steps, ...method.nodes])
      assert.deepEqual(text.split(/[\s-]+/).filter((word) => word.length >= 11), [], `${method.id}: ${text}`);
  }
  const byId = Object.fromEntries(encryptionMethods.map((method) => [method.id, method]));
  // Duas camadas reais só no DSSE-KMS; no SSE-KMS a chave KMS protege a chave de dados (envelope), sem segunda camada.
  assert.deepEqual(encryptionMethods.filter(({ layers }) => layers === 2).map(({ id }) => id), ["dsse-kms"]);
  assert.match(byId["sse-kms"].layersText, /criptografia por envelope.*não é uma segunda camada/);
  assert.match(byId["sse-kms"].key, /aws\/s3.*gerenciada pelo cliente/);
  assert.match(byId["dsse-kms"].key, /gerada pelo AWS KMS.*AES-256 separada, gerenciada pelo S3/);
  // SSE-S3 padrão desde 2023; SSE-C com HTTPS, chave não retida e a mudança de abril de 2026 com a exceção regional.
  assert.match(byId["sse-s3"].note, /5 de janeiro de 2023.*sem custo adicional/);
  assert.match(byId["sse-c"].key, /não a armazena/);
  assert.match(byId["sse-c"].steps[0], /recusa SSE-C por HTTP/);
  // Corretivo da Codex OP 5 (7627318008): as 37 Regiões e a exceção Bahrein/EAU conciliadas na nota do SSE-C.
  assert.match(byId["sse-c"].note, /abril de 2026.*37 Regiões.*Bahrein.*EAU.*sem nenhum objeto SSE-C.*Onde estiver desabilitado.*habilitá-lo explicitamente/);
  // Lado do cliente: a camada da aplicação é cifrada e decifrada só pela aplicação; o S3 mantém e remove só a sua camada.
  assert.match(byId["client-side"].layersText, /decifrada só pela aplicação.*acrescenta a própria criptografia do lado do servidor.*remove só essa camada do servidor/);
  assert.doesNotMatch(byId["client-side"].layersText + byId["client-side"].steps.join(" "), /não participa da criptografia|como recebeu/);
  // Essenciais e aprofundamento.
  assert.deepEqual(encryptionMethods.filter(({ level }) => level === "deepen").map(({ id }) => id), ["sse-c", "dsse-kms"]);
  // TLS e repouso como controles complementares; endpoints de website sem HTTPS; administradores de chave sem promessa absoluta.
  assert.match(encryptionLayers.transit.text, /não é o mesmo que enviá-lo sem TLS/);
  assert.match(encryptionLayers.notes.join(" "), /aws:SecureTransport.*website estático do S3 não aceitam HTTPS/);
  const responsibilities = encryptionResponsibilities.join(" ");
  assert.match(responsibilities, /podem conceder permissões a si mesmos/);
  assert.doesNotMatch(responsibilities, /O S3 decifra o objeto para quem tem permissão/);
  assert.match(responsibilities, /remove a sua criptografia do lado do servidor.*camada da aplicação só é decifrada por quem tem a chave do cliente/);
  // Cenários 3 e 6: o feedback não contradiz o painel sobre quem decifra nem generaliza a regra regional do SSE-C.
  const { decisionScenarios: scenarios } = await import("../frontend/data/aws-library/visual/decisions.js");
  const byScenario = Object.fromEntries(scenarios.criptografia.items.map((item) => [item.id, item]));
  assert.match(byScenario["ilegivel-para-a-aws"].explanation, /só ela decifra essa camada.*pode acrescentar a própria criptografia em repouso/);
  assert.match(byScenario["chave-fora-da-aws"].explanation, /Nas Regiões em que novos buckets de uso geral vêm com o SSE-C desabilitado.*Bahrein e EAU como exceções/);
  assert.equal(byScenario["chave-fora-da-aws"].answer, "sse-c");
  assert.equal(byScenario["ilegivel-para-a-aws"].answer, "client-side");
  assert.match(responsibilities, /objetos novos.*CopyObject ou S3 Batch Operations/);
  assert.match(responsibilities, /SSE-S3, SSE-C e DSSE-KMS são opções do S3/);
});

test("#108 corretivo residual: o cenário DSSE-KMS exige as duas camadas aplicadas pelo próprio S3", async () => {
  const { decisionScenarios } = await import("../frontend/data/aws-library/visual/decisions.js");
  const { encryptionMethods } = await import("../frontend/data/aws-library/visual/encryption-methods.js");
  const items = decisionScenarios.criptografia.items;
  const index = items.findIndex(({ id }) => id === "norma-de-camadas");
  const scenario = items[index];
  // Posição, ID, opções e resposta preservados.
  assert.equal(index, 4);
  assert.deepEqual(scenario.options, ["sse-kms", "client-side", "dsse-kms"]);
  assert.equal(scenario.answer, "dsse-kms");
  // Parecer da Codex OP 5: a leitura "criptografia do lado do cliente + SSE-S3 do bucket" não pode satisfazer o requisito.
  assert.match(scenario.situation, /o próprio S3 aplique duas camadas/);
  assert.match(scenario.situation, /A aplicação envia os dados sem cifrá-los/);
  const byId = Object.fromEntries(encryptionMethods.map((method) => [method.id, method]));
  // Leitura alternativa: o cliente cifra (1 camada na aplicação) e o bucket soma SSE-S3 (1 camada no S3).
  const appliedByS3 = (ids) => ids.reduce((sum, id) => sum + (/^Amazon S3/.test(byId[id].encrypts) ? byId[id].layers : 0), 0);
  const appEncrypts = (ids) => ids.some((id) => !/^Amazon S3/.test(byId[id].encrypts));
  assert.equal(appliedByS3(["client-side", "sse-s3"]), 1);
  assert.equal(appEncrypts(["client-side", "sse-s3"]), true);
  assert.equal(appliedByS3(["dsse-kms"]), 2);
  assert.equal(appEncrypts(["dsse-kms"]), false);
  assert.match(scenario.others["client-side"], /aplicação envie os dados sem cifrá-los.*somada à SSE-S3.*só uma das duas camadas seria aplicada pelo S3/);
  assert.match(scenario.explanation, /o próprio S3 cifra os dados duas vezes.*A aplicação não cifra nada/);
  assert.match(byId["dsse-kms"].useCase, /o próprio S3 aplique duas camadas/);
  // Os corretivos dos cenários 3 e 6 continuam intactos.
  assert.match(items[2].explanation, /O S3 recebe o objeto já cifrado e pode acrescentar a própria criptografia em repouso, mas nunca vê o conteúdo legível/);
  assert.match(items[5].explanation, /habilitá-lo explicitamente antes de usar; a FAQ da AWS registra Bahrein e EAU como exceções/);
});

test("#108 corretivo residual: o percurso do objeto termina no S3 e o KMS fica fora dele, só como serviço de chaves", async () => {
  const { encryptionMethods } = await import("../frontend/data/aws-library/visual/encryption-methods.js");
  const { encryptionExplorer } = await import("../frontend/aws-encryption-explorer.js");
  const html = encryptionExplorer();
  for (const method of encryptionMethods) {
    // Percurso: nenhum nó nem ícone do KMS; o último nó é o S3, com o ícone do S3.
    assert.equal(method.nodes.length, method.visual.length, method.id);
    assert.ok(method.nodes.every((node) => !/KMS/.test(node)), `${method.id}: nó do KMS no percurso`);
    assert.ok(method.visual.every((ref) => !/kms/.test(ref)), `${method.id}: ícone do KMS no percurso`);
    assert.match(method.nodes.at(-1), /^Amazon S3/, method.id);
    assert.equal(method.visual.at(-1), "service:services/s3", method.id);
    // Quem cifra no percurso é coerente com o campo "Quem cifra".
    assert.equal(/cifra/.test(method.nodes.at(-1)), /^Amazon S3/.test(method.encrypts), method.id);
    const panel = html.match(new RegExp(`<section class="aws-crypto-panel" data-method="${method.id}"[\\s\\S]*?</section>`))[0];
    const path = panel.match(/<ol class="aws-library-flow[^"]*"[\s\S]*?<\/ol>/)[0];
    assert.doesNotMatch(path, /KMS|kms/, `${method.id}: KMS dentro do percurso renderizado`);
    const kms = /KMS/.test(method.label);
    assert.equal(Boolean(method.keyService), kms, method.id);
    if (!kms) continue;
    assert.equal(method.keyService.visual, "services/kms");
    assert.match(method.keyService.text, /O objeto não passa pelo KMS/);
    // O quadro do KMS vem depois do percurso, fora da lista de nós.
    const aside = panel.indexOf('<aside class="aws-crypto-key"');
    assert.ok(aside > panel.indexOf(path) + path.length, `${method.id}: quadro do KMS fora do percurso`);
    assert.match(panel.slice(aside), /fora do percurso do objeto/);
  }
  assert.match(encryptionMethods.find(({ id }) => id === "dsse-kms").nodes.at(-1), /duas vezes/);
  assert.match(encryptionMethods.find(({ id }) => id === "dsse-kms").keyService.text, /1ª camada.*2ª camada usa uma chave separada, gerenciada pelo S3/);
});

test("#108: f:criptografia ganha a exploração e os cenários sem revelar respostas; o conteúdo anterior e os 7 Rs ficam intactos", async () => {
  const { decisionScenarios } = await import("../frontend/data/aws-library/visual/decisions.js");
  const { getFundamental } = await import("../frontend/data/aws-library/clf-c02/fundamentals/index.js");
  const { checkDecision } = await import("../frontend/pages/aws-fundamentals.js");
  const practice = decisionScenarios.criptografia;
  assert.equal(practice.items.length, 6);
  for (const { id, options, answer, others, explanation } of practice.items) {
    assert.equal(new Set(options).size, 3, id);
    assert.ok(options.includes(answer), id);
    assert.deepEqual(Object.keys(others).sort(), options.filter((option) => option !== answer).sort(), id);
    for (const option of options) assert.ok(practice.labels[option], `${id}: ${option}`);
    assert.ok(explanation.length > 40, id);
  }
  // Cada método do S3 e o TLS são resposta de algum cenário; SSE-C e DSSE-KMS ficam marcados como aprofundamento.
  assert.deepEqual(practice.items.map(({ answer }) => answer).sort(), ["client-side", "dsse-kms", "sse-c", "sse-kms", "sse-s3", "tls"]);
  assert.deepEqual(practice.items.filter(({ deepen }) => deepen).map(({ answer }) => answer).sort(), ["dsse-kms", "sse-c"]);
  assert.ok(new Set(practice.items.map(({ options, answer }) => options.indexOf(answer))).size > 1);
  const page = fundamentalsPage(certification, "criptografia", { query: "", domain: "" });
  assert.equal((page.match(/data-aws-decision-check=/g) ?? []).length, 6);
  for (const { explanation, others } of practice.items) for (const text of [explanation, ...Object.values(others)])
    assert.ok(!page.includes(text), `explicação no HTML inicial: ${text}`);
  assert.doesNotMatch(page, /A resposta é/);
  assert.equal((page.match(/name="aws-crypto-method"/g) ?? []).length, 5);
  assert.equal((page.match(/name="aws-crypto-method" value="sse-s3" checked/g) ?? []).length, 1);
  assert.match(page, /Cenário 5 de 6 · Aprofundamento/);
  // Ordem das seções: exemplo, exploração, prática.
  const order = ["aws-library-foundation-visual", "aws-library-foundation-explore", "aws-library-foundation-practice"].map((id) => page.indexOf(`id="${id}"`));
  assert.ok(order.every((index, position) => index > 0 && (!position || index > order[position - 1])), String(order));
  // Conteúdo preservado: tabela de chaves KMS, rotação, responsabilidades e referências anteriores; ID e rota canônicos.
  const topic = getFundamental("criptografia");
  assert.equal(topic.visual.caption, "Quem controla as chaves usadas pelo KMS");
  assert.equal(topic.visual.rows.length, 3);
  assert.ok(topic.pitfalls.some((item) => item.startsWith("A rotação passa a usar novo material")));
  assert.equal(topic.studyVersion, undefined, "sem nova versão: leituras concluídas continuam válidas");
  for (const url of ["https://docs.aws.amazon.com/kms/latest/developerguide/concepts.html", "https://docs.aws.amazon.com/AmazonS3/latest/userguide/UsingEncryption.html",
    "https://docs.aws.amazon.com/AmazonS3/latest/userguide/serv-side-encryption.html", "https://docs.aws.amazon.com/AmazonS3/latest/userguide/UsingDSSEncryption.html",
    "https://docs.aws.amazon.com/AmazonS3/latest/userguide/default-s3-c-encryption-setting-faq.html", "https://docs.aws.amazon.com/AmazonS3/latest/userguide/security-best-practices.html"])
    assert.ok(topic.references.some((reference) => reference.url === url), url);
  assert.equal(topic.reviewedAt, "2026-12-11");
  // A exploração é exclusiva deste fundamento; os 7 Rs mantêm o texto de "escolha antes de verificar".
  assert.doesNotMatch(fundamentalsPage(certification, "estrategias-de-migracao", { query: "", domain: "" }), /aws-crypto/);
  assert.equal(decisionScenarios["estrategias-de-migracao"].empty, undefined);
  const feedback = { dataset: {}, innerHTML: "" };
  const container = { querySelector: (selector) => (selector === ".aws-decision-feedback" ? feedback : null) };
  checkDecision({ dataset: { awsDecisionCheck: "estrategias-de-migracao/ferramenta-sem-uso" }, closest: () => container });
  assert.equal(feedback.innerHTML, "<p>Escolha uma estratégia antes de verificar.</p>");
  checkDecision({ dataset: { awsDecisionCheck: "criptografia/trafego-sem-tls" }, closest: () => container });
  assert.equal(feedback.innerHTML, "<p>Escolha uma opção antes de verificar.</p>");
});

test("#108: a busca dos fundamentos encontra a criptografia pelos métodos do S3", async () => {
  const { filterFundamentals } = await import("../frontend/data/aws-library/clf-c02/fundamentals/index.js");
  for (const query of ["SSE-C", "DSSE-KMS", "SSE-KMS", "envelope encryption", "SecureTransport", "client-side"])
    assert.ok(filterFundamentals({ query }).some(({ id }) => id === "criptografia"), query);
});

test("#93 corretivo: Rehost, Relocate e Replatform distinguem o caso ilustrado sem generalizar a plataforma inteira", async () => {
  const { conceptVisuals } = await import("../frontend/data/aws-library/visual/concepts.js");
  const { decisionScenarios } = await import("../frontend/data/aws-library/visual/decisions.js");
  const visual = conceptVisuals["estrategias-de-migracao"];
  const pairs = Object.fromEntries(visual.pairs);
  // Parecer da Codex OP 3: o par não pode dizer que Relocate sempre move a plataforma de virtualização inteira.
  assert.doesNotMatch(pairs["Rehost × Relocate"], /plataforma de virtualização inteira/);
  assert.match(pairs["Rehost × Relocate"], /No caso ilustrado.*Rehost preserva a aplicação.*Relocate transfere a carga.*preserva também a forma de operar/);
  assert.match(pairs["Rehost × Relocate"], /instância Amazon RDS a outra VPC ou conta/);
  assert.doesNotMatch(pairs["Rehost × Replatform"], /não altera a plataforma/);
  assert.match(pairs["Rehost × Replatform"], /Rehost preserva a aplicação.*Replatform adapta uma parte da plataforma/);
  const relocate = visual.groups.flatMap(({ strategies }) => strategies).find(({ id }) => id === "relocate");
  assert.match(relocate.purpose, /sem comprar hardware, reescrever aplicações nem mudar a forma de operar.*Amazon RDS/);
  // A alternativa EC2 fica contextualizada no exercício; resposta e IDs do cenário continuam os mesmos.
  const scenario = decisionScenarios["estrategias-de-migracao"].items.find(({ id }) => id === "plataforma-de-virtualizacao");
  assert.equal(scenario.answer, "relocate");
  assert.deepEqual(scenario.options, ["rehost", "replatform", "relocate"]);
  assert.match(scenario.others.rehost, /^Neste cenário, Rehost levaria as máquinas para instâncias Amazon EC2/);
  // Flashcard de Relocate: mesmo ID e versão; a explicação deixa de generalizar Rehost e cita o caso RDS.
  const { default: conceptCards } = await import("../frontend/data/aws-flashcards/concepts.js");
  const card = conceptCards.find(([id]) => id === "concept-migration-relocate");
  assert.ok(card, "cartão de Relocate preservado");
  const explanation = card.find((field) => typeof field === "string" && field.startsWith("Neste caso, Relocate"));
  assert.ok(explanation, "explicação contextualizada");
  assert.doesNotMatch(card.join(" "), /converte cada servidor/);
  assert.match(explanation, /Rehost preservaria a aplicação.*instância Amazon RDS a outra VPC ou conta/);
});

test("#93 corretivo residual: Fundamento e Comparador enunciam o mesmo critério de Relocate", async () => {
  const { conceptVisuals } = await import("../frontend/data/aws-library/visual/concepts.js");
  const fundamental = conceptVisuals["estrategias-de-migracao"].groups.flatMap(({ strategies }) => strategies)
    .find(({ id }) => id === "relocate");
  const group = comparisons.find(({ id }) => id === "estrategias-de-migracao");
  const relocate = group.participants.find(({ id }) => id === "relocate");
  // IDs, referência, palavras-chave, cenário e percurso do Comparador continuam os mesmos.
  assert.deepEqual(relocate.ref, ["fundamental", "estrategias-de-migracao"]);
  assert.equal(relocate.values.length, group.dimensions.length);
  assert.ok(relocate.keywords.includes("relocate"));
  assert.deepEqual(relocate.flow, ["Máquinas virtuais locais", "Transferir para a mesma plataforma", "Mesmas máquinas na AWS"]);
  // Parecer da Codex OP 5: o Comparador não pode reduzir Relocate à mesma plataforma de virtualização.
  const column = Object.fromEntries(group.dimensions.map((label, i) => [label, relocate.values[i]]));
  const text = [...relocate.values, relocate.when, relocate.limits].join(" ");
  for (const source of [fundamental.purpose + " " + fundamental.preserves, text]) {
    assert.match(source, /forma de operar/, "critério geral: preservar a forma de operar");
    assert.match(source, /instância Amazon RDS a outra VPC ou conta/, "o caso RDS aparece nos dois recursos");
  }
  assert.match(column["O que se preserva"], /^A carga como está e a forma de operar\. No caso ilustrado,/);
  assert.match(column["O que muda"], /ambiente equivalente na AWS\. No caso ilustrado,/);
  assert.match(column["Caminho na AWS"], /No caso ilustrado, a versão da mesma plataforma.*Amazon RDS/);
  // Toda menção à plataforma de virtualização no Comparador vem contextualizada como o caso ilustrado.
  for (const value of [...relocate.values, relocate.when, relocate.limits])
    if (/plataforma de virtualização/.test(value)) assert.match(value, /No caso ilustrado/, value);
  assert.match(relocate.limits, /^Quando o destino não oferece um ambiente equivalente.*No caso ilustrado, sem a mesma plataforma/);
  assert.doesNotMatch(relocate.limits, /^Sem a mesma plataforma/);
});

// #96: Well-Architected visual e interativo. Os testes abaixo foram acrescentados ao fim do arquivo.
const waPillarIds = ["excelencia-operacional", "seguranca", "confiabilidade", "eficiencia-de-desempenho", "otimizacao-de-custos", "sustentabilidade"];

test("#96: o diagrama dos seis pilares traz pergunta, propósito e exemplos, e a pergunta é a da tabela do fundamento", () => {
  const visual = conceptVisuals["well-architected"];
  const topic = fundamentals.find(({ id }) => id === "well-architected");
  assert.equal(visual.type, "pillars");
  assert.deepEqual(visual.pillars.map(({ id }) => id), waPillarIds);
  // A pergunta de cada cartão é a mesma da tabela, na mesma ordem: se uma mudar, o teste acusa a divergência.
  assert.deepEqual(visual.pillars.map(({ question }) => question), topic.visual.rows.map(([, question]) => question));
  for (const item of visual.pillars) {
    assert.ok(item.purpose.length > 40 && item.examples.length >= 2, item.id);
    for (const text of item.examples) assert.ok(text.endsWith("."), `${item.id}: ${text}`);
  }
  const html = conceptVisual("well-architected");
  assert.equal((html.match(/class="aws-wa-tile"/g) ?? []).length, 6);
  assert.equal((html.match(/class="aws-wa-card"/g) ?? []).length, 6);
  for (const id of waPillarIds) {
    // Cada bloco leva ao cartão do mesmo pilar pelo mesmo mecanismo do CAF e dos 7 Rs.
    assert.match(html, new RegExp(`href="#aws-concept-well-architected-${id}" data-aws-library-section="aws-concept-well-architected-${id}"`), id);
    assert.match(html, new RegExp(`<h4 id="aws-concept-well-architected-${id}">`), id);
  }
  for (const item of visual.pillars) for (const text of [item.name, item.english, item.question, item.purpose, ...item.examples])
    assert.ok(html.includes(text.replaceAll("&", "&amp;")), `${item.id}: ${text}`);
  assert.match(html, /<span class="aws-wa-english" lang="en">Performance efficiency<\/span>/);
  assert.match(html, /também diz eficiência de performance/);
  // Só texto e pictogramas decorativos: nenhum ícone de serviço faz um pilar parecer um serviço.
  assert.doesNotMatch(html, /services\//);
});

test("#96: os três pares de pilares confundidos são os do desafio de arquitetura e dizem que o objetivo declarado decide", async () => {
  const { wellArchitectedNearPillars } = await import("../frontend/data/aws-challenges/modules/well-architected.js");
  const { pairs } = conceptVisuals["well-architected"];
  assert.deepEqual(pairs.map(([title]) => title), ["Excelência operacional × Confiabilidade", "Confiabilidade × Eficiência de desempenho", "Otimização de custos × Sustentabilidade"]);
  // Cada par do diagrama existe no desafio: algum pilar aceito de uma recomendação tem o outro como pilar próximo.
  const { wellArchitected } = await import("../frontend/data/aws-challenges/modules/well-architected.js");
  const challengeId = { "excelencia-operacional": "excelencia-operacional", confiabilidade: "confiabilidade", "eficiencia-de-desempenho": "eficiencia-performance",
    "otimizacao-de-custos": "otimizacao-custos", sustentabilidade: "sustentabilidade" };
  const contrasts = new Set(wellArchitected.slots.flatMap(({ id, assessments }) => Object.entries(assessments)
    .filter(([, { fails }]) => fails.length === 0).map(([accepted]) => `${accepted}|${wellArchitectedNearPillars[id]}`)));
  for (const [a, b] of [["excelencia-operacional", "confiabilidade"], ["confiabilidade", "eficiencia-de-desempenho"], ["otimizacao-de-custos", "sustentabilidade"]])
    assert.ok(contrasts.has(`${challengeId[a]}|${challengeId[b]}`) || contrasts.has(`${challengeId[b]}|${challengeId[a]}`), `${a} × ${b}`);
  for (const [, text] of pairs) assert.ok(text.length > 80);
  assert.match(pairs[2][1], /objetivo declarado na pergunta decide/);
  const html = conceptVisual("well-architected");
  assert.match(html, /<h4 id="aws-concept-well-architected-pares">Pilares que se confundem<\/h4>/);
  for (const [title] of pairs) assert.ok(html.includes(title), title);
});

test("#96: seis cenários, um por pilar, sem revelar respostas no HTML inicial e com rótulos que combinam com lang=en", async () => {
  const { decisionScenarios } = await import("../frontend/data/aws-library/visual/decisions.js");
  const practice = decisionScenarios["well-architected"];
  assert.deepEqual(Object.keys(practice.labels).sort(), ["cost", "operational", "performance", "reliability", "security", "sustainability"]);
  // Os rótulos são os nomes em inglês dos pilares, porque a página marca todo rótulo com lang="en".
  const english = conceptVisuals["well-architected"].pillars.map(({ english: name }) => name).sort();
  assert.deepEqual(Object.values(practice.labels).sort(), english);
  assert.deepEqual(practice.items.map(({ answer }) => answer).sort(), Object.keys(practice.labels).sort());
  for (const { id, options, answer, others, explanation, situation } of practice.items) {
    assert.equal(new Set(options).size, 3, id);
    assert.ok(options.includes(answer), id);
    assert.deepEqual(Object.keys(others).sort(), options.filter((option) => option !== answer).sort(), id);
    assert.ok(explanation.length > 40 && situation.length > 80, id);
  }
  assert.ok(new Set(practice.items.map(({ options, answer }) => options.indexOf(answer))).size > 1, "a resposta não fica sempre na mesma posição");
  const page = fundamentalsPage(certification, "well-architected", { query: "", domain: "" });
  const v1 = page.match(/<section [^>]*aria-labelledby="aws-library-foundation-practice"[^>]*>[\s\S]*?<\/section>/)[0];
  assert.equal((v1.match(/data-aws-decision-check=/g) ?? []).length, 6);
  assert.equal((v1.match(/role="status"/g) ?? []).length, 6);
  assert.equal((v1.match(/<input type="radio"/g) ?? []).length, 18);
  for (const { explanation, others } of practice.items) for (const text of [explanation, ...Object.values(others)])
    assert.ok(!page.includes(text), `explicação no HTML inicial: ${text}`);
  assert.doesNotMatch(page, /A resposta é/);
  assert.match(page, /foundation-practice/);
});

test("#96: verificar sem escolher pede uma escolha e, depois de escolher, mostra o retorno de cada alternativa", async () => {
  const { decisionScenarios } = await import("../frontend/data/aws-library/visual/decisions.js");
  const { checkDecision } = await import("../frontend/pages/aws-fundamentals.js");
  const item = decisionScenarios["well-architected"].items[0];
  const feedback = { dataset: {}, innerHTML: "" };
  let checked;
  const container = { querySelector: (selector) => selector === ".aws-decision-feedback" ? feedback : selector === "input[type=radio]:checked" && checked ? { value: checked } : null };
  const button = { dataset: { awsDecisionCheck: `well-architected/${item.id}` }, closest: () => container };
  checkDecision(button);
  assert.equal(feedback.innerHTML, "<p>Escolha um pilar antes de verificar.</p>");
  assert.equal(feedback.dataset.result, "empty");
  checked = item.options.find((option) => option !== item.answer);
  checkDecision(button);
  assert.equal(feedback.dataset.result, "incorrect");
  assert.match(feedback.innerHTML, /Ainda não\./);
  assert.match(feedback.innerHTML, /Sua escolha, /);
  for (const text of Object.values(item.others)) assert.ok(feedback.innerHTML.includes(text));
  checked = item.answer;
  checkDecision(button);
  assert.equal(feedback.dataset.result, "correct");
  assert.match(feedback.innerHTML, /Correto\./);
});

test("#96: o atalho do desafio usa challengeForReference e o fundamento mantém tabela, referências oficiais e a página dos 7 Rs", async () => {
  const { challengeForReference, challengePath } = await import("../frontend/aws-challenges-navigation.js");
  const entry = challengeForReference("f:well-architected");
  assert.equal(entry?.id, "clf-pilares-well-architected");
  const page = awsLibraryPage({ certification, foundation: "well-architected", study: { fundamentalsPage }, showChallengeLinks: true });
  assert.ok(page.includes(challengePath(entry.id)), "link do desafio vindo do catálogo");
  assert.equal((page.match(/data-aws-challenge-suggestion/g) ?? []).length, 1);
  assert.doesNotMatch(awsLibraryPage({ certification, foundation: "estrategias-de-migracao", study: { fundamentalsPage }, showChallengeLinks: true }), /clf-pilares-well-architected/);
  const topic = fundamentals.find(({ id }) => id === "well-architected");
  assert.equal(topic.visual.type, "table");
  assert.equal(topic.visual.rows.length, 6);
  assert.deepEqual(topic.references.map(({ url }) => url), [
    "https://docs.aws.amazon.com/wellarchitected/latest/framework/framework.html",
    "https://docs.aws.amazon.com/wellarchitected/latest/framework/workloads.html",
    "https://docs.aws.amazon.com/wellarchitected/latest/userguide/tool.html"]);
  const html = fundamentalsPage(certification, "well-architected", { query: "", domain: "" });
  for (const { url } of topic.references) assert.ok(html.includes(url), url);
  for (const row of topic.visual.rows) for (const cell of row) assert.ok(html.includes(cell), cell);
});

// #96 corretivo da revisão do #255 (F1, F2, F3 e F6). Asserções novas, acrescentadas ao fim do arquivo.
test("#96 corretivo: resposta fixada por cenário, explicação com o pilar em português, pictogramas do catálogo e data própria", async () => {
  const { decisionScenarios } = await import("../frontend/data/aws-library/visual/decisions.js");
  const { pictogramNames } = await import("../frontend/aws-visual-pictograms.js");
  const practice = decisionScenarios["well-architected"];
  const { pillars } = conceptVisuals["well-architected"];
  // F2: a resposta de cada cenário, pelo id. Trocar as respostas de dois cenários mantém o conjunto, mas não passa aqui.
  assert.deepEqual(Object.fromEntries(practice.items.map(({ id, answer }) => [id, answer])), {
    "publicacao-manual": "operational", "acesso-aos-dados": "security", "servidor-unico": "reliability",
    "videos-lentos": "performance", "fatura-crescente": "cost", "meta-ambiental": "sustainability",
  });
  // F1: o retorno diz "A resposta é Reliability." em inglês; a explicação começa pelo nome do mesmo pilar em português.
  const portuguese = Object.fromEntries(pillars.map(({ name, english }) => [english, name]));
  for (const { id, answer, explanation } of practice.items)
    assert.ok(explanation.startsWith(`${portuguese[practice.labels[answer]]}: `), `${id}: ${explanation}`);
  // F3: um nome inexistente gera um SVG vazio, sem erro. Cada pilar precisa de um desenho do catálogo de pictogramas.
  for (const { id, pictogram: name } of pillars) assert.ok(pictogramNames.includes(name), `${id}: ${name}`);
  // F6: a data da conferência das referências do item, no lugar da data geral do guia.
  const topic = fundamentals.find(({ id }) => id === "well-architected");
  assert.equal(topic.reviewedAt, "2026-12-15");
  assert.match(fundamentalsPage(certification, "well-architected", { query: "", domain: "" }),
    /Revisado em <time datetime="2026-12-15">15\/12\/2026<\/time>/);
});

// #96 corretivo do anúncio (FAIL do Orca no primeiro retorno). Asserções novas, acrescentadas ao fim do arquivo.
const announcementTag = '<p class="sr-only" data-aws-decision-announce aria-live="polite" aria-atomic="true"></p>';

test("#96 anúncio: nos quatro Fundamentos, cada cenário já carrega uma região de anúncio vazia, e a caixa visível deixa de ser região viva", async () => {
  const { decisionScenarios } = await import("../frontend/data/aws-library/visual/decisions.js");
  assert.deepEqual(Object.keys(decisionScenarios).sort(), ["classes-do-s3", "criptografia", "estrategias-de-migracao", "identidades-e-permissoes", "integracao-e-eventos", "well-architected"]);
  for (const [topicId, practice] of Object.entries(decisionScenarios)) {
    const page = fundamentalsPage(certification, topicId, { query: "", domain: "" });
    for (const item of practice.items) {
      // Ordem dentro do cenário: botão, região de anúncio vazia e caixa visível, que mantém o papel status. Nas práticas
      // guiadas (#309), a guarda de exame separa o bloco do botão e o do retorno; nas outras, nada fica entre eles.
      const guided = Boolean(practice.example || practice.items.some(({ hints }) => hints));
      const block = new RegExp(`data-aws-decision-check="${topicId}/${item.id}">Verificar resposta</button>\\s*${announcementTag.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`
        + `${guided ? "</div>\\s*<div data-challenge-hints>" : ""}\\s*<div class="aws-decision-feedback" id="aws-decision-${topicId}-${item.id}-feedback" role="status" aria-live="off"></div>`);
      assert.match(page, block, `${topicId}/${item.id}`);
    }
    // Na lista de cenários, uma só região viva por cenário: a de anúncio. Nenhuma é assertiva.
    const start = page.indexOf('<ol class="aws-decisions">');
    const list = page.slice(start, page.indexOf("</ol>", start));
    assert.equal(list.split(announcementTag).length - 1, practice.items.length, topicId);
    assert.equal((list.match(/aria-live="polite"/g) ?? []).length, practice.items.length, topicId);
    assert.equal((list.match(/role="status" aria-live="off"/g) ?? []).length, practice.items.length, topicId);
    assert.equal((list.match(/role="status"/g) ?? []).length, practice.items.length, topicId);
    assert.doesNotMatch(list, /aria-live="assertive"|role="alert"/, topicId);
  }
});

// Região falsa: textContent decodifica o HTML como o navegador faria nos casos usados aqui.
function fakeRegion() {
  let html = "";
  const decode = (value) => value.replace(/<[^>]+>/g, "").replaceAll("&nbsp;", "\u00a0").replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'").replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&");
  return {
    get innerHTML() { return html; },
    set innerHTML(value) { html = value; },
    get textContent() { return decode(html); },
    set textContent(value) { html = value; },
  };
}
function fakeScenario() {
  const feedback = { dataset: {}, innerHTML: "", replaceChildren() { this.innerHTML = ""; } };
  const region = fakeRegion();
  const state = { checked: undefined, listeners: [] };
  const container = {
    querySelector: (selector) => ({ ".aws-decision-feedback": feedback, "[data-aws-decision-announce]": region })[selector]
      ?? (selector === "input[type=radio]:checked" && state.checked ? { value: state.checked } : null),
    addEventListener: (type, listener) => state.listeners.push([type, listener]),
  };
  return { feedback, region, state, container };
}

test("#96 anúncio: checkDecision escreve só o veredito, uma mensagem por verificação, e a caixa visível continua igual", async () => {
  const { decisionScenarios } = await import("../frontend/data/aws-library/visual/decisions.js");
  const { checkDecision } = await import("../frontend/pages/aws-fundamentals.js");
  const expectations = {
    "well-architected": "Escolha um pilar antes de verificar.",
    "estrategias-de-migracao": "Escolha uma estratégia antes de verificar.",
    criptografia: "Escolha uma opção antes de verificar.",
    "classes-do-s3": "Escolha uma classe antes de verificar.",
  };
  for (const [topicId, empty] of Object.entries(expectations)) {
    const practice = decisionScenarios[topicId];
    for (const item of practice.items) {
      const { feedback, region, state, container } = fakeScenario();
      const check = () => checkDecision({ dataset: { awsDecisionCheck: `${topicId}/${item.id}` }, closest: () => container });
      const label = practice.labels[item.answer];
      const where = `${topicId}/${item.id}`;
      // Sem escolha: o mesmo pedido na caixa e no anúncio.
      check();
      assert.equal(region.textContent, empty, where);
      assert.equal(feedback.innerHTML, `<p>${empty}</p>`, where);
      // Primeiro erro: o anúncio traz só o veredito e a resposta. As justificativas ficam na caixa visível.
      state.checked = item.options.find((option) => option !== item.answer);
      check();
      assert.equal(region.textContent, `Ainda não. A resposta é ${label}.`, where);
      assert.ok(region.innerHTML.includes(`<span lang="en">${label.replaceAll("&", "&amp;")}</span>`), where);
      assert.ok(feedback.innerHTML.startsWith("<p><strong>Ainda não.</strong> A resposta é "), where);
      assert.ok(feedback.innerHTML.includes("Sua escolha, "), where);
      for (const text of [item.explanation, ...Object.values(item.others)]) {
        assert.ok(!region.textContent.includes(text), `${where}: justificativa no anúncio`);
        assert.ok(feedback.innerHTML.includes(text.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("'", "&#39;")), `${where}: justificativa fora da caixa`);
      }
      // A mesma verificação de novo muda o texto (espaço sem quebra alternado), para gerar uma nova mensagem.
      const first = region.textContent;
      check();
      assert.notEqual(region.textContent, first, where);
      assert.equal(region.textContent.trimEnd(), first, where);
      check();
      assert.equal(region.textContent, first, where);
      // Acerto posterior.
      state.checked = item.answer;
      check();
      assert.equal(region.textContent, `Correto. A resposta é ${label}.`, where);
      assert.ok(feedback.innerHTML.startsWith("<p><strong>Correto.</strong> A resposta é "), where);
      // Nas classes do S3, mudar a escolha limpa a caixa e o anúncio. Nos outros, não há limpeza.
      const changes = state.listeners.filter(([type]) => type === "change");
      assert.equal(changes.length, topicId === "classes-do-s3" ? 1 : 0, where);
      for (const [, listener] of changes) listener();
      if (topicId === "classes-do-s3") {
        assert.equal(region.textContent, "", where);
        assert.equal(feedback.innerHTML, "", where);
        assert.equal(feedback.dataset.result, undefined, where);
      }
    }
  }
});

// #274 (entregas 1 e 5): seção "Tipos de política e onde se associam". Estática: sem interação, sem laboratório.
const policyPage = () => fundamentalsPage(certification, "identidades-e-permissoes", { query: "", domain: "" });
const policyFigure = () => conceptVisual("identidades-e-permissoes");
const policyText = (html) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

test("#274 T-C1: a seção traz os seis nomes com o nome oficial em inglês e cada cartão diz onde, quem e para quê", () => {
  const html = policyFigure();
  assert.match(html, /data-concept="policyTypes"/);
  for (const english of ["Identity-based policies", "Resource-based policies", "AWS managed policy", "Customer managed policy", "Inline policy", "Trust policy"])
    assert.ok(html.includes(`lang="en">${english}</span>`), english);
  const cards = html.split('<li class="aws-policy-card">').slice(1);
  assert.equal(cards.length, 5);
  for (const card of cards) for (const label of ["Onde se associa", "Quem mantém", "Para que serve"]) assert.ok(card.includes(`<dt>${label}</dt>`), label);
  // A página inclui a figura antes da tabela que já existia, sem rota, ID nem menu novos.
  const page = policyPage();
  assert.ok(page.indexOf('data-concept="policyTypes"') > 0 && page.indexOf('data-concept="policyTypes"') < page.indexOf("<table"));
});

test("#274 T-C2: a política de confiança é baseada em recurso e as de permissões são baseadas em identidade", () => {
  const text = policyText(policyFigure());
  assert.match(text, /A de confiança, baseada em recurso, diz quem pode assumir a role\. As de permissões, baseadas em identidade, dizem o que a sessão pode fazer\./);
  assert.match(text, /Política de confiança da role .*Definir quais entidades principais podem assumir a role/);
  assert.match(text, /a política de confiança, baseada em recurso, e as políticas de permissões, baseadas em identidade/);
});

test("#274 T-C3: sem JSON, ARN, número de conta, política gerenciada real, comando, credencial nem resultado de simulação", () => {
  const html = policyFigure();
  const text = policyText(html);
  assert.doesNotMatch(html, /"Effect"|"Statement"|"Action"|arn:aws|AKIA[0-9A-Z]{8}|\b\d{12}\b|<script|\son\w+=|javascript:/);
  assert.doesNotMatch(text, /AdministratorAccess|AmazonS3FullAccess|aws iam|aws sts|\bPermitido\b|Negado:/);
  assert.doesNotMatch(html, /<(input|button|select|textarea|form)\b|aria-live|role="status"/);
});

test("#274 T-C9: a exceção da política de confiança é à regra do Allow, e o Deny aplicável prevalece", () => {
  const html = policyFigure();
  const pair = html.match(/<dt>Baseada em identidade × baseada em recurso<\/dt><dd>([^<]*)<\/dd>/)[1];
  assert.match(pair, /Um Deny aplicável em qualquer uma das duas prevalece\./);
  assert.match(pair, /exceções à regra do Allow, não à do Deny: elas próprias precisam permitir explicitamente a entidade principal/);
  assert.match(pair, /política de chave do AWS KMS/);
  assert.doesNotMatch(pair, /um Allow numa das duas basta\./i);
  // A regra "um Allow basta" aparece só no aprofundamento recolhido, com "na mesma conta" e "para a maioria dos recursos".
  const deepens = [...html.matchAll(/<details class="aws-library-deepen"><summary>([^<]*)<\/summary><p>([^<]*)<\/p><\/details>/g)];
  assert.equal(deepens.length, 2);
  const rule = deepens.find(([, summary]) => summary === "Quando um Allow basta")[2];
  assert.match(rule, /Na mesma conta, para a maioria dos recursos, basta um Allow explícito/);
  assert.equal(html.split("basta um Allow explícito").length, 2);
});

test("#274 T-C10: a política gerenciada pela AWS não promete menor privilégio e aponta a gerenciada pelo cliente", () => {
  const html = policyFigure();
  const card = html.split('<li class="aws-policy-card">')[1];
  assert.match(card, /podem conceder mais do que o caso precisa/);
  assert.match(card, /políticas gerenciadas pelo cliente, específicas do caso/);
  assert.doesNotMatch(card, /segue(m)? o menor privilégio|garante(m)? o menor privilégio/);
});

test("#274 T-C11: sem menção ao usuário raiz, ou 'usuário raiz (root user)' na primeira ocorrência", () => {
  const rootRule = (text) => {
    const first = text.search(/usuário raiz|usuário-raiz|root user|\broot\b/i);
    return first < 0 || text.slice(first).startsWith("usuário raiz (root user)");
  };
  // Controles positivos: a regra rejeita a primeira ocorrência sem o termo em inglês e aceita a forma correta.
  assert.equal(rootRule("O usuário raiz pode tudo."), false);
  assert.equal(rootRule("O root user pode tudo."), false);
  assert.equal(rootRule("O usuário raiz (root user) pode tudo."), true);
  assert.equal(rootRule("Sem menção."), true);
  assert.equal(rootRule(policyText(policyFigure())), true);
});

test("#274 P3: a regra do Allow é enunciada antes da exceção, sem generalizar os tipos e sem unicidade não sustentada", () => {
  const html = policyFigure();
  const text = policyText(html);
  const pair = html.match(/<dt>Baseada em identidade × baseada em recurso<\/dt><dd>([^<]*)<\/dd>/)[1];
  const rule = pair.indexOf("essa é a regra do Allow");
  assert.ok(rule > 0 && rule < pair.indexOf("exceções à regra do Allow"), "a regra vem antes da exceção");
  assert.match(text, /Neste quadro, as políticas que concedem permissões ficam associadas a uma identidade ou a um recurso\./);
  assert.doesNotMatch(text, /Cada política fica associada/);
  // A documentação oficial diz que a política de confiança é obrigatória, mas não que cada role tem só uma.
  assert.doesNotMatch(text, /cada role tem uma só|uma só política de confiança/);
  assert.doesNotMatch(text, /A role é uma identidade e também um recurso/);
  assert.ok(html.includes('lang="en">Resource-based policy (bucket policy)</span>'));
  assert.match(text, /usuários, roles, contas, identidades federadas ou serviços/);
});

test("#274 T-A7: títulos em ordem h3 > h4, nomes acessíveis, alvos de toque de 44 px e sem animação", () => {
  const html = policyFigure();
  assert.match(html, /aria-labelledby="aws-concept-identidades-e-permissoes-title" aria-describedby="aws-concept-identidades-e-permissoes-description"/);
  const levels = [...html.matchAll(/<h([1-6])\b/g)].map(([, level]) => Number(level));
  assert.deepEqual(levels.slice(0, 1), [3]);
  assert.ok(levels.every((level, index) => index === 0 || level <= levels[index - 1] + 1), levels.join());
  // Pictogramas decorativos; cada bloco leva a um cartão que existe.
  assert.ok(!/<svg(?![^>]*aria-hidden="true")/.test(html));
  for (const [, id] of html.matchAll(/class="aws-policy-tile" href="#([^"]+)"/g)) assert.ok(html.includes(`<h4 id="${id}">`), id);
  const css = readFileSync(new URL("../frontend/aws-visual.css", import.meta.url), "utf8");
  const block = css.slice(css.indexOf("#274 · Tipos de política"), css.indexOf("/* Cenários de decisão"));
  assert.match(block, /\.aws-policy-tile \{[^}]*min-block-size: 44px/);
  assert.doesNotMatch(block, /animation|transition/);
  // A tabela existente continua na página.
  const page = policyPage();
  for (const row of fundamentals.find(({ id }) => id === "identidades-e-permissoes").visual.rows) for (const cell of row) assert.ok(page.includes(cell), cell);
});
