import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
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
    const revision = { criptografia: "2026-12-11", "classes-do-s3": "2026-12-12", "well-architected": "2026-12-15", "credenciais-e-federacao": "2026-12-19" };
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

test("NIV1 · #296 liga registros A e AAAA à mesma interface e limita os três blocos privados", async () => {
  const { networkAddressing } = await import("../frontend/aws-network-addressing.js");
  const html = networkAddressing("conectividade-e-dns");
  const values = [...html.matchAll(/<code>(.*?)<\/code>/g)].map((match) => match[1]);
  assert.deepEqual(values, ["203.0.113.50", "10.0.1.25", "2001:db8:1::25", "2001:db8:1::25",
    "10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16"]);
  assert.match(html, /Elastic IP[\s\S]*reassociá-lo/);
  assert.match(html, /mesma Zona de Disponibilidade/);
  assert.match(html, /IPv6 sem traduzir/);
  assert.equal(networkAddressing("seguranca-de-redes"), "");
});

test("NIV1 · #297 e #298 mantêm os blocos dentro da VPC, sem sobreposição, e as cinco reservas por sub-rede", async () => {
  const { networkAddressing } = await import("../frontend/aws-network-addressing.js");
  const html = networkAddressing("vpc-e-rotas");
  const plans = [...html.matchAll(/<figure class="aws-address-plan">([\s\S]+?)<\/figure>/g)];
  assert.equal(plans.length, 2);
  assert.match(plans[0][1], /0\.0\.0\.0\/0[\s\S]+Internet Gateway/);
  assert.doesNotMatch(plans[1][1], /0\.0\.0\.0\/0/);
  function range(cidr) {
    const [ip, prefix] = cidr.split("/");
    const start = ip.split(".").reduce((n, octet) => n * 256 + Number(octet), 0);
    const size = 2 ** (32 - Number(prefix));
    assert.equal(start % size, 0, cidr);
    return [start, start + size - 1];
  }
  for (const [index, [, plan]] of plans.entries()) {
    const [network, a, b] = [...plan.matchAll(/<code>([^<]+)<\/code>/g)].map((match) => range(match[1]));
    assert.ok(network[0] <= a[0] && a[1] < b[0] && b[1] <= network[1]);
    if (index === 1) {
      const extra = range(html.match(/Outra sub-rede na zona A<\/strong> <code>([^<]+)<\/code>/)[1]);
      assert.ok(b[1] < extra[0] && extra[1] <= network[1]);
    }
  }
  const bars = [...html.matchAll(/class="aws-address-bits"[^>]*>(.*?)<\/dd>/g)];
  assert.deepEqual(bars.map(([, row]) => [(row.match(/<span/g) || []).length, (row.match(/aws-address-host/g) || []).length]),
    [[32, 16], [32, 8], [32, 4]]);
  for (const total of ["65.536 no total · <strong>65.531 disponíveis", "256 no total · <strong>251 disponíveis", "16 no total · <strong>11 disponíveis"])
    assert.ok(html.includes(total));
  assert.deepEqual([...html.matchAll(/class="aws-address-reserved">\.(\d+)/g)].map((match) => Number(match[1])), [0, 1, 2, 3, 15]);
});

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

// #237 (O8): caso resolvido e pistas em níveis no fundamento de mensagens. As páginas leem location ao carregar (ui.js).
globalThis.location ??= { hostname: "portal.test", search: "", href: "https://portal.test/" };
const fundamentalsModule = await import("../frontend/pages/aws-fundamentals.js");
const { awsLibraryPage } = await import("../frontend/pages/aws-library.js");
const { e } = await import("../frontend/ui.js");
const { hasActiveChallengeExam } = await import("../frontend/aws-challenges-navigation.js");
const { practiceExamsFor } = await import("../frontend/practice-content.js");
const { freshPractice, startPractice } = await import("../frontend/practice.js");
const { fundamentalsPage, checkDecision } = fundamentalsModule;
const messagingId = "integracao-e-eventos";
const messaging = decisionScenarios[messagingId];
const cryptoId = "criptografia";
const crypto = decisionScenarios[cryptoId];
const migrationId = "estrategias-de-migracao";
const migration = decisionScenarios[migrationId];
const storage = decisionScenarios[storageId];
const hintedIds = [messagingId, cryptoId, storageId, migrationId];
const noFilters = { query: "", domain: "" };
const practiceHtml = (page) => page.slice(page.indexOf('aria-labelledby="aws-library-foundation-practice"'),
  page.indexOf('aria-labelledby="aws-library-foundation-how"'));
const scenarioHtml = (page, id) => {
  const start = page.indexOf(`<li class="aws-decision" data-decision="${id}">`);
  return start < 0 ? "" : page.slice(start, page.indexOf("</li>", start));
};
// A segunda pista fica dentro da primeira; só a primeira leva a guarda dos desafios.
const hintsMarkup = ([first, second], hidden = false) => `<details class="aws-library-deepen" data-challenge-hints${hidden ? " hidden" : ""}>` +
  `<summary>Pista 1 de 2</summary><p>${e(first)}</p><details class="aws-library-deepen"><summary>Pista 2 de 2</summary><p>${e(second)}</p></details></details>`;
