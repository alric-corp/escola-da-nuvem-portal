// Visual Learning Experience V4: ícones oficiais sem placa, semântica das conexões e arranjos estreitos.
// Sem navegador. A geometria dos arranjos estreitos também passa pelas verificações de tests/aws-visual.mjs.
import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";

globalThis.location = { hostname: "portal.test", search: "", href: "https://portal.test/", pathname: "/", origin: "https://portal.test" };
const { awsIconCatalog } = await import("../frontend/assets/aws-icons/catalog.js");
const { awsIconTile, awsIconVariants, iconThemeClass } = await import("../frontend/aws-library-icons.js");
const { flowIcon } = await import("../frontend/aws-visual-flows.js");
const { serviceDiagrams } = await import("../frontend/data/aws-library/diagrams/services.js");
const { comparisonBlueprints, comparisonGraph } = await import("../frontend/data/aws-library/diagrams/comparisons.js");
const { comparisons } = await import("../frontend/aws-comparisons/index.js");
const { arrangement, edgeKindNames, edgeKinds, undirectedKinds } = await import("../frontend/data/aws-library/diagrams/graph.js");
const { diagramFigure } = await import("../frontend/aws-library-diagrams.js");

const css = (file) => readFileSync(new URL(`../frontend/${file}`, import.meta.url), "utf8");
const images = (html) => [...html.matchAll(/<img\b[^>]*>/g)].map(([tag]) => ({
  src: tag.match(/src="([^"]+)"/)[1], className: tag.match(/class="([^"]+)"/)?.[1] ?? "",
}));

function graphs() {
  const list = [];
  const seen = new Set();
  for (const [slug, graph] of Object.entries(serviceDiagrams)) {
    if (seen.has(graph)) continue;
    seen.add(graph);
    list.push({ graph, name: slug });
  }
  for (const id of Object.keys(comparisonBlueprints)) {
    list.push({ graph: comparisonGraph(id, comparisons.find((item) => item.id === id).participants), name: `comparação ${id}` });
  }
  return list;
}
const edge = (graph, from, to) => graph.edges.filter((item) => item.from === from && item.to === to);
const kindOf = (graph, from, to) => {
  const found = edge(graph, from, to);
  assert.equal(found.length, 1, `${graph.title}: ${from}→${to}`);
  return found[0].kind || "default";
};

test("ícones oficiais sem placa: a variante Dark substitui os glifos escuros e os demais usam o arquivo único", () => {
  const dark = new Set(Object.keys(awsIconCatalog["resources-dark"]));
  assert.ok(dark.size >= 8);
  for (const id of Object.keys(awsIconCatalog.resources)) {
    const found = images(awsIconTile("resources", id));
    if (dark.has(id)) {
      assert.deepEqual(found.map(({ className }) => className), [iconThemeClass.light, iconThemeClass.dark], id);
      assert.match(found[0].src, new RegExp(`/assets/aws-icons/resources/${id}\\.svg$`));
      assert.match(found[1].src, new RegExp(`/assets/aws-icons/resources-dark/${id}\\.svg$`));
    } else {
      assert.equal(found.length, 1, id);
      assert.equal(found[0].className, "", id);
    }
  }
  for (const id of ["ec2", "lambda", "s3"]) assert.equal(images(awsIconTile("services", id)).length, 1, id);
  for (const id of Object.keys(awsIconCatalog.categories)) assert.equal(images(awsIconTile("categories", id)).length, 1, id);
  // Placas, fluxos e diagramas resolvem as variantes pela mesma função.
  assert.deepEqual(awsIconVariants("resources", "users").dark, awsIconVariants("resources", "users").dark);
  assert.deepEqual(images(flowIcon("resources/users")).map(({ className }) => className), [iconThemeClass.light, iconThemeClass.dark]);
  const figure = diagramFigure(serviceDiagrams.ec2, "ec2");
  assert.match(figure, new RegExp(`<image class="aws-svg-icon ${iconThemeClass.dark}" href="[^"]+/resources-dark/users\\.svg"`));
  assert.equal(awsIconTile("concept", "inexistente").includes('data-aws-icon="neutral"'), true);
});

