import { writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { awsIconCatalog } from "../frontend/assets/aws-icons/catalog.js";
import { awsLibraryCertifications, awsLibraryService } from "../frontend/data/aws-library/index.js";
import { comparisons, comparisonCategory } from "../frontend/aws-comparisons/index.js";
import { comparisonBlueprints } from "../frontend/data/aws-library/diagrams/comparisons.js";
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
  const rows = [["Tipo", "ID", "Título", "Categoria", "Ícone", "Arquivo ou ícones dos participantes",
    "Visual", "Título do diagrama", "Domínios CLF-C02", "Tarefas associadas"]];
  for (const { id, name } of categories) {
    rows.push(["Categoria", id, name, name, "Categoria oficial", `categories/${id}.svg`, "—", "—", "—", "—"]);
  }
  for (const { slug, name, category, architectureExample, coverage: [coverage] } of services) {
    const graph = serviceDiagrams[slug];
    const existing = architectureExample.nodes?.length ? "Percurso didático preexistente" : "Etapas textuais preexistentes";
    const visual = graph?.export ? "SVG exportado do draw.io" :
      graph?.type === "process" ? "Fluxo de processo em SVG" : graph ? "Arquitetura em SVG" : existing;
    rows.push(["Serviço", slug, name, categoryName.get(category), ...serviceIcon(slug), visual, graph?.title ?? "—",
      coverage.domains.join(" "), coverage.tasks.join(" ")]);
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
      icons.join(" | "), visual, graph?.title ?? "—", coverage.domains.join(" "), coverage.tasks.join(" ")]);
  }
  return rows.map((row) => row.join("\t")).join("\n") + "\n";
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  writeFileSync(new URL("../docs/matriz-biblioteca-aws-visual-v2.tsv", import.meta.url), awsLibraryVisualMatrix());
}