// #309 (opção B da OWNER_DECISION de 21/12/2026): numa prática guiada, a guarda cobre também o caso resolvido e, em cada
// cenário, o bloco do botão de verificação com a região de anúncio e o bloco do retorno. São 1 + 3 marcas por cenário.
const exampleMarkup = (hidden = false) => `<details class="aws-library-deepen" data-challenge-hints${hidden ? " hidden" : ""}>\n    <summary>Ver um caso resolvido</summary>`;
const guardCount = (practice) => 1 + 3 * practice.items.length;
const guardedCheck = (topicId, item, hidden = false) => `<div data-challenge-hints${hidden ? " hidden" : ""}><button type="button" class="button secondary" ` +
  `data-aws-decision-check="${topicId}/${item.id}">Verificar resposta</button>\n      ` +
  `<p class="sr-only" data-aws-decision-announce aria-live="polite" aria-atomic="true"></p></div>\n      <div data-challenge-hints${hidden ? " hidden" : ""}>` +
  `<div class="aws-decision-feedback" id="aws-decision-${topicId}-${item.id}-feedback" role="status" aria-live="off"></div></div>`;

test("NIV1 · #293 reutiliza a topologia das duas zonas sem expor o RDS à internet", async () => {
  const { ec2 } = await import("../frontend/data/aws-library/diagrams/ec2.js");
  const { serviceDiagrams } = await import("../frontend/data/aws-library/diagrams/services.js");
  const { diagramFigure } = await import("../frontend/aws-library-diagrams.js");
  const page = fundamentalsPage(certification, "vpc-e-rotas", noFilters);
  assert.equal(serviceDiagrams.ec2, ec2);
  assert.ok(page.includes(diagramFigure(ec2, "foundation-vpc-e-rotas")));
  for (const graph of [ec2, ec2.arrangements.narrow]) {
    const incoming = (id) => graph.edges.filter(({ to }) => to === id).map(({ from }) => from).sort();
    assert.deepEqual(incoming("primary"), ["web-a", "web-b"]);
    assert.deepEqual(incoming("standby"), ["primary"]);
    assert.equal(graph.edges.find(({ to }) => to === "standby").kind, "replication");
    assert.deepEqual(graph.edges.filter(({ from }) => from === "igw").map(({ to }) => to).sort(), ["alb-a", "alb-b"]);
  }
});

test("NIV1 · #294 distingue a saída por sub-rede e mantém as duas demonstrações sob demanda", () => {
  const page = fundamentalsPage(certification, "vpc-e-rotas", noFilters);
  const tables = [...page.matchAll(/data-subnet="([^"]+)">([\s\S]+?)<\/table>/g)];
  const pairs = (html) => [...html.matchAll(/<bdi>([^<]+)<\/bdi><\/th><td>([^<]+)<\/td>/g)].map((match) => match.slice(1));
  assert.deepEqual(tables.map(([, name, html]) => [name, pairs(html)]), [
    ["public-subnet", [["10.0.0.0/16", "Local"], ["0.0.0.0/0", "Internet Gateway"]]],
    ["private-subnet", [["10.0.0.0/16", "Local"], ["192.168.40.0/24", "Gateway da VPN"], ["0.0.0.0/0", "NAT Gateway"]]],
  ]);
  assert.match(tables[0][2], /explícita/);
  assert.match(tables[1][2], /principal por associação implícita/);
  assert.match(page, /64:ff9b::\/96[\s\S]*NAT64/);
  assert.deepEqual([...page.matchAll(/data-aws-anim-open="([^"]+)"/g)].map((match) => match[1]).sort(),
    ["vpc-internet-gateway", "vpc-nat-gateway"]);
});

test("NIV1 · #295 distingue a NACL padrão da personalizada antes dos exemplos de saída", () => {
  const page = fundamentalsPage(certification, "seguranca-de-redes", noFilters);
  const intro = page.match(/data-niv1="295">([\s\S]*?)<section class="aws-net-policy"/)?.[1];
  assert.ok(intro, "a explicação precede a primeira lista de regras");
  const text = intro.replace(/<[^>]+>/g, "").replace(/\s+/g, " ");
  assert.match(text, /Cada sub-rede usa uma única NACL por vez/);
  assert.match(text, /Sem associação explícita, vale a NACL padrão da VPC/);
  assert.match(text, /NACL padrão[^.]*inicialmente permite todo o tráfego de entrada e de saída/);
  assert.match(text, /exemplos usam uma NACL personalizada/i);
  assert.match(text, /Sem regras próprias[^.]*nega todo o tráfego nos dois sentidos pela regra final \(\*\)/);
});

test("NIV1 · #295 separa retorno stateful, ordem da NACL e referência entre grupos", () => {
  const page = fundamentalsPage(certification, "seguranca-de-redes", noFilters);
  assert.match(page, /Ida · TCP 443[\s\S]*Volta · TCP 53000/);
  const lists = [...page.matchAll(/data-result="(allow|deny)">([\s\S]*?)<\/ol>/g)];
  assert.deepEqual(lists.map(([, result, rules]) => [result, [...rules.matchAll(/<strong>([^<]+)<\/strong> ([^<]+)/g)]
    .map((match) => match.slice(1))]), [
    ["allow", [["100", "Permitir 49152 a 65535"], ["*", "Negar o restante"]]],
    ["deny", [["90", "Negar 53000"], ["100", "Permitir 49152 a 65535"], ["*", "Negar o restante"]]],
  ]);
  assert.match(page, /SG reconhece a resposta/);
  assert.match(page, /permissões não são transitivas/);
  assert.match(page, /data-aws-comparison-ref="seguranca-de-redes"/);
});