test("ícones oficiais sem placa: nenhum fundo, filtro ou recoloração sobre os ícones AWS", () => {
  const library = css("aws-library.css");
  const tile = library.match(/\n\.aws-icon-tile \{([^}]*)\}/)[1];
  assert.doesNotMatch(tile, /background/);
  const sheets = ["aws-library.css", "aws-visual.css", "aws-challenges.css", "aws-flashcards.css", "aws-learning.css", "study-journey.css", "styles.css"];
  for (const file of sheets) {
    const text = css(file);
    assert.doesNotMatch(text, /--icon-tile-bg/, file);
    for (const [, selector, body] of text.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      if (!/aws-icon|aws-svg-icon|aws-flow-figure|aws-concept-icon/.test(selector)) continue;
      assert.doesNotMatch(body, /(^|[;\s])filter\s*:/, `${file}: ${selector.trim()}`);
      if (/aws-icon-tile(?!\[data-aws-icon="neutral"\])/.test(selector) && !/data-aws-icon="neutral"/.test(selector)) {
        assert.doesNotMatch(body, /background(-color)?\s*:\s*(#fff|white|#ffffff)/i, `${file}: ${selector.trim()}`);
      }
    }
  }
  // Uma única regra de tema decide a variante visível em placas, fluxos e diagramas.
  const rules = sheets.flatMap((file) => [...css(file).matchAll(/[^{}]*\.aws-icon-(?:light|dark)[^{}]*\{[^}]*\}/g)].map(([rule]) => `${file}: ${rule.trim()}`));
  assert.equal(rules.length, 1, rules.join("\n"));
  assert.match(rules[0], /:root:not\(\[data-theme="dark"\]\) \.aws-icon-dark,\s*:root\[data-theme="dark"\] \.aws-icon-light \{ display: none !important; \}/);
});

test("semântica das conexões: tipos conhecidos, traço contínuo com um só significado e legenda gerada dos tipos usados", () => {
  for (const { graph, name } of graphs()) {
    const used = new Set(graph.edges.map(({ kind }) => kind || "default"));
    for (const kind of used) assert.ok(Object.hasOwn(edgeKinds, kind), `${name}: ${kind}`);
    assert.ok(!(used.has("default") && used.has("sync")), `${name}: "default" e "sync" juntos`);
    const figure = diagramFigure(graph, name.replace(/\W+/g, "-"));
    const legend = [...figure.matchAll(/<li data-edge-kind="([a-z]+)">/g)].map(([, kind]) => kind);
    assert.deepEqual(new Set(legend), used, name);
    for (const kind of used) assert.match(figure, new RegExp(edgeKinds[kind].replace(/[()]/g, "\\$&")), name);
    // A descrição textual nomeia o tipo de cada conexão.
    const description = figure.slice(figure.indexOf('class="aws-diagram-description"'));
    for (const item of graph.edges) assert.ok(description.includes(`(${edgeKindNames[item.kind || "default"]})`), `${name}: ${item.from}→${item.to}`);
    if (graph.export) continue;
    // Associação e caminho bloqueado não têm ponta; tráfego de rede, resposta e mensagem assíncrona usam a ponta aberta.
    const canvas = figure.slice(figure.indexOf('<svg class="aws-diagram-canvas"'), figure.indexOf("</svg>"));
    for (const [, kind, body] of canvas.matchAll(/<g class="aws-svg-connector" data-edge="([a-z]+)"[^>]*>(.*?)<\/g>/gs)) {
      if (undirectedKinds.has(kind)) assert.doesNotMatch(body, /marker-/, `${name}: ${kind}`);
      else assert.match(body, new RegExp(`marker-end="url\\(#[^)]+-${["traffic", "return", "async"].includes(kind) ? "open" : "arrow"}\\)"`), `${name}: ${kind}`);
      if (kind === "blocked") assert.match(body, /aws-svg-blocked-mark/);
      if (kind === "replication") assert.match(body, /aws-svg-connector-rail.*aws-svg-connector-core/s);
    }
  }
});

