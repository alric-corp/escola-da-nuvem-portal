import { writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { awsIconCatalog } from "../frontend/assets/aws-icons/catalog.js";
import { awsLibraryCertifications, awsLibraryService } from "../frontend/data/aws-library/index.js";
import { comparisons, comparisonCategory } from "../frontend/aws-comparisons/index.js";
import { fundamentals, fundamentalDomains } from "../frontend/data/aws-library/clf-c02/fundamentals/index.js";
import { comparisonBlueprints, comparisonGraph, foundationDiagramTopics, foundationGraph } from "../frontend/data/aws-library/diagrams/comparisons.js";
import { serviceDiagrams } from "../frontend/data/aws-library/diagrams/services.js";
import { boundaryKinds, edgeKindNames } from "../frontend/data/aws-library/diagrams/graph.js";
import { exampleFlowVisuals } from "../frontend/data/aws-library/visual/example-flows.js";
import { comparisonFlowVisuals } from "../frontend/data/aws-library/visual/comparison-flows.js";
import { foundationFlowVisuals } from "../frontend/data/aws-library/visual/foundation-flows.js";
import { conceptVisuals } from "../frontend/data/aws-library/visual/concepts.js";
import { readingLayers } from "../frontend/data/aws-library/visual/reading-layers.js";

function serviceIcon(slug) {
  if (Object.hasOwn(awsIconCatalog.services, slug)) return ["Serviço oficial", `services/${slug}.svg`];
  const category = awsLibraryService(slug).category;
  return Object.hasOwn(awsIconCatalog.categories, category)
    ? ["Fallback de categoria oficial", `categories/${category}.svg`] : ["Fallback neutro", "—"];
}


// Revisão V3 conferida diagrama a diagrama no catálogo de capturas (docs/biblioteca-aws-visual-v3.md).
const evidence = "Catálogo V3: scripts/capture-diagram-catalog.mjs";
const diagramChanges = {
  textract: "Correção técnica: a aplicação chama AnalyzeExpense e recebe os campos",
  "direct-connect": "Rota BGP entra pelo lado do gateway, sem cruzar o título da Região",
  documentdb: "Rótulo do ramo sobre o trecho vertical",
  cloudformation: "Limite alargado para conter o título",
};
const reclassified = {
  account: "Conta AWS deixa de usar o estilo de Região", onprem: "Ambiente local deixa de usar o estilo de AZ",
  edge: "Borda da rede deixa de usar o estilo de Auto Scaling ou AZ", logical: "Agrupamento lógico deixa de usar o estilo de AZ ou Auto Scaling",
};
function diagramNotes(graph, slug) {
  const kinds = [...new Set((graph.groups ?? []).map(({ kind }) => kind))].filter((kind) => kind !== "lane");
  const steps = new Set(graph.edges.map(({ step }) => step).filter(Boolean)).size;
  return [
    "Modelo V3: ícone sobre o rótulo, limites por pertença e rotas ortogonais",
    ...kinds.filter((kind) => Object.hasOwn(reclassified, kind)).map((kind) => reclassified[kind]),
    steps ? `${steps} etapas ligadas ao roteiro` : "",
    diagramChanges[slug] ?? "",
  ].filter(Boolean).join("; ") + (kinds.length ? `. Limites: ${kinds.map((kind) => boundaryKinds[kind]).join(", ")}` : "");
}
// V4: cada conexão tem o tipo revisado pelo significado técnico; as mudanças de topologia seguem o texto da lição.
const v4Changes = {
  lambda: "A resposta volta pelo API Gateway até o cliente",
  sqs: "A consulta do mapeamento de origem de eventos fica separada do fluxo de mensagens",
  kinesis: "A consulta do mapeamento de origem de eventos fica separada dos registros",
  "route-53": "O Route 53 consulta a saúde do alvo e o resolvedor repassa a resposta",
  privatelink: "O segredo volta pelo endpoint de interface",
  waf: "Requisições bloqueadas pela regra não chegam à origem",
  vpc: "Respostas pelo NAT da zona e entrada direta da internet bloqueada",
  athena: "O esquema segue do Data Catalog ao Athena, no sentido dos dados",
};
function edgeSummary(graph) {
  const counts = new Map();
  for (const { kind = "default" } of graph.edges) counts.set(kind, (counts.get(kind) ?? 0) + 1);
  return [...counts].map(([kind, count]) => `${edgeKindNames[kind]} ${count}`).join(" · ");
}
function v4Columns(graph, slug) {
  if (!graph) return ["—", "—", "—"];
  const key = Object.keys(v4Changes).find((item) => serviceDiagrams[item] === graph);
  const narrow = graph.arrangements?.narrow;
  return [
    edgeSummary(graph),
    narrow ? `Arranjo estreito declarado (${narrow.size[0]} × ${narrow.size[1]} px)` : "Arranjo amplo com Ampliar e rolagem local",
    ["Tipos e sentidos conferidos por conexão", key ? v4Changes[key] : ""].filter(Boolean).join("; "),
  ];
}

function flowSummary(slug, example) {
  const visual = exampleFlowVisuals[slug];
  if (example.nodes?.length) return `Percurso tipado com ${example.nodes.length} participantes e etapas numeradas`;
  return visual.steps ? "Etapas numeradas com os serviços de cada etapa" : "Etapas numeradas em trilho";
}

export function awsLibraryVisualMatrix() {
  const { categories, services } = awsLibraryCertifications[0];
  const categoryName = new Map(categories.map(({ id, name }) => [id, name]));
  const graphUses = new Map();
  for (const graph of Object.values(serviceDiagrams)) {
    graphUses.set(graph, (graphUses.get(graph) ?? 0) + 1);
  }
  const rows = [["Tipo", "ID", "Título", "Categoria", "Ícone", "Arquivo ou ícones dos participantes",
    "Visual", "Título do diagrama", "Domínios CLF-C02", "Tarefas associadas", "Nota de cobertura",
    "Representação V3", "Ícones oficiais nos componentes", "Fluxo visual V3", "Revisão V3", "Alterações V3", "Evidência", "Justificativa do formato",
    "Conexões V4", "Celular V4", "Revisão V4"]];
  for (const { id, name } of categories) {
    rows.push(["Categoria", id, name, name, "Categoria oficial", `categories/${id}.svg`, "—", "—", "—", "—", "—", "—", "—", "—", "—", "—", "—", "—", "—", "—", "—"]);
  }
  for (const { slug, name, category, architectureExample, coverage: [coverage] } of services) {
    const graph = serviceDiagrams[slug];
    const uses = graphUses.get(graph) ?? 0;
    const visual = !graph ? "Explicação textual" : graph.type === "process" ? "Fluxo de processo em SVG" :
      (uses > 1 ? "Arquitetura gráfica compartilhada" : "Arquitetura gráfica própria");
    const note = !graph ? (architectureExample.nodes?.length
      ? "O percurso em texto destaca a sequência em etapas."
      : "As etapas descrevem o uso, os componentes e o resultado em uma sequência linear.")
      : graph.export ? "SVG exportado do draw.io" : uses > 1 ? `Cenário compartilhado por ${uses} fichas` : "Cenário desta ficha";
    const icons = exampleFlowVisuals[slug].components;
    const representation = !graph ? "Exemplo da ficha" : graph.type === "process" ? "Fluxo de processamento" : "Arquitetura AWS";
    const layers = readingLayers[`s:${slug}`] ?? {};
    const layer = [layers.pitfalls ? "; camada de aprofundamento nos pontos de atenção" : "",
      layers.example ? "; exemplo da ficha em texto sob demanda, por repetir o cenário do diagrama" : ""].join("");
    rows.push(["Serviço", slug, name, categoryName.get(category), ...serviceIcon(slug), visual, graph?.title ?? "—",
      coverage.domains.join(" "), coverage.tasks.join(" "), note,
      representation, `${icons.filter(Boolean).length} de ${icons.length}`, flowSummary(slug, architectureExample),
      graph ? "Conferido individualmente no catálogo V3" : "Renderizador comum; texto e ícones conferidos por teste",
      (graph ? diagramNotes(graph, slug) : "Componentes com ícone oficial quando nomeiam um serviço ou recurso") + layer,
      graph ? `${evidence} (servico-${Object.keys(serviceDiagrams).find((key) => serviceDiagrams[key] === graph)})` : "tests/aws-visual.mjs",
      !graph ? "Exemplo curto e linear: etapas numeradas bastam" : graph.type === "process"
        ? "Sequência entre serviços sem topologia de rede" : "Relações dependem de limites de rede, conta ou Região",
      ...v4Columns(graph, slug)]);
  }
  for (const group of comparisons) {
    const icons = group.participants.map(({ id, ref }) => {
      if (Object.hasOwn(awsIconCatalog.resources, id)) return `${id} = recurso oficial (resources/${id}.svg)`;
      if (ref[0] === "service") return `${id} = ${serviceIcon(ref[1]).join(" ")}`;
      return `${id} = fallback conceitual`;
    });
    const graph = comparisonBlueprints[group.id];
    const existing = group.participants.filter(({ flow }) => flow?.length).length;
    const visual = graph ? "Comparação em SVG" : existing ? `Percursos preexistentes (${existing})` : "Tabela e cenários";
    const [coverage] = group.coverage;
    const typed = group.participants.filter(({ id }) => comparisonFlowVisuals[`${group.id}/${id}`]).length;
    rows.push(["Comparação", group.id, group.title, comparisonCategory(group.category).name, "Por participante",
      icons.join(" | "), visual, graph?.title ?? "—", coverage.domains.join(" "), coverage.tasks.join(" "), graph ? "Percursos em SVG seguem a seleção" : "Sem diagrama em SVG",
      graph ? "Comparação visual em raias" : typed ? "Percursos tipados" : "Tabela e cenários", "Por participante",
      typed ? `${typed} percursos tipados com formas por papel` : "—",
      graph ? "Conferido individualmente no catálogo V3" : typed ? "Formas e ícones conferidos por teste" : "—",
      graph ? "Modelo V3 nas raias; seleção dinâmica preservada" : "—", graph ? `${evidence} (comparacao-${group.id})` : "tests/aws-visual.mjs",
      graph ? "Mesma pergunta respondida lado a lado" : typed ? "Sequência curta por participante" : "Diferenças cabem na tabela",
      graph ? edgeSummary(comparisonGraph(group.id, group.participants)) : "—",
      graph ? "Raias com etapas abaixo de cada trilha" : "—",
      graph ? ["Tipos e sentidos conferidos por conexão", group.id === "mensageria-e-eventos" ? "O consumidor consulta a fila do SQS" : ""].filter(Boolean).join("; ") : "—"]);
  }
  for (const topic of fundamentals) {
    const domain = fundamentalDomains.find(({ id }) => id === topic.domain);
    const graph = foundationGraph(topic.id);
    const format = topic.visual.type === "table" ? "Tabela didática" : "Percurso didático em texto";
    const visual = graph ? `Fundamento com SVG e ${format.toLowerCase()}` : format;
    rows.push(["Fundamento", topic.id, topic.title, domain.title, "—", "—", visual,
      graph?.title ?? topic.visual.caption, [...new Set(topic.tasks.map((id) => id.split(".")[0]))].join(" "),
      topic.tasks.join(" "), graph ? `Reuso de ${foundationDiagramTopics[topic.id][0]}` : "Representação do fundamento sem SVG",
      conceptVisuals[topic.id] ? `Ilustração conceitual: ${conceptVisuals[topic.id].title}` : graph ? "Comparação visual em raias" : format, "—",
      foundationFlowVisuals[topic.id] ? `Percurso tipado com ${topic.visual.nodes.length} participantes` : "—",
      conceptVisuals[topic.id] || foundationFlowVisuals[topic.id] ? "Conferido individualmente nas capturas V3" : "—",
      [conceptVisuals[topic.id] ? "Ilustração derivada da tabela e da exibição editorial" : "", readingLayers[`f:${topic.id}`] ? "camada de aprofundamento na explicação" : ""].filter(Boolean).join("; ") || "—",
      conceptVisuals[topic.id] || foundationFlowVisuals[topic.id] ? "tests/aws-visual.mjs" : "—",
      conceptVisuals[topic.id] ? { matrix: "Matriz de responsabilidades", regions: "Camadas de localização", scaling: "Comparação lado a lado e linha do tempo",
        availability: "Falha isolada em uma zona", storage: "Comparação lado a lado", purchase: "Agrupamento por família",
        consumption: "Linha do tempo de capacidade", coupling: "Sequências síncrona e assíncrona" }[conceptVisuals[topic.id].type] : "—",
      graph ? edgeSummary(graph) : "—", "Ilustração junto da explicação", "—"]);
  }
  return rows.map((row) => row.join("\t")).join("\n") + "\n";
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  writeFileSync(new URL("../docs/matriz-biblioteca-aws-visual-v2.tsv", import.meta.url), awsLibraryVisualMatrix());
}