test("#237: mensagens têm caso resolvido em outro cenário, duas pistas por cenário e retorno com retenção, nova tentativa e reentrega", () => {
  const { labels, items, example } = messaging;
  assert.equal(messaging.labelLang, "pt-BR");
  assert.deepEqual(Object.keys(labels).sort(), ["fanout", "queue", "topic"]);
  assert.deepEqual(items.map(({ id, answer }) => [id, answer]), [["recibos", "queue"], ["estoque", "fanout"]]);
  assert.notEqual(items[0].options.indexOf(items[0].answer), items[1].options.indexOf(items[1].answer), "a resposta muda de posição");
  for (const { id, situation, options, answer, hints, explanation, others, reference } of items) {
    assert.deepEqual([...options].sort(), Object.keys(labels).sort(), id);
    assert.deepEqual(Object.keys(others).sort(), options.filter((option) => option !== answer).sort(), id);
    assert.ok(situation.trim() && explanation.trim() && Object.values(others).every((text) => text.trim()), id);
    // As pistas observam a condição e o princípio, sem nomear serviço nem opção.
    assert.equal(hints.length, 2, id);
    for (const hint of hints) {
      assert.doesNotMatch(hint, /SQS|SNS|EventBridge|Step Functions/, `${id}: ${hint}`);
      for (const label of Object.values(labels)) assert.ok(!hint.includes(label), `${id}: ${hint}`);
    }
    // Sem promessa de processamento único: o retorno cita a reentrega.
    assert.match(explanation, /pode chegar mais de uma vez/, id);
    assert.doesNotMatch([explanation, ...Object.values(others)].join(" "), /exatamente uma vez|processamento único|garant/i, id);
    assert.ok(reference.label.trim(), id);
  }
  const [receipts, stock] = items;
  // Cenário 1: a mesma tarefa, a pausa de 20 minutos e o menor número de componentes. Retenção padrão e limites do SQS.
  assert.match(receipts.situation, /dividem a mesma tarefa.*20 minutos.*menos componentes/);
  assert.match(receipts.explanation, /invisível para a outra.*apaga a mensagem.*4 dias.*1 minuto a 14 dias/);
  assert.match(receipts.others.topic, /uma cópia a cada assinante.*política de entrega.*descarta a mensagem.*fila de mensagens não entregues/);
  assert.match(receipts.others.fanout, /uma função.*componente a mais.*em dobro/);
  // Cenário 2: a publicação única e o ritmo próprio de cada função excluem duas filas alimentadas pela loja e a entrega direta.
  assert.match(stock.situation, /todos os pedidos.*uma única vez.*próprio ritmo/);
  assert.match(stock.explanation, /uma cópia a cada fila inscrita.*período de retenção.*23 dias/);
  assert.match(stock.others.queue, /apaga.*a outra pode nunca vê-lo/);
  assert.match(stock.others.topic, /sem uma fila de pendências própria.*descarta a mensagem/);
  // Caso resolvido: outro cenário. Uma condição tira a opção plausível, e a decisão é a única opção que não vence cenário.
  assert.equal(example.summary, "Ver um caso resolvido");
  assert.equal(example.steps.length, 4);
  assert.doesNotMatch(example.situation, /loja|pedido|recibo|estoque/);
  assert.deepEqual(Object.keys(labels).filter((key) => !items.some(({ answer }) => answer === key)), ["topic"]);
  assert.ok(example.steps[1][1].includes(labels.queue.replace("Fila", "fila")) && /não veria/.test(example.steps[1][1]));
  assert.ok(example.steps.at(-1)[1].startsWith(`${labels.topic}.`));
  assert.deepEqual([example, receipts, stock].map(({ reference }) => reference.url), [
    "https://docs.aws.amazon.com/sns/latest/dg/sns-message-delivery-retries.html",
    "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html#sqs-message-lifecycle",
    "https://docs.aws.amazon.com/sns/latest/dg/sns-sqs-as-subscriber.html",
  ]);
});

test("#237: a página abre o caso resolvido só por ação, aninha as pistas e não mostra a resposta antes da verificação", () => {
  const page = fundamentalsPage(certification, messagingId, noFilters);
  const practice = practiceHtml(page);
  assert.match(page, /data-aws-library-section="aws-library-foundation-practice">Pratique com pistas</);
  const order = ["aws-library-foundation-visual", "aws-library-foundation-practice", "aws-library-foundation-how"].map((id) => page.indexOf(`id="${id}"`));
  assert.ok(order.every((index, position) => index > 0 && (!position || index > order[position - 1])), String(order));
  // Caso resolvido: fechado, antes dos cenários, com a fonte oficial.
  const example = practice.indexOf(exampleMarkup());
  assert.ok(example > 0 && example < practice.indexOf('<ol class="aws-decisions">'));
  assert.doesNotMatch(practice, /<details[^>]*\sopen/);
  assert.ok(practice.includes(e(messaging.example.reference.url)));
  // Os quatro passos ficam numa lista ordenada, na ordem do raciocínio, cada um num parágrafo.
  const steps = messaging.example.steps.map(([title, text]) => practice.indexOf(`<li><p><strong>${e(title)}.</strong> ${e(text)}</p></li>`));
  assert.ok(steps.every((index, position) => index > example && (!position || index > steps[position - 1])), String(steps));
  assert.ok(practice.indexOf("<ol><li><p><strong>") > example);
  // Cenários: rádios em branco, rótulos em português, pistas depois das opções e antes do botão.
  assert.equal((page.match(/data-aws-decision-check=/g) ?? []).length, 2);
  assert.equal((page.match(/data-challenge-hints/g) ?? []).length, guardCount(messaging));
  for (const item of messaging.items) {
    const scenario = scenarioHtml(page, item.id);
    assert.equal((scenario.match(/type="radio"/g) ?? []).length, 3, item.id);
    assert.doesNotMatch(scenario, /checked|lang="en"/, item.id);
    for (const option of item.options) assert.ok(scenario.includes(`<span lang="pt-BR">${e(messaging.labels[option])}</span>`), item.id);
    const hints = scenario.indexOf(hintsMarkup(item.hints));
    assert.ok(hints > scenario.indexOf("</fieldset>") && hints < scenario.indexOf("data-aws-decision-check="), item.id);
    assert.ok(scenario.includes(`data-aws-decision-check="${messagingId}/${item.id}"`), item.id);
    assert.ok(scenario.includes(guardedCheck(messagingId, item)), item.id);
    // Nada do retorno no HTML inicial, nem a fonte do retorno, cujo título indicaria a resposta.
    for (const text of [item.explanation, ...Object.values(item.others), item.reference.label, item.reference.url])
      assert.ok(!page.includes(e(text)), `${item.id}: ${text}`);
  }
  assert.doesNotMatch(page, /A resposta é|Correto\.|Ainda não\./);
});