test("sentido das comunicações nos cenários revisados", () => {
  const lambda = serviceDiagrams.lambda;
  assert.equal(kindOf(lambda, "client", "api"), "sync");
  assert.equal(kindOf(lambda, "api", "lambda"), "sync");
  // A resposta preserva a relação entre a função, o gateway e o cliente.
  assert.equal(kindOf(lambda, "lambda", "api"), "return");
  assert.equal(kindOf(lambda, "api", "client"), "return");
  assert.equal(edge(lambda, "lambda", "client").length, 0);
  assert.equal(serviceDiagrams["api-gateway"], lambda);

  const fanout = serviceDiagrams.sqs;
  assert.equal(serviceDiagrams.sns, fanout);
  assert.equal(kindOf(fanout, "producer", "topic"), "event");
  assert.equal(kindOf(fanout, "topic", "orders"), "event");
  assert.equal(kindOf(fanout, "topic", "audit"), "event");
  // O mapeamento de origem de eventos consulta a fila; as mensagens seguem em lotes até a função.
  assert.equal(kindOf(fanout, "worker", "orders"), "poll");
  assert.equal(kindOf(fanout, "orders", "worker"), "async");
  assert.equal(kindOf(fanout, "orders", "dlq"), "async");
  const lanes = comparisonGraph("mensageria-e-eventos", comparisons.find(({ id }) => id === "mensageria-e-eventos").participants);
  assert.equal(kindOf(lanes, "sqs-lambda", "sqs-queue"), "poll");
  assert.equal(kindOf(lanes, "sqs-queue", "sqs-lambda"), "async");
  assert.equal(kindOf(lanes, "sns-sns", "sns-queue"), "event");
  assert.equal(kindOf(lanes, "step-functions-step-functions", "step-functions-lambda"), "sync");
  assert.equal(kindOf(serviceDiagrams.kinesis, "consumer", "stream"), "poll");
  assert.equal(kindOf(serviceDiagrams.kinesis, "stream", "consumer"), "async");

  assert.deepEqual(new Set(serviceDiagrams.eventbridge.edges.map(({ kind }) => kind)), new Set(["event"]));

  // EC2: o internet gateway encaminha o tráfego; o ALB e a aplicação fazem chamadas de aplicação.
  const ec2 = serviceDiagrams.ec2;
  for (const [from, to] of [["users", "igw"], ["igw", "alb-a"], ["igw", "alb-b"]]) assert.equal(kindOf(ec2, from, to), "traffic");
  for (const [from, to] of [["alb-a", "web-a"], ["alb-b", "web-b"], ["web-a", "primary"], ["web-b", "primary"]]) assert.equal(kindOf(ec2, from, to), "sync");
  assert.equal(kindOf(ec2, "primary", "standby"), "replication");
  assert.equal(kindOf(serviceDiagrams.rds, "app", "primary"), "sync");
  assert.equal(kindOf(serviceDiagrams.rds, "primary", "standby"), "replication");

  const vpc = serviceDiagrams.vpc;
  for (const [from, to] of [["ec2-a", "nat-a"], ["ec2-b", "nat-b"], ["nat-a", "igw"], ["nat-b", "igw"], ["igw", "internet"]]) assert.equal(kindOf(vpc, from, to), "traffic");
  assert.equal(kindOf(vpc, "nat-a", "ec2-a"), "return");
  assert.equal(kindOf(vpc, "nat-b", "ec2-b"), "return");
  assert.equal(kindOf(vpc, "internet", "ec2-a"), "blocked");

  // O Route 53 consulta a saúde do alvo; o resolvedor devolve a resposta ao navegador.
  const dns = serviceDiagrams["route-53"];
  assert.equal(kindOf(dns, "dns", "primary"), "poll");
  assert.equal(edge(dns, "primary", "dns").length, 0);
  assert.equal(kindOf(dns, "dns", "resolver"), "return");
  assert.equal(kindOf(dns, "resolver", "browser"), "return");

  // O segredo volta pelo endpoint de interface, sem atalho direto à aplicação.
  const privatelink = serviceDiagrams.privatelink;
  assert.equal(kindOf(privatelink, "app", "endpoint"), "traffic");
  assert.equal(kindOf(privatelink, "endpoint", "secrets"), "traffic");
  assert.equal(kindOf(privatelink, "secrets", "endpoint"), "return");
  assert.equal(kindOf(privatelink, "endpoint", "app"), "return");
  assert.equal(edge(privatelink, "secrets", "app").length, 0);

  const waf = serviceDiagrams.waf;
  assert.deepEqual(edge(waf, "distribution", "origin").map(({ kind }) => kind).sort(), ["blocked", "sync"]);
  assert.equal(kindOf(waf, "waf", "distribution"), "assoc");

  // Textract continua: a aplicação chama AnalyzeExpense e recebe os campos; nenhum evento parte do objeto.
  const textract = serviceDiagrams.textract;
  assert.equal(kindOf(textract, "extract", "app"), "return");
  assert.ok(!textract.edges.some(({ kind }) => kind === "event"));
  assert.equal(kindOf(serviceDiagrams.s3, "bucket", "object"), "assoc");
});

