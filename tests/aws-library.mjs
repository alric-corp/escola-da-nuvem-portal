import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { awsIconCatalog } from "../frontend/assets/aws-icons/catalog.js";
import { comparisonBlueprints, comparisonGraph, foundationDiagramTopics, foundationGraph } from "../frontend/data/aws-library/diagrams/comparisons.js";
import { serviceDiagrams } from "../frontend/data/aws-library/diagrams/services.js";
import { comparisons } from "../frontend/aws-comparisons/index.js";
import flashcardServices from "../frontend/data/aws-flashcards/services.js";
import { fundamentalDomains } from "../frontend/data/aws-library/clf-c02/fundamentals/domains.js";
import { awsLibraryCertifications, awsLibraryService, awsServiceNames, awsServiceTitle, filterAwsLibraryServices } from "../frontend/data/aws-library/index.js";
import { awsLibraryCatalogPath, awsLibraryHome, awsLibraryHref, awsLibraryPath, resolveAwsLibraryRoute } from "../frontend/aws-library-navigation.js";
import { practiceHref } from "../frontend/practice-navigation.js";
import { awsLibraryVisualMatrix } from "../scripts/build-aws-library-matrix.mjs";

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

test("#103: nome curto e nome por extenso seguem o inventário oficial de todo o catálogo", () => {
  const [header, ...rows] = readFileSync(new URL("../docs/matriz-nomes-servicos-clf-c02.tsv", import.meta.url), "utf8")
    .trimEnd().split("\n").map((line) => line.split("\t"));
  assert.deepEqual(header, ["slug", "titulo", "nome_por_extenso", "classificacao", "observacao", "fonte"]);
  assert.deepEqual(rows.map(([slug]) => slug).sort(), services.map(({ slug }) => slug).sort());
  for (const [slug, title, fullName, kind, note, source] of rows) {
    const service = awsLibraryService(slug);
    assert.equal(service.name, title, slug);
    assert.equal(service.fullName ?? "", fullName, slug);
    assert.equal(kind === "sigla oficial", Boolean(service.fullName), slug);
    assert.ok(kind !== "sem sigla" || !note, slug);
    assert.ok(kind !== "sem sigla, com nome anterior ou abreviação informal" || note.trim(), slug);
    assert.match(source, /^https:\/\/docs\.aws\.amazon\.com\//, slug);
  }
  const withFullName = services.filter(({ fullName }) => fullName);
  for (const { slug, name, fullName } of withFullName) {
    // O título é a forma curta; o nome por extenso não repete a sigla nem o título.
    assert.ok(name.length < fullName.length && !fullName.includes("(") && !name.includes("("), slug);
    assert.match(name, /^(?:Amazon |AWS )?[A-Z][A-Z0-9]+$/, slug);
    if (name.includes(" ")) assert.equal(name.split(" ")[0], fullName.split(" ")[0], slug);
  }
  // Exemplos da issue com sigla oficial e marcas sem expansão; WAF e EMR não têm expansão vigente.
  for (const slug of ["ec2", "s3", "rds", "vpc", "sqs", "sns", "ses", "ebs", "efs", "ecs", "eks", "iam", "kms", "dms"])
    assert.ok(awsLibraryService(slug).fullName, slug);
  for (const slug of ["lambda", "dynamodb", "cloudfront", "route-53", "waf", "emr", "systems-manager"])
    assert.equal(awsLibraryService(slug).fullName, undefined, slug);
  assert.equal(awsLibraryService("ec2").fullName, "Amazon Elastic Compute Cloud");
  assert.equal(awsLibraryService("iam").fullName, "AWS Identity and Access Management");
  assert.ok(awsLibraryService("emr").aliases.includes("Elastic MapReduce"));
  assert.ok(awsLibraryService("waf").aliases.includes("Web Application Firewall"));
});

test("#103: título de apresentação Marca + sigla (expansão sem a marca) nos 20 serviços com sigla, sem complemento nos demais", () => {
  const expected = {
    acm: "AWS ACM (Certificate Manager)", cli: "AWS CLI (Command Line Interface)",
    "cost-and-usage-reports": "AWS CUR (Cost and Usage Reports)", dms: "AWS DMS (Database Migration Service)",
    ebs: "Amazon EBS (Elastic Block Store)", ec2: "Amazon EC2 (Elastic Compute Cloud)", ecr: "Amazon ECR (Elastic Container Registry)",
    ecs: "Amazon ECS (Elastic Container Service)", efs: "Amazon EFS (Elastic File System)", eks: "Amazon EKS (Elastic Kubernetes Service)",
    iam: "AWS IAM (Identity and Access Management)", kms: "AWS KMS (Key Management Service)", ram: "AWS RAM (Resource Access Manager)",
    rds: "Amazon RDS (Relational Database Service)", s3: "Amazon S3 (Simple Storage Service)",
    "schema-conversion-tool": "AWS SCT (Schema Conversion Tool)", ses: "Amazon SES (Simple Email Service)",
    sns: "Amazon SNS (Simple Notification Service)", sqs: "Amazon SQS (Simple Queue Service)", vpc: "Amazon VPC (Virtual Private Cloud)",
  };
  const withFullName = services.filter(({ fullName }) => fullName);
  assert.deepEqual(withFullName.map(({ slug }) => slug).sort(), Object.keys(expected).sort());
  for (const service of services) {
    const title = awsServiceTitle(service);
    if (!service.fullName) {
      assert.deepEqual(title, { short: service.name, expansion: "", text: service.name }, service.slug);
      continue;
    }
    assert.equal(title.text, expected[service.slug], service.slug);
    // A marca aparece uma vez, a expansão é o nome oficial sem a marca e a sigla é o nome curto armazenado.
    const [brand] = service.fullName.split(" ");
    assert.equal(title.text.split(" ").filter((word) => word === brand).length, 1, service.slug);
    assert.equal(`${brand} ${title.expansion}`, service.fullName, service.slug);
    assert.ok(title.short.endsWith(service.name), service.slug);
  }
  // Os campos armazenados não mudam: a apresentação não reescreve nome, nome por extenso nem a busca.
  assert.equal(awsLibraryService("iam").name, "IAM");
  assert.equal(awsLibraryService("acm").name, "ACM");
  assert.deepEqual(awsServiceNames(awsLibraryService("ec2")), ["Amazon EC2", "Amazon Elastic Compute Cloud"]);
  assert.equal(awsServiceTitle({ name: "AWS Lambda" }).text, "AWS Lambda");
});

test("#103: a busca encontra o mesmo serviço pelo título, pelo nome por extenso, pelo nome anterior da ficha e pela sigla", () => {
  const find = (query) => filterAwsLibraryServices(certification, { query }).map(({ slug }) => slug);
  for (const service of services) {
    for (const name of awsServiceNames(service)) assert.ok(find(name).includes(service.slug), `${service.slug}: ${name}`);
    if (service.fullName) {
      const acronym = service.name.split(" ").at(-1);
      assert.ok(find(acronym).includes(service.slug), `${service.slug}: ${acronym}`);
      assert.ok(find(`${service.fullName} (${service.name})`).includes(service.slug), service.slug);
    }
  }
  for (const query of ["Amazon Relational Database Service (RDS)", "Elastic Compute Cloud", "Identity and Access Management", "Simple Storage Service"])
    assert.equal(find(query).length >= 1, true, query);
  assert.deepEqual(find("Relational Database Service"), ["rds"]);
  assert.deepEqual(find("Elastic Compute Cloud"), ["ec2"]);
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

test("rotas de categorias, tarefas e A–Z compartilham o catálogo sem substituir as fichas canônicas", () => {
  const root = awsLibraryCatalogPath(certification.id);
  assert.equal(root, "clf-c02/categorias");
  assert.equal(resolveAwsLibraryRoute(root).catalogView, "categories");
  for (const category of categories) {
    const path = awsLibraryCatalogPath(certification.id, "categories", category.id);
    const route = resolveAwsLibraryRoute(awsLibraryPath(awsLibraryHref(path, "https://portal.test/?simulados=clf-c02").split("?")[1]));
    assert.equal(route.catalogCategory, category);
    assert.equal(route.service, null);
  }
  for (const view of ["tasks", "alphabet"]) assert.equal(resolveAwsLibraryRoute(awsLibraryCatalogPath(certification.id, view)).catalogView, view);
  for (const path of ["clf-c02/categorias/ausente", "clf-c02/categorias/compute/ec2", "clf-c02/servicos-a-z/compute", "aif-c01/categorias"])
    assert.equal(resolveAwsLibraryRoute(path).unknown, true);
  assert.equal(resolveAwsLibraryRoute("clf-c02/ec2").service, awsLibraryService("ec2"));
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

test("arquiteturas prioritárias cobrem as fichas e têm roteiros e fontes oficiais", () => {
  const required = [
    "ecr", "ecs", "eks", "fargate", "elasticache", "aurora", "documentdb", "neptune", "backup",
    "storage-gateway", "fsx", "elastic-disaster-recovery", "route-53", "global-accelerator", "privatelink",
    "transit-gateway", "guardduty", "inspector", "macie", "shield", "waf", "security-hub",
    "athena", "glue", "redshift", "kinesis", "emr", "polly", "transcribe", "translate", "rekognition",
    "textract", "cloudformation", "systems-manager", "config", "dms", "transform-mgn",
  ];
  for (const slug of required) {
    const graph = serviceDiagrams[slug];
    assert.ok(graph, slug);
    assert.ok(graph.title && graph.summary, slug);
    const { scenario, steps, result, limits, sources } = graph.lesson;
    assert.ok(scenario && result && steps.length >= 2 && limits.length && sources.length, slug);
    for (const { label, url } of sources) {
      const source = new URL(url);
      assert.ok(label && source.protocol === "https:", slug);
      assert.match(source.hostname, /(?:^|\.)aws\.amazon\.com$/);
    }
    const shared = Object.keys(serviceDiagrams).filter((id) => serviceDiagrams[id] === graph);
    if (shared.length > 1) assert.ok(graph.focus?.[slug], slug);
  }
  const ec2 = serviceDiagrams.ec2;
  assert.deepEqual(ec2.groups.filter(({ kind }) => kind === "public").map(({ title }) => title),
    ["Sub-rede pública A", "Sub-rede pública B"]);
  assert.ok(ec2.edges.some(({ from, label }) => from === "users" && label === "HTTPS"));
  assert.equal(ec2.edges.filter(({ label }) => label === "HTTP").length, 2);
  assert.match(awsLibraryService("sqs").architectureExample.title, /Geração de relatórios/);
  assert.match(serviceDiagrams.sqs.title, /Distribuição de pedidos/);
});

test("percursos comparativos respeitam a seleção e a matriz reflete o catálogo", () => {
  for (const comparison of comparisons.filter(({ id }) => Object.hasOwn(comparisonBlueprints, id))) {
    const [omitted, ...others] = comparison.participants;
    if (others.length < 2) continue;
    const selected = others.slice(0, 2);
    const graph = comparisonGraph(comparison.id, selected);
    assert.deepEqual(graph.groups.map(({ title }) => title), selected.map(({ label }) => label));
    assert.ok(!graph.summary.includes(omitted.label), comparison.id);
    assert.ok(graph.nodes.every(({ id }) => selected.some((item) => id.startsWith(item.id + "-"))), comparison.id);
  }
  for (const id of Object.keys(foundationDiagramTopics)) assert.ok(foundationGraph(id)?.nodes.length, id);
  assert.equal(awsLibraryVisualMatrix(),
    readFileSync(new URL("../docs/matriz-biblioteca-aws-visual-v2.tsv", import.meta.url), "utf8"));
});

test("correções factuais da curadoria #187 permanecem no conteúdo publicado", () => {
  const read = (path) => readFileSync(new URL(`../frontend/${path}`, import.meta.url), "utf8");
  const fundamentals = "data/aws-library/clf-c02/fundamentals/";
  const hard02 = read("practice-exams/clf-c02-hard-02.js");
  const hard02En = read("practice-exams/clf-c02-hard-02-locales.js");
  assert.match(hard02, /limite configurável de trinta minutos do Lambda/);
  assert.match(hard02En, /configurable maximum of thirty minutes/);
  assert.doesNotMatch(hard02 + hard02En, /quinze minutos do Lambda|maximum of fifteen minutes/);

  const domain2 = read(`${fundamentals}domain-2.js`);
  assert.match(domain2, /crie uma trilha/);
  assert.match(domain2, /não aceita novos clientes desde 31\/05\/2026/);
  assert.match(domain2, /só são registradas quando você habilita eventos de dados/);

  const network = read("aws-comparisons/network-security.js");
  assert.match(network, /acesso a várias contas AWS exige uma instância de organização/);
  assert.match(network, /Desde 25\/02\/2026, os SDKs do X-Ray e o daemon só recebem correções de segurança/);

  const domain3 = read(`${fundamentals}domain-3.js`);
  assert.match(domain3, /Os dados persistem em uma reinicialização, mas não persistem/);
  assert.match(domain3, /Security Groups só têm regras de permissão\. Network ACLs têm regras de permissão e de negação/);
  assert.match(domain3, /defina verificações de integridade/);
  assert.doesNotMatch(domain3, /reliability-pillar\/plan-for-disaster-recovery-dr/);

  const domain4 = read(`${fundamentals}domain-4.js`);
  assert.match(domain4, /Tanto as Standard quanto as Convertible admitem certas modificações/);
  assert.match(domain4, /Todos os clientes recebem esses eventos pelo Amazon EventBridge/);

  const integration = read("aws-comparisons/concepts-integration.js");
  assert.match(integration, /pilot light, warm standby ou multi-site active\/active/);
  assert.match(integration, /wellarchitected\/latest\/framework\/rel13\.html/);
  assert.doesNotMatch(integration, /reliability-pillar\/plan-for-disaster-recovery-dr/);
});

test("correção #187: platform.js diz que o Instance Store persiste em reboot", () => {
  const platform = readFileSync(new URL("../frontend/data/aws-library/clf-c02/platform.js", import.meta.url), "utf8");
  assert.match(platform, /Os dados persistem em um reboot, mas não persistem ao parar, hibernar ou terminar a instância/);
  assert.doesNotMatch(platform, /podem sobreviver a um reboot/);
});

test("correção #187: RTO/RPO aponta para REL13-BP01 e Identity Center cita a conta de gerenciamento", () => {
  const read = (path) => readFileSync(new URL(`../frontend/${path}`, import.meta.url), "utf8");
  const domain3 = read("data/aws-library/clf-c02/fundamentals/domain-3.js");
  assert.match(domain3, /label: "Definição de RTO e RPO", url: "https:\/\/docs\.aws\.amazon\.com\/wellarchitected\/latest\/framework\/rel13-bp01\.html"/);
  assert.doesNotMatch(domain3, /rel_planning_for_recovery_objective_defined_recovery/);
  const network = read("aws-comparisons/network-security.js");
  assert.match(network, /instância de organização, habilitada na conta de gerenciamento do AWS Organizations/);
  assert.doesNotMatch(network, /criada no AWS Organizations/);
});
