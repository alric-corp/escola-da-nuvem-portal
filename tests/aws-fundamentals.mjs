import assert from "node:assert/strict";
import { test } from "node:test";
import { awsLibraryCertifications, filterAwsLibraryServices } from "../frontend/data/aws-library/index.js";
import {
  filterFundamentals, fundamentalDomains, fundamentals, fundamentalsForService, fundamentalsGuide, getFundamental,
} from "../frontend/data/aws-library/clf-c02/fundamentals/index.js";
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
    // Um fundamento revisado depois do guia (#108: f:criptografia) traz a própria data; os demais herdam a do guia.
    assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(reviewedAt) && reviewedAt >= fundamentalsGuide.reviewedAt, id);
    if (id !== "criptografia") assert.equal(reviewedAt, fundamentalsGuide.reviewedAt, id);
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