test("arranjos estreitos dos cinco diagramas prioritários: mesma topologia, só posições diferentes", () => {
  const semantic = (graph) => ({
    nodes: graph.nodes.map(({ id, icon, title, subtitle }) => [id, icon.join("/"), title, subtitle || ""]),
    edges: graph.edges.map(({ from, to, label, kind, step, both }) => [from, to, label || "", kind || "default", step ?? null, Boolean(both)]),
    groups: (graph.groups ?? []).map(({ id, kind, title, members, overlay }) => [id, kind, title, members.join(), Boolean(overlay)]),
    lesson: graph.lesson ?? null, focus: graph.focus ?? null, title: graph.title, summary: graph.summary,
  });
  const priority = ["ec2", "vpc", "sqs", "lambda", "s3"];
  for (const slug of priority) {
    const graph = serviceDiagrams[slug];
    const narrow = graph.arrangements?.narrow;
    assert.ok(narrow, slug);
    assert.deepEqual(semantic(narrow), semantic(graph), slug);
    // Cabe na largura do celular com no máximo 8% de redução em 320 px (o desenho ocupa a coluna inteira).
    assert.ok(narrow.size[0] <= 344, `${slug}: ${narrow.size[0]} px`);
    assert.equal(narrow.export, undefined);
    const figure = diagramFigure(graph, slug);
    assert.match(figure, /data-arrangements="wide narrow"/);
    assert.match(figure, new RegExp(`id="aws-diagram-${slug}-narrow-arrow"`));
    const narrowCanvas = figure.slice(figure.indexOf('class="aws-diagram-narrow"'));
    for (const item of graph.edges.filter(({ step }) => step && !graph.export)) {
      assert.match(narrowCanvas, new RegExp(`data-steps="${item.step}"`), `${slug}: etapa ${item.step}`);
    }
  }
  // O arranjo declara só posição: um nó sem posição ou uma conexão desconhecida é erro de modelo.
  const spec = { title: "Teste", nodes: serviceDiagrams.s3.nodes.map((item) => ({ ...item })), edges: [], layouts: { narrow: { nodes: {} } } };
  assert.throws(() => arrangement(spec, "narrow"), /sem posição/);
  const withEdges = { ...spec, edges: [{ from: "app", to: "s3", label: "" }], layouts: { narrow: { nodes: Object.fromEntries(spec.nodes.map(({ id }) => [id, [0, 0]])), edges: { "s3>app": {} } } } };
  assert.throws(() => arrangement(withEdges, "narrow"), /conexão desconhecida/);
  // Os demais diagramas continuam com o arranjo amplo, a ampliação e a rolagem local.
  const others = Object.entries(serviceDiagrams).filter(([slug, graph]) => !priority.includes(slug) && graph.arrangements);
  assert.deepEqual(others.map(([slug]) => slug).filter((slug) => !["auto-scaling", "api-gateway", "sns"].includes(slug)), []);
});

