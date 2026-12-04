import assert from "node:assert/strict";
import { test } from "node:test";
import { awsIconCatalog } from "../frontend/assets/aws-icons/catalog.js";
import { comparisonBlueprints, comparisonGraph } from "../frontend/data/aws-library/diagrams/comparisons.js";
import { serviceDiagrams } from "../frontend/data/aws-library/diagrams/services.js";
import { comparisons } from "../frontend/aws-comparisons/index.js";
import flashcardServices from "../frontend/data/aws-flashcards/services.js";
import { fundamentalDomains } from "../frontend/data/aws-library/clf-c02/fundamentals/domains.js";
import { awsLibraryCertifications, awsLibraryService, filterAwsLibraryServices } from "../frontend/data/aws-library/index.js";
import { awsLibraryHome, awsLibraryHref, awsLibraryPath, resolveAwsLibraryRoute } from "../frontend/aws-library-navigation.js";
import { practiceHref } from "../frontend/practice-navigation.js";

const [certification] = awsLibraryCertifications;
const { services, categories } = certification;
const scopeCounts = {
  compute: 5, storage: 8, database: 6, networking: 11, security: 18, serverless: 2, containers: 3,
  management: 16, financial: 4, integration: 4, analytics: 7, "machine-learning": 9, migration: 6,
  "developer-tools": 4, frontend: 1, iot: 1, business: 2, "end-user": 3, support: 1,
};