function decisionStub(chosen) {
  const listeners = [];
  const feedback = { dataset: {}, innerHTML: "", replaceChildren() { this.innerHTML = ""; } };
  const container = {
    chosen,
    querySelector(selector) {
      if (selector === ".aws-decision-feedback") return feedback;
      return selector === "input[type=radio]:checked" && this.chosen ? { value: this.chosen } : null;
    },
    addEventListener: (type, listener, options) => listeners.push({ type, listener, options }),
  };
  const check = (ref) => checkDecision({ dataset: { awsDecisionCheck: ref }, closest: () => container });
  const change = () => listeners.splice(0).forEach(({ listener }) => listener());
  return { feedback, container, listeners, check, change };
}

test("#237: verificar mostra o retorno com a fonte oficial, e trocar a opção o retira; as outras práticas não mudam", () => {
  const { labels, items } = messaging;
  const [receipts] = items;
  const ref = `${messagingId}/${receipts.id}`;
  const stub = decisionStub(null);
  stub.check(ref);
  assert.equal(stub.feedback.dataset.result, "empty");
  assert.equal(stub.feedback.innerHTML, "<p>Escolha um desenho antes de verificar.</p>");
  assert.deepEqual(stub.listeners.map(({ type, options }) => [type, options]), [["change", { once: true }]]);
  // A escolha errada vem primeiro: o retorno diz a resposta, explica e marca a escolha do aluno.
  stub.container.chosen = "topic";
  stub.change();
  assert.equal(stub.feedback.innerHTML, "");
  assert.equal(stub.feedback.dataset.result, undefined);
  stub.check(ref);
  assert.equal(stub.feedback.dataset.result, "incorrect");
  const label = (id) => `<span lang="pt-BR">${e(labels[id])}</span>`;
  assert.ok(stub.feedback.innerHTML.startsWith(`<p><strong>Ainda não.</strong> A resposta é ${label("queue")}. ${e(receipts.explanation)}</p>`));
  assert.ok(stub.feedback.innerHTML.includes(`<li><strong>Sua escolha, ${label("topic")}:</strong> ${e(receipts.others.topic)}</li>`));
  assert.ok(stub.feedback.innerHTML.includes(`<li><strong>${label("fanout")}:</strong> ${e(receipts.others.fanout)}</li>`));
  // A fonte oficial vem depois das alternativas, em nova aba.
  assert.ok(stub.feedback.innerHTML.includes(`</ul><p><a class="text-link aws-library-official" href="${e(receipts.reference.url)}" target="_blank" ` +
    `rel="noopener noreferrer" aria-label="${e(receipts.reference.label)} (abre em nova aba)">${e(receipts.reference.label)} <svg`));
  assert.ok(stub.feedback.innerHTML.endsWith("</a></p>"));
  assert.equal(stub.listeners.length, 1);
  // A troca retira o retorno; a nova verificação dá o acerto.
  stub.container.chosen = "queue";
  stub.change();
  assert.equal(stub.feedback.innerHTML, "");
  stub.check(ref);
  assert.equal(stub.feedback.dataset.result, "correct");
  assert.ok(stub.feedback.innerHTML.startsWith(`<p><strong>Correto.</strong> A resposta é ${label("queue")}.`));
  // O segundo cenário tem resposta própria e a sua fonte.
  const second = decisionStub("fanout");
  second.check(`${messagingId}/${items[1].id}`);
  assert.equal(second.feedback.dataset.result, "correct");
  assert.ok(second.feedback.innerHTML.includes(`href="${e(items[1].reference.url)}"`));
  // 7 Rs e criptografia: sem ouvir a troca, sem fonte no retorno e com rótulos em inglês, como antes.
  for (const [topicId, chosen] of [["estrategias-de-migracao", "retain"], ["criptografia", "sse-s3"]]) {
    const practice = decisionScenarios[topicId];
    const other = decisionStub(chosen);
    other.check(`${topicId}/${practice.items[0].id}`);
    assert.deepEqual(other.listeners, [], topicId);
    assert.ok(other.feedback.innerHTML.endsWith("</li></ul>"), topicId);
    assert.ok(other.feedback.innerHTML.includes('<span lang="en">'), topicId);
    assert.ok(!other.feedback.innerHTML.includes('lang="pt-BR"'), topicId);
  }
  // S3 continua retirando o retorno na troca.
  const storage = decisionStub(null);
  storage.check(`${storageId}/${decisionScenarios[storageId].items[0].id}`);
  assert.equal(storage.listeners.length, 1);
});

// A guarda do laboratório #327 tem testes próprios. Todo o restante da ficha, inclusive a V1, deve continuar idêntico.
const outsideLab = (html) => !html.includes("data-wa-case") ? html : html.replace(/<section [^>]*aria-labelledby="aws-library-foundation-explore"[^>]*>[\s\S]*?<\/section>/, "");