test("preservação do conteúdo: fundamentos e comparações reorganizados mantêm todo o texto editorial", async () => {
  const { awsLibraryCertifications } = await import("../frontend/data/aws-library/index.js");
  const { fundamentals } = await import("../frontend/data/aws-library/clf-c02/fundamentals/index.js");
  const { fundamentalsPage } = await import("../frontend/pages/aws-fundamentals.js");
  const { comparisonsPage } = await import("../frontend/pages/aws-comparisons.js");
  const certification = awsLibraryCertifications.find(({ id }) => id === "clf-c02");
  const escape = (value) => String(value).replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  for (const topic of fundamentals) {
    const html = fundamentalsPage(certification, topic.id, { query: "", domain: "" });
    const texts = [topic.title, topic.summary, ...topic.explanation, ...topic.how, topic.example, ...topic.comparisons, ...topic.pitfalls,
      topic.keywords.join(" · "), ...(topic.analogy ? [topic.analogy] : []), ...topic.references.map(({ label }) => label)];
    if (topic.visual.type === "table") texts.push(...topic.visual.rows.flat());
    else texts.push(...topic.visual.steps);
    for (const text of texts) assert.ok(html.includes(escape(text)), `${topic.id}: ${text}`);
    // Para a prova reúne os três blocos sem mudar os endereços diretos.
    for (const id of ["foundation-comparisons", "foundation-keywords", "foundation-pitfalls"]) assert.match(html, new RegExp(`<h3 id="aws-library-${id}"`));
    assert.ok(html.indexOf('id="aws-library-foundation-explanation"') < html.indexOf('id="aws-library-foundation-how"'));
    if (topic.visual) assert.ok(html.indexOf('id="aws-library-foundation-visual"') < html.indexOf('id="aws-library-foundation-how"'), topic.id);
  }
  for (const group of comparisons) {
    const html = comparisonsPage(certification, group.id, group.participants.slice(0, 4).map(({ id }) => id), {});
    for (const item of group.participants.slice(0, 4)) {
      // #189 (6b): com `practiceAt`, a prática fica na ficha do fundamento, e o Comparador não repete os cenários do grupo.
      const scenario = group.practiceAt ? [] : [item.scenario.situation, item.scenario.reason];
      for (const text of [item.label, item.when, item.limits, ...item.values, ...scenario, ...(item.flow ?? [])]) {
        assert.ok(html.includes(escape(text)), `${group.id}/${item.id}: ${text}`);
      }
    }
    for (const dimension of group.dimensions) assert.ok(html.includes(escape(dimension)), `${group.id}: ${dimension}`);
    // A seção que repetia as trilhas deixa de existir quando há raias; as etapas ficam em cada raia.
    if (comparisonBlueprints[group.id]) {
      assert.doesNotMatch(html, /Etapas dos fluxos/);
      assert.equal((html.match(/class="aws-compare-lane"/g) ?? []).length, Math.min(4, group.participants.length));
    }
  }
});

test("matriz de responsabilidade compartilhada: notas nas células que dependem da modalidade e tabela detalhada intacta", async () => {
  const { conceptVisual } = await import("../frontend/aws-visual-concepts.js");
  const { conceptVisuals } = await import("../frontend/data/aws-library/visual/concepts.js");
  const matrix = conceptVisuals["responsabilidade-compartilhada"];
  assert.deepEqual(Object.keys(matrix.notes), ["2:1", "2:2"]);
  // O cliente responde pelo código da própria aplicação, não pelo código interno de um serviço como o S3.
  assert.equal(matrix.rows[1][0], "Código da aplicação e configurações do cliente");
  assert.doesNotMatch(JSON.stringify(conceptVisuals), /Código e configuração do serviço/);
  assert.equal(matrix.rows[2][0], "Sistema operacional e plataforma");
  assert.deepEqual([matrix.columns[1][0], matrix.columns[2][0]], ["Amazon RDS padrão", "AWS Lambda"]);
  const html = conceptVisual("responsabilidade-compartilhada");
  assert.equal((html.match(/class="aws-concept-note-mark"/g) ?? []).length, 2);
  assert.match(html, /imagem de contêiner, o cliente mantém o sistema e o runtime/);
  assert.match(html, /O cliente escolhe a janela de manutenção/);
});

