import assert from "node:assert/strict";
import { test } from "node:test";
import { awsLibraryCertifications, filterAwsLibraryServices } from "../frontend/data/aws-library/index.js";
import {
  filterFundamentals, fundamentalDomains, fundamentals, fundamentalsForService, fundamentalsGuide, getFundamental,
} from "../frontend/data/aws-library/clf-c02/fundamentals/index.js";
import { getComparison, comparisonsForReference } from "../frontend/aws-comparisons/index.js";
import { challengeForReference } from "../frontend/aws-challenges-navigation.js";
import { decisionScenarios } from "../frontend/data/aws-library/visual/decisions.js";
import { s3Lifecycle, s3Restore } from "../frontend/data/aws-library/visual/concepts.js";
import { awsLibraryHref, awsLibraryPath, resolveAwsLibraryRoute } from "../frontend/aws-library-navigation.js";

const [certification] = awsLibraryCertifications;
const services = new Map(certification.services.map((service) => [service.slug, service]));
const taskCounts = [4, 4, 8, 3];
const taskIds = taskCounts.flatMap((count, index) => Array.from({ length: count }, (_, pos) => `${index + 1}.${pos + 1}`));

test("os pesos oficiais e as 19 tarefas dos quatro domínios sustentam o catálogo", () => {
  assert.equal(fundamentalsGuide.version, "1.3");
  assert.deepEqual(fundamentalDomains.map(({ weight }) => weight), [24, 30, 34, 12]);
  assert.deepEqual(fundamentalDomains.flatMap(({ tasks }) => tasks.map(({ id }) => id)), taskIds);
  const covered = new Set(fundamentals.flatMap(({ tasks }) => tasks));
  assert.deepEqual([...covered].sort(), taskIds);
  for (const { id } of fundamentalDomains) {
    assert.ok(fundamentals.some(({ domain }) => domain === id));
    assert.ok(filterFundamentals({ domain: id }).every((topic) => topic.tasks.some((task) => task.startsWith(`${id}.`))));
  }
});

test("fundamentos têm páginas canônicas, conteúdo revisado e referências bidirecionais válidas", () => {
  assert.equal(new Set(fundamentals.map(({ id }) => id)).size, fundamentals.length);
  for (const topic of fundamentals) {
    const { id, tasks, related, visual, reviewedAt, references } = topic;
    assert.match(id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.equal(getFundamental(id), topic);
    // Fundamentos com nova revisão editorial têm data própria. Os demais herdam a do guia.
    assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(reviewedAt) && reviewedAt >= fundamentalsGuide.reviewedAt, id);
    const revision = { criptografia: "2026-12-11", "classes-do-s3": "2026-12-12", "well-architected": "2026-12-15" };
    assert.equal(reviewedAt, revision[id] ?? fundamentalsGuide.reviewedAt, id);
    assert.ok(tasks.some((task) => task.startsWith(`${topic.domain}.`)), id);
    for (const field of ["title", "english", "summary", "example"]) assert.ok(topic[field].trim(), `${id} ${field}`);
    for (const field of ["explanation", "how", "comparisons", "keywords", "pitfalls"]) {
      assert.ok(topic[field].length && topic[field].every((entry) => entry.trim()), `${id} ${field}`);
    }
    assert.ok(related.length, id);
    assert.equal(new Set(related).size, related.length, id);
    for (const target of related) {
      assert.notEqual(target, id);
      assert.ok(getFundamental(target), `${id} → ${target}`);
    }
    assert.ok(topic.services.length, id);
    assert.equal(new Set(topic.services).size, topic.services.length, id);
    for (const slug of topic.services) {
      assert.ok(services.has(slug), `${id} → ${slug}`);
      assert.ok(fundamentalsForService(slug).includes(topic), `${slug} → ${id}`);
    }
    assert.ok(references.length, id);
    for (const { label, url } of references) {
      const parsed = new URL(url);
      assert.ok(label.trim(), id);
      assert.equal(parsed.protocol, "https:", id);
      assert.match(parsed.hostname, /(?:^|\.)aws\.amazon\.com$|^repost\.aws$|^calculator\.aws$/);
      assert.ok(!parsed.username && !parsed.password && !parsed.port, id);
    }
    if (!visual) continue;
    assert.ok(visual.caption?.trim(), id);
    if (visual.type === "table") {
      assert.ok(visual.headers.length >= 2 && visual.rows.length >= 2, id);
      assert.ok(visual.rows.every((row) => row.length === visual.headers.length && row.every((cell) => cell.trim())), id);
    } else {
      assert.equal(visual.type, "flow", id);
      assert.ok(visual.nodes.length >= 2 && visual.nodes.length <= 6, id);
      assert.ok(visual.steps.length >= 2 && [...visual.nodes, ...visual.steps].every((step) => step.trim()), id);
    }
  }
});

test("a busca recupera fundamentos em inglês, por palavra-chave e por domínio", () => {
  const ids = (filters) => filterFundamentals(filters).map(({ id }) => id);
  assert.ok(ids({ query: "shared responsibility", domain: "2" }).includes("responsabilidade-compartilhada"));
  assert.ok(ids({ query: "CRIPTOGRAFIA" }).includes("criptografia"));
  assert.ok(ids({ query: "CIDR" }).includes("vpc-e-rotas"));
  assert.ok(!ids({ query: "shared responsibility", domain: "4" }).includes("responsabilidade-compartilhada"));
  assert.deepEqual(ids({ query: "resultado de teste inexistente" }), []);
  assert.ok(filterAwsLibraryServices(certification, { query: "IAM" }).some(({ slug }) => slug === "iam"));
  assert.ok(ids({ query: "IAM" }).includes("identidades-e-permissoes"));
});