test("#237/#309: fora do laboratório, só as práticas guiadas da O8 (mensagens, criptografia, S3 e 7 Rs) dependem do valor da guarda", () => {
  for (const { id } of fundamentals) {
    const page = fundamentalsPage(certification, id, noFilters);
    const library = (value) => awsLibraryPage({ certification, foundation: id, study: fundamentalsModule, challengeHintsVisible: value });
    if (hintedIds.includes(id)) continue;
    assert.equal(fundamentalsPage(certification, id, noFilters, undefined, undefined, true), page, id);
    assert.equal(outsideLab(fundamentalsPage(certification, id, noFilters, undefined, undefined, false)), outsideLab(page), id);
    assert.equal(outsideLab(library(false)), outsideLab(library(true)), id);
    assert.doesNotMatch(outsideLab(page), /data-challenge-hints/, id);
  }
  for (const page of ["", "fundamento-inexistente"].map((id) => fundamentalsPage(certification, id, noFilters, undefined, undefined, false)))
    assert.doesNotMatch(page, /data-challenge-hints/);
  // Mensagens: com o valor falso, as pistas, o caso resolvido, a verificação e o retorno saem ocultos já na renderização;
  // o restante da página (situações e opções) é o mesmo.
  const visible = fundamentalsPage(certification, messagingId, noFilters);
  const hidden = fundamentalsPage(certification, messagingId, noFilters, undefined, undefined, false);
  assert.equal(fundamentalsPage(certification, messagingId, noFilters, undefined, undefined, true), visible);
  assert.equal((hidden.match(/data-challenge-hints hidden>/g) ?? []).length, guardCount(messaging));
  assert.equal((visible.match(/data-challenge-hints hidden/g) ?? []).length, 0);
  assert.equal(hidden.replaceAll("data-challenge-hints hidden>", "data-challenge-hints>"), visible);
  assert.ok(practiceHtml(hidden).includes(exampleMarkup(true)));
  for (const item of messaging.items) {
    assert.ok(scenarioHtml(hidden, item.id).includes(hintsMarkup(item.hints, true)), item.id);
    assert.ok(scenarioHtml(hidden, item.id).includes(guardedCheck(messagingId, item, true)), item.id);
    // As opções continuam à vista: o aluno lê o cenário, mas não verifica durante o exame.
    assert.equal((scenarioHtml(hidden, item.id).match(/type="radio"/g) ?? []).length, 3, item.id);
  }
  // A Biblioteca repassa o valor, e as pistas ficam dentro de .aws-library-page, onde refreshChallengeLinks as procura.
  for (const value of [true, false]) {
    const library = awsLibraryPage({ certification, foundation: messagingId, study: fundamentalsModule, challengeHintsVisible: value });
    assert.ok(library.startsWith('<div class="aws-library-page">'));
    assert.equal((library.match(/data-challenge-hints hidden>/g) ?? []).length, value ? 0 : guardCount(messaging));
    assert.equal((library.match(/data-challenge-hints/g) ?? []).length, guardCount(messaging));
  }
  assert.ok(awsLibraryPage({ certification, foundation: messagingId, study: fundamentalsModule }).includes("data-challenge-hints>"));
  // Criptografia (segunda fatia da O8): caso resolvido e, nos seis cenários, pistas, verificação e retorno, ocultos com o
  // valor falso, e o restante da página igual.
  const cryptoVisible = fundamentalsPage(certification, cryptoId, noFilters);
  const cryptoHidden = fundamentalsPage(certification, cryptoId, noFilters, undefined, undefined, false);
  assert.equal((cryptoHidden.match(/data-challenge-hints hidden>/g) ?? []).length, guardCount(crypto));
  for (const item of crypto.items) assert.ok(scenarioHtml(cryptoHidden, item.id).includes(guardedCheck(cryptoId, item, true)), item.id);
  assert.equal((cryptoVisible.match(/data-challenge-hints hidden/g) ?? []).length, 0);
  assert.equal(cryptoHidden.replaceAll("data-challenge-hints hidden>", "data-challenge-hints>"), cryptoVisible);
  // Classes do S3 e 7 Rs (terceira fatia): a mesma cobertura, com o restante da página igual.
  for (const [topicId, practice] of [[storageId, storage], [migrationId, migration]]) {
    const shown = fundamentalsPage(certification, topicId, noFilters);
    const guarded = fundamentalsPage(certification, topicId, noFilters, undefined, undefined, false);
    assert.equal((guarded.match(/data-challenge-hints hidden>/g) ?? []).length, guardCount(practice), topicId);
    for (const item of practice.items) assert.ok(guarded.includes(guardedCheck(topicId, item, true)), item.id);
    assert.equal((shown.match(/data-challenge-hints hidden/g) ?? []).length, 0, topicId);
    assert.equal(guarded.replaceAll("data-challenge-hints hidden>", "data-challenge-hints>"), shown, topicId);
  }
});

