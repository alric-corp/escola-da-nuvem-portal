import assert from "node:assert/strict";
import { test } from "node:test";
import transferTools from "../frontend/aws-comparisons/transfer-tools.js";
import { awsLibraryService } from "../frontend/data/aws-library/index.js";
import { clfEdition } from "../frontend/data/aws-library/certifications.js";
import { getFundamental } from "../frontend/data/aws-library/clf-c02/fundamentals/index.js";
import { awsLibraryHref, awsLibraryPath, resolveAwsLibraryRoute } from "../frontend/aws-library-navigation.js";
import {
  comparisonCatalog, comparisonCategories, comparisonPath, comparisonReference, comparisons,
  comparisonsForReference, filterComparisons, getComparison, selectedParticipants, toggleParticipant,
  minSelected, maxSelected,
} from "../frontend/aws-comparisons/index.js";

const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const requiredGroups = {
  computacao: 2, armazenamento: 4, "bancos-de-dados": 2, redes: 6, integracao: 1, seguranca: 5,
  finops: 2, "inteligencia-artificial": 1, analytics: 1, conceitos: 5,
};
const hasText = (value) => typeof value === "string" && value.trim().length > 0;

test("o comparador possui as 29 comparações editoriais e referências canônicas", () => {
  assert.equal(comparisons.length, 29);
  assert.equal(new Set(comparisons.map(({ id }) => id)).size, 29);
  assert.ok(comparisons.some(({ recommended }) => recommended));
  assert.deepEqual(Object.fromEntries(comparisonCategories.map(({ id }) =>
    [id, comparisons.filter(({ category }) => category === id).length])), requiredGroups);
  for (const group of comparisons) {
    assert.match(group.id, slug);
    assert.equal(group.slug, group.id);
    assert.equal(getComparison(group.id), group);
    assert.deepEqual(group.certificationCodes, ["CLF-C02"]);
    assert.match(group.reviewedAt, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok([group.title, group.description, group.objective, group.analogy.comparison, group.analogy.limit].every(hasText), group.id);
    assert.ok(group.dimensions.length >= 3 && group.dimensions.every(hasText), group.id);
    assert.equal(group.dimensions.length, new Set(group.dimensions).size, group.id);
    assert.ok(group.participants.length >= 2, group.id);
    const participantIds = group.participants.map(({ id }) => id);
    assert.equal(new Set(participantIds).size, participantIds.length, group.id);
    assert.ok(participantIds.every((id) => slug.test(id)), group.id);
    assert.ok(group.initial.length >= 2 && group.initial.length <= 4 && group.initial.every((id) => participantIds.includes(id)), group.id);
    assert.equal(new Set(group.initial).size, group.initial.length, group.id);

    for (const item of group.participants) {
      assert.equal(item.values.length, group.dimensions.length, `${group.id}/${item.id}`);
      assert.ok([item.label, item.when, item.limits, item.scenario.situation, item.scenario.reason, ...item.values, ...item.keywords].every(hasText), item.id);
      assert.ok(item.keywords.length >= 2, item.id);
      if (item.flow) assert.ok(item.flow.length >= 2 && item.flow.every(hasText), item.id);
      assert.ok(!item.scope || ["in-scope", "context", "out-of-scope"].includes(item.scope), item.id);
    }

    for (const ref of [...group.participants.map((item) => item.ref), ...(group.relatedRefs ?? [])]) {
      const reference = comparisonReference(ref);
      assert.ok(reference, `${group.id} → ${ref.join("/")}`);
      const route = resolveAwsLibraryRoute(reference.path);
      assert.equal(route.unknown, false, reference.path);
      assert.equal(ref[0] === "service" ? route.service.slug : route.foundation, ref[1]);
      const backlink = comparisonsForReference(...ref).find((entry) => entry.group === group);
      assert.ok(backlink, reference.path);
      assert.equal(resolveAwsLibraryRoute(backlink.path).comparison, group.id);
    }

    assert.ok(group.sources.length >= 2, group.id);
    for (const [label, href] of group.sources) {
      const url = new URL(href);
      assert.ok(hasText(label) && !url.username && !url.password && !url.port);
      assert.equal(url.protocol, "https:");
      assert.match(url.hostname, /(?:^|\.)aws\.amazon\.com$|^calculator\.aws$/);
    }
  }
});

test("a seleção preserva a ordem editorial, impõe o intervalo de dois a quatro e normaliza links inválidos", () => {
  const group = comparisons.find(({ participants }) => participants.length > 4);
  assert.ok(group, "as classes do S3 devem permitir trocar entre mais de quatro opções");
  const [a, b, c, d, f] = group.participants.map((item) => item.id);
  const ids = [a, b];
  assert.deepEqual(toggleParticipant(group, ids, a, false), ids);
  assert.deepEqual(toggleParticipant(group, ids, c, true), [a, b, c]);
  assert.deepEqual(toggleParticipant(group, [a, b, c, d], f, true), [a, b, c, d]);
  assert.deepEqual(toggleParticipant(group, [a, b, c, d], b, false), [a, c, d]);
  assert.deepEqual(toggleParticipant(group, ids, "inexistente", true), ids);
  assert.deepEqual(selectedParticipants(group, [c, a]).map(({ id }) => id), [a, c]);
  for (const invalid of [[a], [a, a], [a, "inexistente"], [a, b, c, d, f]]) {
    assert.deepEqual(new Set(selectedParticipants(group, invalid).map(({ id }) => id)), new Set(group.initial));
  }
});

test("busca combina nomes de serviços, termos em inglês, siglas e categorias", () => {
  const ids = (query, category) => filterComparisons({ query, category }).map(({ id }) => id);
  assert.ok(ids("aws lambda fargate", "computacao").includes("computacao-elastica"));
  assert.ok(ids("SNS SQS", "integracao").includes("mensageria-e-eventos"));
  assert.ok(ids("object storage", "armazenamento").includes("armazenamento-aws"));
  assert.ok(ids("replatform", "conceitos").includes("estrategias-de-migracao"));
  for (const query of ["DataSync", "Snowball Edge", "terminal físico", "AS2"]) {
    assert.ok(ids(query, "armazenamento").includes("ferramentas-de-transferencia"), query);
  }
  assert.deepEqual(ids("aws lambda fargate", "finops"), []);
  assert.deepEqual(ids("nao existe 294"), []);
});

test("rota direta mantém a release, distingue grupo de seleção e deixa rotas anteriores válidas", () => {
  const base = "https://portal.example.test/releases/v1/?simulados=clf-c02&demo=1";
  const group = getComparison("mensageria-e-eventos");
  const [a, b] = group.participants.map((item) => item.id);
  const url = new URL(awsLibraryHref(comparisonPath(group, [a, b]), base), base);
  assert.equal(url.pathname, "/releases/v1/");
  assert.equal(url.searchParams.has("simulados"), false);
  assert.equal(url.searchParams.get("demo"), "1");
  const route = resolveAwsLibraryRoute(awsLibraryPath(url.search));
  assert.equal(route.comparison, group.id);
  assert.deepEqual(route.participants, [a, b]);
  assert.equal(resolveAwsLibraryRoute(comparisonCatalog).comparison, "");
  assert.equal(resolveAwsLibraryRoute(`${comparisonCatalog}/grupo/a/extra`).comparison, null);
  assert.equal(resolveAwsLibraryRoute("clf-c02/s3").service.slug, "s3");
  assert.equal(resolveAwsLibraryRoute("clf-c02/fundamentos/vpc-e-rotas").foundation, "vpc-e-rotas");
});

const expectedScopes = {
  "storage-gateway": "in-scope",
  datasync: "context",
  "transfer-family": "out-of-scope",
  "snow-family": "context",
  "data-transfer-terminal": "context",
};

test("a comparação de transferência distingue cinco ferramentas sem criar fichas", () => {
  const { id, initial, dimensions, participants } = transferTools;
  assert.equal(id, "ferramentas-de-transferencia");
  assert.deepEqual(initial, ["storage-gateway", "datasync"]);
  assert.equal(dimensions.length, 7);
  assert.equal(participants.length, Object.keys(expectedScopes).length);
  assert.deepEqual(new Set(participants.map((item) => item.id)), new Set(Object.keys(expectedScopes)));

  for (const item of participants) {
    assert.equal(item.scope, expectedScopes[item.id], item.id);
    assert.equal(item.values.length, dimensions.length, item.id);
    assert.equal(item.flow.length, 3, item.id);
    assert.ok(item.flow.every(hasText), item.id);
    if (item.id === "storage-gateway") {
      assert.deepEqual(item.ref, ["service", item.id]);
      assert.ok(awsLibraryService(item.ref[1]), item.id);
    } else {
      assert.equal(item.ref[0], "fundamental", item.id);
      assert.ok(getFundamental(item.ref[1]), item.id);
      assert.equal(awsLibraryService(item.id), undefined, item.id);
    }
  }

  const snow = participants.find((item) => item.id === "snow-family");
  const terminal = participants.find((item) => item.id === "data-transfer-terminal");
  assert.notDeepEqual(snow.flow, terminal.flow);
});

test("os vínculos da comparação levam à estratégia, aos bancos, aos servidores e à conectividade", () => {
  const relatedRefs = new Set(transferTools.relatedRefs.map((ref) => ref.join(":")));
  for (const id of ["dms", "transform-mgn", "direct-connect", "site-to-site-vpn"]) {
    assert.ok(relatedRefs.has("service:" + id) && awsLibraryService(id), id);
  }
  const strategies = "estrategias-de-migracao";
  assert.ok(relatedRefs.has("fundamental:" + strategies) && getFundamental(strategies));
});

test("cada ferramenta é a resposta de um cenário e as três alternativas têm justificativas próprias", () => {
  const tools = new Set(transferTools.participants.map((item) => item.id));
  const scenarios = transferTools.decisionScenarios;
  assert.equal(scenarios.length, tools.size);
  assert.equal(new Set(scenarios.map(({ id }) => id)).size, tools.size);
  assert.deepEqual(new Set(scenarios.map(({ correctId }) => correctId)), tools);

  for (const scenario of scenarios) {
    assert.match(scenario.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.ok(hasText(scenario.prompt), scenario.id);
    assert.equal(scenario.options.length, 3, scenario.id);
    const ids = scenario.options.map((option) => option.id);
    assert.equal(new Set(ids).size, ids.length, scenario.id);
    assert.ok(ids.every((id) => tools.has(id)), scenario.id);
    assert.ok(ids.includes(scenario.correctId), scenario.id);
    const explanations = scenario.options.map((option) => option.feedback);
    assert.ok(explanations.every(hasText), scenario.id);
    assert.equal(new Set(explanations).size, explanations.length, scenario.id);
  }
});

test("A4: a comparação expande as siglas sem depender das ferramentas selecionadas", async (t) => {
  const previousLocation = globalThis.location;
  globalThis.location = new URL("https://portal.test/");
  t.after(() => {
    if (previousLocation === undefined) delete globalThis.location;
    else globalThis.location = previousLocation;
  });
  const { comparisonsPage } = await import("../frontend/pages/aws-comparisons.js");
  const fullS3 = "Amazon Simple Storage Service (Amazon S3)";
  let selections = [[]];
  for (const { id } of transferTools.participants) {
    selections = selections.concat(selections.map((selection) => [...selection, id]));
  }
  for (const selection of [undefined, ...selections.filter((ids) => ids.length >= minSelected && ids.length <= maxSelected)]) {
    const label = selection?.join(", ") ?? "seleção padrão";
    const html = comparisonsPage(clfEdition, transferTools.id, selection, {});
    const text = html.replace(/<[^>]*>/g, "");
    const expanded = text.indexOf(fullS3);
    assert.ok(expanded >= 0, `nome completo do Amazon S3 em ${label}`);
    assert.equal(text.search(/\bS3\b/), expanded + fullS3.indexOf("S3"), label);

    // Os cartões continuam visíveis quando a tabela móvel exibe só a primeira dimensão.
    const keywords = [...html.matchAll(/<dt>Palavras-chave<\/dt><dd>([^<]+)<\/dd>/g)]
      .map(([, value]) => value).join(" · ");
    const active = selection ?? transferTools.initial;
    if (active.includes("storage-gateway")) {
      assert.ok(keywords.includes("Server Message Block (SMB)"), `palavras-chave em ${label}`);
    }
    if (active.includes("transfer-family")) {
      assert.ok(keywords.includes("SSH File Transfer Protocol (SFTP)"), `palavras-chave em ${label}`);
    }

    assert.match(html, /<h3>[^<]*Server Message Block \(SMB\)[^<]*<\/h3>/, label);
    assert.match(html, /<h3>[^<]*SSH File Transfer Protocol \(SFTP\)[^<]*<\/h3>/, label);
  }
});
