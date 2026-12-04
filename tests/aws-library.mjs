import assert from "node:assert/strict";
import { test } from "node:test";
import { awsLibraryCertifications, filterAwsLibraryServices } from "../frontend/data/aws-library/index.js";
import { awsLibraryHref, awsLibraryPath, resolveAwsLibraryRoute } from "../frontend/aws-library-navigation.js";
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