test("#237 (O8, fatia 2): criptografia tem caso resolvido fora das opções e duas pistas por cenário, sem nomear opção nem serviço", async () => {
  const { labels, items, example } = crypto;
  // A prática anterior fica igual: mesmos cenários, opções, respostas e retornos; o título continua "Pratique a escolha".
  assert.equal(crypto.title, "Pratique a escolha");
  assert.deepEqual(items.map(({ id, answer }) => [id, answer]), [
    ["sem-exigencia-de-chave", "sse-s3"], ["auditar-uso-da-chave", "sse-kms"], ["ilegivel-para-a-aws", "client-side"],
    ["trafego-sem-tls", "tls"], ["norma-de-camadas", "dsse-kms"], ["chave-fora-da-aws", "sse-c"],
  ]);
  // Situações, opções (e a ordem delas), respostas e retornos iguais aos da main cfd2f31c: só as pistas são novas.
  const { createHash } = await import("node:crypto");
  assert.equal(createHash("sha256").update(JSON.stringify(items.map(({ hints, ...rest }) => rest))).digest("hex"),
    "365781fc3734550d3cd946895c0c5d411861e6cb965dbb4322c891040d02df68");
  const names = /SSE|KMS|DSSE|TLS|HTTPS|S3|CloudTrail|Secrets Manager|Certificate Manager|ACM|CloudHSM|lado do cliente|Client-Side/;
  for (const { id, hints } of items) {
    assert.equal(hints.length, 2, id);
    for (const hint of hints) {
      assert.ok(hint.trim().length > 20, `${id}: ${hint}`);
      assert.doesNotMatch(hint, names, `${id}: ${hint}`);
      for (const label of Object.values(labels)) assert.ok(!hint.includes(label), `${id}: ${hint}`);
    }
    // A pista 1 é pergunta sobre a condição; a 2 enuncia o princípio.
    assert.match(hints[0], /\?$/, id);
    assert.doesNotMatch(hints[1], /\?$/, id);
  }
  // Parecer da Codex OP 5 (#237/7904133968): a pista não repete a propriedade que define a resposta (criptografia padrão
  // de todo objeto novo, sem custo) nem atribui ao serviço de chaves o registro das chamadas, que é do CloudTrail.
  const hintOf = (id) => items.find((item) => item.id === id).hints[1];
  assert.doesNotMatch(hintOf("sem-exigencia-de-chave"), /padrão|todo objeto|já aplica|sem custo/);
  assert.match(hintOf("sem-exigencia-de-chave"), /^Compare o que cada opção exige de configuração e custo/);
  assert.doesNotMatch(hintOf("auditar-uso-da-chave"), /serviço de chaves que regist|chaves registr/);
  assert.match(hintOf("auditar-uso-da-chave"), /política para definir quem a usa\. A auditoria precisa do registro das chamadas\.$/);
  // Caso resolvido: decide por um serviço que não é opção da prática, então não antecipa nenhum cenário.
  assert.equal(example.summary, "Ver um caso resolvido");
  assert.deepEqual(example.steps.map(([title]) => title), ["Leia a condição", "Elimine a opção plausível", "Compare o que sobra", "Decida"]);
  assert.ok(example.steps.at(-1)[1].startsWith("AWS Secrets Manager."));
  assert.ok(Object.values(labels).every((label) => !example.steps.at(-1)[1].startsWith(label)));
  assert.match(example.situation, /senha do banco de dados.*30 dias sem editar nem reimplantar/);
  assert.match(example.steps[1][1], /KMS.*gerencia chaves.*não guarda a senha/);
  assert.match(example.steps[2][1], /SSE-KMS.*continuaria manual/);
  assert.match(example.steps[3][1], /chave do KMS.*rotação automática/);
  assert.equal(example.reference.url, "https://docs.aws.amazon.com/secretsmanager/latest/userguide/rotating-secrets.html");
});

test("#237 (O8, fatia 2): a página de criptografia abre o caso resolvido só por ação e não mostra a resposta antes da verificação", () => {
  const page = fundamentalsPage(certification, cryptoId, noFilters);
  const practice = practiceHtml(page);
  const example = practice.indexOf(exampleMarkup());
  assert.ok(example > 0 && example < practice.indexOf('<ol class="aws-decisions">'));
  assert.doesNotMatch(practice, /<details[^>]*\sopen/);
  assert.ok(practice.includes(e(crypto.example.reference.url)));
  assert.equal((page.match(/data-challenge-hints/g) ?? []).length, guardCount(crypto));
  for (const item of crypto.items) {
    const scenario = scenarioHtml(page, item.id);
    assert.doesNotMatch(scenario, /checked/, item.id);
    const hints = scenario.indexOf(hintsMarkup(item.hints));
    assert.ok(hints > scenario.indexOf("</fieldset>") && hints < scenario.indexOf("data-aws-decision-check="), item.id);
    for (const text of [item.explanation, ...Object.values(item.others)]) assert.ok(!page.includes(e(text)), `${item.id}: ${text}`);
  }
  assert.doesNotMatch(page, /A resposta é|Correto\.|Ainda não\./);
});

test("#309: com a verificação oculta pela guarda, o botão não responde; as práticas sem caso resolvido nem pistas não mudam", () => {
  // A guarda oculta o bloco do botão; uma ativação programática não grava retorno nem registra a troca de opção.
  for (const [topicId, chosen] of [[messagingId, "queue"], [cryptoId, "sse-s3"], [storageId, "standard"], [migrationId, "retire"]]) {
    const ref = `${topicId}/${decisionScenarios[topicId].items[0].id}`;
    const blocked = decisionStub(chosen);
    checkDecision({ dataset: { awsDecisionCheck: ref }, parentElement: { hidden: true }, closest: () => blocked.container });
    assert.deepEqual([blocked.feedback.innerHTML, blocked.feedback.dataset, blocked.listeners], ["", {}, []], topicId);
    const open = decisionStub(chosen);
    checkDecision({ dataset: { awsDecisionCheck: ref }, parentElement: { hidden: false }, closest: () => open.container });
    assert.ok(open.feedback.dataset.result, topicId);
  }
  // Identidades e Well-Architected: botão e retorno direto no cenário, sem bloco da guarda, como antes.
  for (const topicId of ["identidades-e-permissoes", "well-architected"]) {
    const page = fundamentalsPage(certification, topicId, noFilters, undefined, undefined, false);
    assert.doesNotMatch(outsideLab(page), /<div data-challenge-hints/, topicId);
    assert.match(page, /<\/fieldset>\n {6}<button type="button" class="button secondary" data-aws-decision-check=/, topicId);
  }
});