test("endereços compartilháveis de fundamentos convivem com as rotas das fichas existentes", () => {
  const current = "https://portal.example.test/releases/teste/?demo=1&simulados=clf-c02";
  assert.equal(resolveAwsLibraryRoute("clf-c02").certification, certification);
  assert.equal(services.size, 111);
  for (const { slug } of services.values()) {
    assert.equal(resolveAwsLibraryRoute(`clf-c02/${slug}`).service, services.get(slug));
  }
  const route = awsLibraryHref("clf-c02/fundamentos/responsabilidade-compartilhada", current);
  const url = new URL(route, current);
  assert.equal(url.pathname, "/releases/teste/");
  assert.equal(url.searchParams.get("demo"), "1");
  assert.equal(url.searchParams.has("simulados"), false);
  assert.equal(resolveAwsLibraryRoute(awsLibraryPath(url.search)).foundation, "responsabilidade-compartilhada");
  assert.equal(resolveAwsLibraryRoute("clf-c02/fundamentos").foundation, "");
  assert.equal(resolveAwsLibraryRoute("clf-c02/fundamentos/").unknown, true);
  assert.equal(resolveAwsLibraryRoute("clf-c02/fundamentos/tema/extra").unknown, true);
});

const storageId = "classes-do-s3";

test("S3 conserva os vínculos, as oito classes e as diferenças entre zona, durabilidade e disponibilidade", () => {
  const topic = getFundamental(storageId);
  const group = getComparison(storageId);
  const byName = new Map(group.participants.map((participant) => [participant.label, participant]));
  assert.equal(topic.visual.rows.length, 8);
  assert.deepEqual(new Set(topic.visual.rows.map(([label]) => "S3 " + label)), new Set(byName.keys()));
  assert.equal(byName.size, 8);
  assert.match(group.objective, /durabilidade.*99,999999999.*disponibilidade.*SLA/);
  for (const [label, , zones] of topic.visual.rows) {
    const { id, values } = byName.get("S3 " + label);
    const oneZone = ["s3-one-zone-ia", "s3-express-one-zone"].includes(id);
    assert.equal(zones, oneZone ? "1 AZ" : "3 ou mais AZs");
    assert.ok(values[2].startsWith(zones), id);
    assert.equal(values[3], "11 noves");
    if (oneZone) assert.match(values[2], /perda da zona/);
    if (["s3-glacier-flexible-retrieval", "s3-glacier-deep-archive"].includes(id)) {
      assert.match(values[4], /após a restauração/);
    }
    assert.ok(filterFundamentals({ query: label }).includes(topic), label);
  }
  assert.match(byName.get("S3 Express One Zone").values[5], /Sem duração/);
  assert.match(byName.get("S3 Express One Zone").values[6], /Sem transição/);
  assert.match(byName.get("S3 Standard-IA").values[6], /Intelligent-Tiering, One Zone-IA.*Glacier/);
  assert.match(byName.get("S3 Glacier Instant Retrieval").values[1], /sem restauração/);
  assert.match(byName.get("S3 Glacier Deep Archive").values[1], /48 h.*Sem Expedited/);
  assert.ok(comparisonsForReference("fundamental", storageId).some((entry) => entry.group === group));
  for (const slug of ["s3", "s3-glacier"]) assert.ok(fundamentalsForService(slug).includes(topic));
  for (const ref of ["f:", "c:"]) assert.equal(challengeForReference(ref + storageId).id, "clf-armazenamento-custos");
});

test("S3 distingue mudança de classe e de camada e mantém o original após a restauração", () => {
  assert.deepEqual(s3Lifecycle.map(({ event }) => event), ["Envio", "Dia 45", "Leitura no dia 46", "Dia 120"]);
  assert.deepEqual(s3Lifecycle.map(({ rule }) => rule[1]), ["S3 Standard", "S3 Standard-IA", "S3 Standard-IA", "Expiração"]);
  assert.ok(s3Lifecycle.every(({ usage }) => usage[0] === "s3-intelligent-tiering"));
  assert.deepEqual(s3Lifecycle.map(({ usage }) => usage[1]), ["Acesso frequente", "Acesso raro", "Acesso frequente", "Acesso raro"]);
  assert.match(s3Lifecycle[3].usage[2], /74 dias/);
  assert.deepEqual(s3Restore.map(([label]) => label), ["Arquivo", "Pedido", "Espera", "Leitura"]);
  assert.match(s3Restore[3][2], /cópia temporária.*original continua/);
});

test("S3 tem uma decisão por classe com justificativa exclusiva para cada alternativa", () => {
  const { items, labels } = decisionScenarios[storageId];
  assert.equal(items.length, 8);
  assert.equal(new Set(items.map(({ id }) => id)).size, items.length);
  assert.deepEqual(new Set(items.map(({ answer }) => labels[answer])),
    new Set(getComparison(storageId).participants.map(({ label }) => label)));
  for (const { id, situation, options, answer, explanation, others } of items) {
    assert.ok(situation && explanation && options.includes(answer), id);
    assert.equal(new Set(options).size, 3);
    assert.deepEqual(Object.keys(others).sort(), options.filter((key) => key !== answer).sort());
    for (const key of Object.keys(others)) assert.ok(labels[key] && others[key].trim(), id);
  }
});