test("descrição textual gerada do modelo, única por diagrama e com o tipo de cada conexão (achado A-30)", () => {
  const seen = new Map();
  for (const { graph, name } of graphs()) {
    const figure = diagramFigure(graph, name.replace(/\W+/g, "-"));
    const description = figure.slice(figure.indexOf('<details class="aws-diagram-description">'), figure.indexOf("</details>", figure.indexOf('<details class="aws-diagram-description">')));
    const items = [...description.matchAll(/<li>(.*?)<\/li>/gs)].map(([, item]) => item);
    assert.ok(items.length >= graph.edges.length, name);
    const key = items.slice(0, graph.edges.length).join("|");
    assert.ok(!seen.has(key), `${name} repete a descrição de ${seen.get(key)}`);
    seen.set(key, name);
  }
});

test("redes: gateways, NAT, VPN, Direct Connect, Transit Gateway, endpoints e Global Accelerator encaminham tráfego", () => {
  const network = new Set(["internet-gateway", "nat-gateway", "vpn-gateway", "vpn-connection", "direct-connect", "transit-gateway",
    "site-to-site-vpn", "privatelink", "global-accelerator", "vpc-peering"]);
  let checked = 0;
  for (const { graph, name } of graphs()) {
    const icons = new Map(graph.nodes.map(({ id, icon }) => [id, icon[1]]));
    for (const item of graph.edges) {
      if (!network.has(icons.get(item.from)) && !network.has(icons.get(item.to))) continue;
      checked++;
      // Pelos componentes de rede passam tráfego, respostas ou caminhos bloqueados; nunca uma chamada de aplicação.
      assert.ok(["traffic", "return", "blocked"].includes(item.kind), `${name}: ${item.from}→${item.to} (${item.kind || "default"})`);
    }
  }
  assert.ok(checked >= 30, String(checked));
  assert.equal(edgeKinds.traffic, "Encaminhamento de tráfego de rede: os pacotes seguem a rota");
  assert.doesNotMatch(edgeKinds.return, /chamada/);
  assert.doesNotMatch(edgeKinds.default, /tráfego/);
  const vpc = diagramFigure(serviceDiagrams.vpc, "vpc");
  assert.match(vpc, /<li data-edge-kind="traffic">/);
  assert.doesNotMatch(vpc, /<li data-edge-kind="sync">/);
});

test("LIB-01: a diferença entre Compute Savings Plans e EC2 Instance Savings Plans fica na camada essencial", async () => {
  const { awsLibraryCertifications } = await import("../frontend/data/aws-library/index.js");
  const { fundamentals } = await import("../frontend/data/aws-library/clf-c02/fundamentals/index.js");
  const { fundamentalsPage } = await import("../frontend/pages/aws-fundamentals.js");
  const certification = awsLibraryCertifications.find(({ id }) => id === "clf-c02");
  const topic = fundamentals.find(({ id }) => id === "modelos-de-compra");
  const html = fundamentalsPage(certification, "modelos-de-compra", { query: "", domain: "" });
  const [essential, advanced] = html.split('<details class="aws-library-deepen">');
  const savings = topic.explanation.find((text) => text.includes("Compute Savings Plans"));
  assert.match(savings, /EC2 Instance Savings Plans vinculam uma família EC2 a uma Região/);
  assert.ok(essential.includes(savings));
  assert.ok(advanced.includes(topic.explanation.find((text) => text.startsWith("Reserved Instances"))));
  assert.match(advanced, /^<summary>Aprofundar: regras das Reserved Instances<\/summary>/);
});