// #237 (O8), terceira fatia: classes do S3 e estratégias de migração. O SHA-256 fixa situações, opções (e a ordem),
// respostas e retornos iguais aos da main 2c4e1b61: só as pistas são novas nos cenários.
const thirdSlice = [
  { topicId: storageId, practice: storage, items: "e00cc3fbadc765721126d1e869105a911cee12aed1cac51cd998d466e71fdc39",
    names: /S3|Glacier|Standard|Intelligent|Express|One Zone|Deep Archive|Instant|Flexible|Lifecycle|Expedited|Bulk|EC2/i },
  { topicId: migrationId, practice: migration, items: "1be476be0ec91192bda046c9542082b39835ef3e5e856df76820a3f9a5fe115b",
    names: /Retire|Retain|Rehost|Relocate|Repurchase|Replatform|Refactor|re-architect|SaaS|lift|EC2|RDS|MGN|DMS|AWS/i },
];

test("#237 (O8, fatia 3): S3 e 7 Rs ganham duas pistas por cenário, sem nomear opção nem serviço, e nada mais muda nos cenários", async () => {
  const { createHash } = await import("node:crypto");
  for (const { topicId, practice, items, names } of thirdSlice) {
    assert.equal(createHash("sha256").update(JSON.stringify(practice.items.map(({ hints, ...rest }) => rest))).digest("hex"), items, topicId);
    for (const { id, hints } of practice.items) {
      assert.equal(hints.length, 2, id);
      for (const hint of hints) {
        assert.ok(hint.trim().length > 20, `${id}: ${hint}`);
        assert.doesNotMatch(hint, names, `${id}: ${hint}`);
        for (const label of Object.values(practice.labels)) assert.ok(!hint.includes(label), `${id}: ${hint}`);
      }
      // A pista 1 é pergunta sobre a condição; a 2 enuncia o critério.
      assert.match(hints[0], /\?$/, id);
      assert.doesNotMatch(hints[1], /\?$/, id);
    }
  }
});

test("#237 (O8, fatia 3): o caso resolvido tem contexto, etapas com limites e fonte oficial, e não antecipa nenhum cenário", () => {
  for (const { topicId, practice } of thirdSlice) {
    const { summary, situation, steps, reference } = practice.example;
    assert.equal(summary, "Ver um caso resolvido", topicId);
    assert.match(situation, /fictícia/, topicId);
    assert.deepEqual(steps.map(([title]) => title), ["Leia a necessidade e as restrições", "Elimine a opção plausível",
      "Compare o que sobra", "Decida", "Pese limites e consequências"], topicId);
    assert.equal(new URL(reference.url).hostname, "docs.aws.amazon.com", topicId);
    // Contexto próprio: nenhuma situação de cenário é repetida no caso.
    const text = [situation, ...steps.map(([, step]) => step)].join(" ");
    for (const item of practice.items) assert.ok(!text.includes(item.situation) && !text.includes(item.explanation), item.id);
  }
  // S3: o caso decide pelo tempo de vida do objeto (expiração). Nenhum cenário pede apagar, então a decisão não se copia.
  const [, , , decide] = storage.example.steps;
  assert.match(decide[1], /regra de S3 Lifecycle que expira/);
  for (const item of storage.items) assert.doesNotMatch(item.situation, /apag|expir|exclu/i, item.id);
  // Fatos que o caso usa: mínimos de 128 KB e 30 dias no acesso infrequente; 90 e 180 dias no arquivo.
  assert.match(storage.example.steps[1][1], /mínimo 128 KB por objeto e 30 dias/);
  assert.match(storage.example.steps[2][1], /90 ou 180 dias.*menos de 128 KB não são monitorados/);
  // 7 Rs: a decisão é o passo anterior à escolha. Ela não termina em nenhuma estratégia, que seria gabarito de um cenário.
  for (const label of Object.values(migration.labels)) assert.ok(!migration.example.steps.some(([, step]) => step.includes(label)), label);
  assert.match(migration.example.steps[3][1], /^Fazer primeiro o inventário e o mapa de dependências/);
  // O serviço de descoberta citado no guia está fechado a novos clientes: o texto não o recomenda sem avisar.
  assert.match(migration.example.steps[4][1], /Application Discovery Service não aceita novos clientes/);
});

test("#237 (O8, fatia 3): as páginas trazem o caso fechado, as pistas aninhadas e nenhuma resposta antes da verificação", () => {
  for (const { topicId, practice } of thirdSlice) {
    const page = fundamentalsPage(certification, topicId, noFilters);
    const html = practiceHtml(page);
    const example = html.indexOf(exampleMarkup());
    assert.ok(example > 0 && example < html.indexOf('<ol class="aws-decisions">'), topicId);
    assert.ok(html.includes(e(practice.example.reference.url)), topicId);
    // Nem o caso nem as pistas abrem sozinhos. No S3, só o primeiro cenário da lista começa aberto, como antes.
    assert.doesNotMatch(html, /<details[^>]*(aws-library-deepen|data-challenge-hints)[^>]*\sopen/, topicId);
    assert.equal((html.match(/<details[^>]*\sopen/g) ?? []).length, topicId === storageId ? 1 : 0, topicId);
    assert.equal((page.match(/data-challenge-hints/g) ?? []).length, guardCount(practice), topicId);
    for (const item of practice.items) {
      const hints = page.indexOf(hintsMarkup(item.hints));
      assert.ok(hints > page.indexOf(`value="${item.options.at(-1)}"`, page.indexOf(`name="aws-decision-${topicId}-${item.id}"`))
        && hints < page.indexOf(`data-aws-decision-check="${topicId}/${item.id}"`), item.id);
      for (const text of [item.explanation, ...Object.values(item.others)]) assert.ok(!page.includes(e(text)), `${item.id}: ${text}`);
    }
    assert.doesNotMatch(page, /A resposta é|Correto\.|Ainda não\./, topicId);
  }
});

