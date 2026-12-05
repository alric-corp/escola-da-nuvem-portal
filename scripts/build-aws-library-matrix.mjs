import { writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { awsIconCatalog } from "../frontend/assets/aws-icons/catalog.js";
import { awsLibraryCertifications, awsLibraryService } from "../frontend/data/aws-library/index.js";
import { comparisons, comparisonCategory } from "../frontend/aws-comparisons/index.js";
import { fundamentals, fundamentalDomains } from "../frontend/data/aws-library/clf-c02/fundamentals/index.js";
import { comparisonBlueprints, foundationDiagramTopics, foundationGraph } from "../frontend/data/aws-library/diagrams/comparisons.js";
import { serviceDiagrams } from "../frontend/data/aws-library/diagrams/services.js";

function serviceIcon(slug) {
  if (Object.hasOwn(awsIconCatalog.services, slug)) return ["Serviço oficial", `services/${slug}.svg`];
  const category = awsLibraryService(slug).category;
  return Object.hasOwn(awsIconCatalog.categories, category)
    ? ["Fallback de categoria oficial", `categories/${category}.svg`] : ["Fallback neutro", "—"];
}

export function awsLibraryVisualMatrix() {
  const { categories, services } = awsLibraryCertifications[0];
  const categoryName = new Map(categories.map(({ id, name }) => [id, name]));
  const graphUses = new Map();
  for (const graph of Object.values(serviceDiagrams)) {
    graphUses.set(graph, (graphUses.get(graph) ?? 0) + 1);
  }
  const rows = [["Tipo", "ID", "Título", "Categoria", "Ícone", "Arquivo ou ícones dos participantes",
    "Visual", "Título do diagrama", "Domínios CLF-C02", "Tarefas associadas", "Nota de cobertura"]];
  for (const { id, name } of categories) {
    rows.push(["Categoria", id, name, name, "Categoria oficial", `categories/${id}.svg`, "—", "—", "—", "—", "—"]);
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
    rows.push(["Serviço", slug, name, categoryName.get(category), ...serviceIcon(slug), visual, graph?.title ?? "—",
      coverage.domains.join(" "), coverage.tasks.join(" "), note]);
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
    rows.push(["Comparação", group.id, group.title, comparisonCategory(group.category).name, "Por participante",
      icons.join(" | "), visual, graph?.title ?? "—", coverage.domains.join(" "), coverage.tasks.join(" "), graph ? "Percursos em SVG seguem a seleção" : "Sem diagrama em SVG"]);
  }
  for (const topic of fundamentals) {
    const domain = fundamentalDomains.find(({ id }) => id === topic.domain);
    const graph = foundationGraph(topic.id);
    const format = topic.visual.type === "table" ? "Tabela didática" : "Percurso didático em texto";
    const visual = graph ? `Fundamento com SVG e ${format.toLowerCase()}` : format;
    rows.push(["Fundamento", topic.id, topic.title, domain.title, "—", "—", visual,
      graph?.title ?? topic.visual.caption, [...new Set(topic.tasks.map((id) => id.split(".")[0]))].join(" "),
      topic.tasks.join(" "), graph ? `Reuso de ${foundationDiagramTopics[topic.id][0]}` : "Representação do fundamento sem SVG"]);
  }
  return rows.map((row) => row.join("\t")).join("\n") + "\n";
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  writeFileSync(new URL("../docs/matriz-biblioteca-aws-visual-v2.tsv", import.meta.url), awsLibraryVisualMatrix());
}