test("CLF-C02 cobre as categorias oficiais com fichas completas e rotas únicas", () => {
  assert.deepEqual(Object.fromEntries(categories.map(({ id, count }) => [id, count])), scopeCounts);
  assert.equal(new Set(services.map(({ slug }) => slug)).size, services.length);
  assert.equal(services.length, Object.values(scopeCounts).reduce((sum, count) => sum + count, 0));

  for (const service of services) {
    const { slug, architectureExample, relatedServices, officialLinks } = service;
    assert.match(slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.deepEqual(service.certificationCodes, ["CLF-C02"], slug);
    assert.equal(resolveAwsLibraryRoute(`clf-c02/${slug}`).service, service);
    assert.ok(["essencial", "importante", "complementar"].includes(service.examRelevance), slug);
    for (const value of [service.summary, service.whatIs, service.analogy, service.concreteExample,
      architectureExample.scenario, architectureExample.result]) {
      assert.ok(value?.trim(), slug);
    }
    for (const values of [service.useCases, service.commonPitfalls, architectureExample.components, architectureExample.flow]) {
      assert.ok(values.length >= 2 && values.every((value) => value.trim()), slug);
    }
    if (architectureExample.nodes) {
      assert.ok(architectureExample.nodes.length >= 2 && architectureExample.nodes.length <= 6, slug);
      assert.ok(architectureExample.nodes.every((label) => label.trim()), slug);
    }
    assert.ok(relatedServices.length >= 2, slug);
    assert.equal(relatedServices.length, new Set(relatedServices).size, slug);
    for (const related of relatedServices) {
      assert.notEqual(related, slug);
      assert.ok(resolveAwsLibraryRoute(`clf-c02/${related}`).service, `${slug} → ${related}`);
    }
    assert.ok(officialLinks.length, slug);
    for (const { label, url } of officialLinks) {
      const parsed = new URL(url);
      assert.ok(label.trim(), slug);
      assert.equal(parsed.protocol, "https:");
      assert.match(parsed.hostname, /(?:^|\.)aws\.amazon\.com$|^repost\.aws$/);
      assert.ok(!parsed.username && !parsed.password && !parsed.port);
    }
  }
});

test("busca usa siglas, acentos e aliases antigos junto com os filtros", () => {
  const filter = (query, filters = {}) => filterAwsLibraryServices(certification, { query, ...filters });
  assert.ok(filter("s3").some(({ slug }) => slug === "s3"));
  assert.ok(filter("appstream 2.0").some(({ slug }) => slug === "workspaces-applications"));
  assert.ok(filter("quicksight").some(({ slug }) => slug === "quick"));
  assert.deepEqual(filter("analitica inexistente"), []);
  assert.deepEqual(filter("ARMAZENAMENTO", { category: "storage" }), filter("", { category: "storage" }));
  assert.ok(filter("Seguranca identidade", { essentials: true }).length > 0);
  assert.ok(filter("Seguranca identidade", { essentials: true }).every(({ category, examRelevance }) =>
    category === "security" && examRelevance === "essencial"));
});

test("rotas usam o caminho da release, preservam parâmetros e separam Biblioteca de Simulados", () => {
  const current = "https://portal.example.test/releases/demo/?demo=1&simulados=clf-c02#main";
  const library = awsLibraryHref("clf-c02/ec2", current);
  assert.equal(library, "/releases/demo/?demo=1&biblioteca=clf-c02%2Fec2");
  assert.equal(awsLibraryPath(new URL(library, current).search), "clf-c02/ec2");
  assert.equal(awsLibraryHref(null, new URL(library, current)), "/releases/demo/?demo=1");
  assert.equal(practiceHref("clf-c02", new URL(library, current)), "/releases/demo/?demo=1&simulados=clf-c02");
  assert.equal(resolveAwsLibraryRoute("").certification, certification);
  for (const path of ["outra", "clf-c02/ausente", "clf-c02/ec2/extra", "clf-c02/"]) {
    assert.deepEqual(resolveAwsLibraryRoute(path), { certification, service: null, unknown: true }, path);
  }
});

test("certificações pendentes não herdam conteúdos ou rotas de outra edição", () => {
  assert.deepEqual(resolveAwsLibraryRoute(awsLibraryHome), { home: true });
  assert.deepEqual(awsLibraryCertifications.map(({ code, level, status }) => [code, level, status]), [
    ["CLF-C02", "foundational", "available"], ["AIF-C01", "foundational", "preparing"],
    ["SAA-C03", "associate", "preparing"], ["DVA-C03", "associate", "preparing"],
  ]);
  for (const edition of awsLibraryCertifications.slice(1)) {
    assert.equal(resolveAwsLibraryRoute(edition.id).certification, edition);
    assert.equal(edition.services.length, 0);
    assert.equal(edition.areas.length, 0);
    for (const path of ["s3", "fundamentos", "comparador", "flashcards"])
      assert.equal(resolveAwsLibraryRoute(`${edition.id}/${path}`).unknown, true);
  }
});

test("vínculos do guia CLF-C02 usam a ficha canônica e coincidem com a tarefa dos Flashcards de serviço", () => {
  const tasks = new Set(fundamentalDomains.flatMap(({ tasks }) => tasks.map(({ id }) => id)));
  const review = new Map(flashcardServices.map((card) => [card[6][0], card[1]]));
  assert.equal(review.size, services.length);
  for (const service of services) {
    assert.equal(awsLibraryService(service.slug), service);
    const [coverage] = service.coverage;
    assert.equal(coverage.certification, certification.code);
    assert.equal(coverage.guideVersion, certification.guideVersion);
    assert.equal(coverage.review, "reviewed");
    assert.ok(coverage.tasks.every((task) => tasks.has(task)), service.slug);
    assert.ok(coverage.tasks.includes(review.get(`s:${service.slug}`)), service.slug);
  }
});

test("registro de ícones e diagramas referenciam apenas entidades e recursos conhecidos", () => {
  for (const { id } of categories) assert.ok(awsIconCatalog.categories[id]);
  for (const id of Object.keys(awsIconCatalog.services)) assert.ok(awsLibraryService(id), id);
  const diagrams = new Set(Object.entries(serviceDiagrams).map(([id, graph]) => {
    assert.ok(awsLibraryService(id), id);
    return graph;
  }));
  for (const id of Object.keys(comparisonBlueprints)) {
    const group = comparisons.find((item) => item.id === id);
    assert.ok(group, id);
    diagrams.add(comparisonGraph(id, group.participants));
  }
  for (const { title, nodes, edges, groups = [], size: [width, height] } of diagrams) {
    assert.equal(new Set(nodes.map(({ id }) => id)).size, nodes.length, title);
    for (const { id, icon: [family, slug], box: [x, y, w, h] } of nodes) {
      assert.ok(awsIconCatalog[family][slug], id);
      assert.ok(x >= 0 && y >= 0 && x + w <= width && y + h <= height, id);
    }
    for (const { from, to } of edges) {
      assert.ok(nodes.some(({ id }) => id === from) && nodes.some(({ id }) => id === to), title);
    }
    for (const group of groups) if (group.icon) assert.ok(awsIconCatalog.groups[group.icon]);
  }
});