// app.js não roda em Node: o teste executa o trecho publicado (a expressão da renderização e challengeGuidanceVisible)
// com dependências de teste e a detecção real de exame ativo.
const appSource = readFileSync(new URL("../frontend/app.js", import.meta.url), "utf8");
const renderGuard = new Function("route", "challengeGuidanceVisible",
  `return (${appSource.match(/^\s*challengeHintsVisible: (.+),$/m)[1]});`);
const guidanceSource = appSource.match(/^function challengeGuidanceVisible\(certification, foundation\) \{\n[\s\S]*?\n\}$/m)[0];
const guidance = ({ userId, loaded, models }) => new Function("state", "learningSession", "practiceHandlers", "hasActiveChallengeExam",
  `${guidanceSource}\nreturn challengeGuidanceVisible;`)(
  { me: { userId } },
  () => ({ hasLoaded: (kind) => kind === "attempt" && loaded, now: () => Date.now() }),
  { studyPracticeModels: () => models },
  hasActiveChallengeExam,
);

test("#237: com exame ativo ou histórico em carga, as pistas saem ocultas na primeira renderização; sem exame e com histórico confirmado, visíveis", () => {
  const [exam] = practiceExamsFor("clf-c02", "easy");
  const active = freshPractice(exam.id);
  startPractice(active, { mode: "exam" }, Date.now() - 1000);
  const study = freshPractice(exam.id);
  startPractice(study, { mode: "study" }, Date.now() - 1000);
  const withExam = new Map([[exam.id, active]]);
  const withoutExam = new Map([[exam.id, study]]);
  const foundation = { certification, foundation: messagingId };
  const cases = [
    ["histórico em carga", { userId: "aluna", loaded: false, models: withoutExam }, false],
    ["exame ativo com histórico confirmado", { userId: "aluna", loaded: true, models: withExam }, false],
    ["sem exame e com histórico confirmado", { userId: "aluna", loaded: true, models: withoutExam }, true],
    ["exame ativo só neste navegador", { userId: "", loaded: false, models: withExam }, false],
    ["sem exame e sem sincronização", { userId: "", loaded: false, models: withoutExam }, true],
  ];
  for (const [name, account, expected] of cases) {
    const visible = renderGuard(foundation, guidance(account));
    assert.equal(visible, expected, name);
    const page = awsLibraryPage({ ...foundation, study: fundamentalsModule, challengeHintsVisible: visible });
    assert.equal((page.match(/data-challenge-hints hidden>/g) ?? []).length, expected ? 0 : guardCount(messaging), name);
  }
  // As rotas de desafio seguem a mesma guarda; o catálogo de fundamentos e as fichas de serviço não usam o valor.
  const blocked = () => false;
  assert.equal(renderGuard({ certification, challenge: "clf-integracao-aplicacoes" }, blocked), false);
  for (const route of [{ certification, foundation: "" }, { certification, service: certification.services[0] }, { certification }])
    assert.equal(renderGuard(route, blocked), true, JSON.stringify(Object.keys(route)));
  // A guarda por sincronização continua: refreshChallengeLinks procura as pistas na página e aplica a mesma regra.
  const refresh = appSource.match(/^function refreshChallengeLinks\([\s\S]*?\n\}$/m)[0];
  assert.match(refresh, /document\.querySelectorAll\("\.aws-library-page \[data-challenge-hints\]"\)/);
  assert.match(refresh, /hide\(hints, challengeGuidanceVisible\(route\.certification, route\.foundation\)\)/);
  // #309: o foco recolhido numa prática guiada vai para a opção marcada do cenário (ou a primeira), à vista.
  assert.match(refresh, /node\.closest\("\.aws-decision, \[data-wa-case\]"\) \|\| node\.nextElementSibling\?\.closest\("\.aws-decisions"\)/);
  assert.match(refresh, /const target = validate \|\| choice \|\| \$\("\.aws-library-page h1"\);/);
  assert.match(refresh, /if \(validate \|\| choice\) target\.scrollIntoView\(\{ block: "center", inline: "nearest" \}\);/);
});

// #274 (entregas 1 e 5): a seção estática dos tipos de política não muda rota, ID, mapeamento nem data do fundamento.
test("#274: identidades-e-permissoes mantém ID, rota, referências oficiais e data, e ganha a figura dos tipos de política", () => {
  const topic = getFundamental("identidades-e-permissoes");
  assert.equal(topic.id, "identidades-e-permissoes");
  assert.equal(resolveAwsLibraryRoute("clf-c02/fundamentos/identidades-e-permissoes").foundation, "identidades-e-permissoes");
  assert.ok(topic.references.length && topic.references.every(({ url }) => new URL(url).hostname === "docs.aws.amazon.com"));
  assert.equal(topic.visual.type, "table");
  assert.ok(topic.tasks.includes("2.3"));
});
