// Teto da SCP (#277, entregas E1 a E4): conteúdo, rótulos compartilhados, resolução do teto no caminho e HTML do
// renderizador estático na Biblioteca. A suíte de navegador exercita o acesso pela interface.
import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { organizationTree, pathTo } from "../frontend/data/aws-library/visual/organization-tree.js";

globalThis.location = { hostname: "portal.test", search: "", href: "https://portal.test/" };
const data = await import("../frontend/data/aws-library/visual/scp-ceiling.js");
const { scpCeilingExplorer } = await import("../frontend/aws-scp-ceiling.js");
const {
  scpAttachments, scpAttachmentsDenyDynamodb, scpCore, scpIntersection, scpMatrix, scpModel, scpOutcomeLabel, scpOutcomeLabels,
  scpReviewedAt, scpScenario, scpScenarios, scpScope, scpScopeCases, scpSourceRefs, scpSources, scpTruthTable, resolveScpCeiling,
} = data;

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const html = scpCeilingExplorer();
// Blocos de texto do HTML, sem marcação: cada parágrafo, item, célula e título é uma linha.
const blocks = html.replace(/<\/(?:p|li|dd|dt|td|th|h\d|summary|caption|figcaption)>/g, "\n").replace(/<[^>]+>/g, "")
  .replace(/&(?:amp|lt|gt|quot|#39);/g, (entity) => ({ "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'" })[entity])
  .split("\n").map((line) => line.replace(/\s+/g, " ").trim()).filter(Boolean);
const text = blocks.join("\n");

function strings(value, found = []) {
  if (typeof value === "string") found.push(value);
  else if (Array.isArray(value)) value.forEach((item) => strings(item, found));
  else if (value && typeof value === "object") Object.values(value).forEach((item) => strings(item, found));
  return found;
}
const contentData = { scpCore, scpIntersection, scpMatrix, scpModel, scpScenario, scpScenarios, scpScope, scpScopeCases, scpTruthTable, scpOutcomeLabels };
const dataStrings = strings(contentData);

test("CT-01: a matriz, a explicação e o cenário dizem que a SCP não concede permissões", () => {
  assert.match(scpCore.intro, /não concede permissões/);
  assert.match(scpCore.notGrant, /^A SCP não concede permissões\./);
  assert.match(text, /A SCP não concede permissões\. Ela define as permissões máximas disponíveis/);
  assert.match(scpCore.outside, /A concessão do IAM não ultrapassa o teto da SCP/);
  assert.match(scpScenarios[1].reason, /a SCP não concede/);
});

test("CT-02 e CT-03: nenhum texto diz que a SCP concede, nem que a ausência de SCP concede acesso", () => {
  const grants = /\bSCPs?\s+(?:concede|concedem|autoriza|autorizam|libera|liberam|dá permissão|dão permissão)/i;
  const absence = /(?:sem|ausência d[ae])\s+(?:uma\s+)?SCP/i;
  for (const value of [...dataStrings, ...blocks]) {
    assert.doesNotMatch(value, grants, value);
    assert.doesNotMatch(value, absence, value);
  }
  assert.match(scpTruthTable[0].text, /A SCP não concedeu nada: só não bloqueou/);
});

test("CT-04: o escopo traz os casos X1 a X5 com as fontes da conta de gerenciamento, do usuário raiz, das roles vinculadas e da FullAWSAccess", () => {
  assert.deepEqual(scpScopeCases.map(({ id }) => id), ["X1", "X2", "X3", "X4", "X5"]);
  assert.deepEqual(scpScopeCases.filter(({ input }) => input === null).map(({ id }) => id), ["X3", "X5"]);
  assert.match(scpScopeCases[0].text, /A SCP não se aplica à conta de gerenciamento/);
  assert.match(scpScopeCases[1].text, /^A SCP não se aplica à conta de gerenciamento, e nada concede a ação\./);
  assert.doesNotMatch(scpScopeCases[1].text, /Sem SCP, nada é concedido/);
  assert.match(scpScopeCases[2].text, /limita também o usuário raiz de uma conta-membro/);
  assert.match(scpScopeCases[4].who, /^Role vinculada a serviço \(service-linked role\)$/);
  assert.match(scpScopeCases[3].text, /A FullAWSAccess inclui todas as ações/);
  assert.match(scpScopeCases[3].text, /a identidade ainda precisa de uma política que conceda a ação/i);
  const rules = scpScope.rules.join(" ");
  assert.match(rules, /conta de gerenciamento não é afetada/);
  assert.match(rules, /usuário raiz de uma conta-membro é afetado/);
  assert.match(rules, /Enterprise Support/);
  assert.match(rules, /permissões associadas à própria role vinculada a serviço \(service-linked role\) ficam fora do alcance da SCP/);
  assert.match(scpScopeCases[4].text, /permissões associadas à própria role vinculada a serviço/);
  assert.match(rules, /todos os recursos habilitados/);
  assert.match(rules, /mesmo que a FullAWSAccess permita tudo/);
  for (const id of ["X1", "X2", "X3", "X4", "X5"]) assert.ok(scpSourceRefs[id].includes("S1"), id);
  assert.ok(scpSourceRefs.X3.includes("S9"));
  assert.match(scpScope.member, /pertence a uma organização por vez/);
  assert.match(html, /<details class="aws-library-deepen aws-scp-scope">\s*<summary>Aprofundamento:/);
});

test("CT-05: a delimitação do modelo vem antes do primeiro resultado e lista o que fica fora", () => {
  assert.match(scpCore.intro, /Neste modelo/);
  assert.ok(text.indexOf("Neste modelo") >= 0);
  assert.ok(text.indexOf("Neste modelo") < text.indexOf("Permitido"));
  assert.equal(scpModel.outOfModel.length, 5);
  const outside = scpModel.outOfModel.join(" ");
  const scopeStart = html.indexOf('<details class="aws-library-deepen aws-scp-scope">');
  assert.ok(scopeStart >= 0);
  assert.doesNotMatch(html.slice(0, scopeStart), /Ficam fora do modelo/);
  const scope = html.slice(scopeStart).split("</details>")[0];
  assert.match(scope, /Ficam fora do modelo/);
  for (const term of [/baseadas em recurso/, /permissions boundary/, /de sessão/, /Resource Control Policies/, /fora da organização/]) {
    assert.match(outside, term);
    assert.match(scope, term);
  }
  assert.match(scpModel.intro, /A avaliação real da AWS considera outros tipos de política/);
});

test("CT-06: os termos seguem o glossário e nenhuma frase sobre SCP usa 'limite de permissões'", () => {
  for (const value of [...dataStrings, ...blocks]) {
    if (/\bSCPs?\b|\bteto\b/.test(value)) assert.doesNotMatch(value, /limites? de permiss/i, value);
  }
  assert.doesNotMatch(text, /role do IAM/);
  assert.doesNotMatch(text, /usuário root/i);
  assert.doesNotMatch(text, /usuário-raiz/i);
  assert.match(text, /role IAM/);
  assert.match(text, /teto da SCP/);
  assert.match(text, /política baseada em identidade/);
  assert.match(text, /negação implícita/);
  assert.match(text, /negação explícita/);
});

test("CT-07: na primeira ocorrência de cada tela aparecem o nome oficial em inglês e a sigla", () => {
  const first = (term, full, offset) => {
    assert.ok(text.includes(full), full);
    assert.equal(text.indexOf(term), text.indexOf(full) + offset, term);
  };
  first("SCP", "(Service Control Policy, SCP)", "(Service Control Policy, ".length);
  first("IAM", "Identity and Access Management (IAM)", "Identity and Access Management (".length);
  first("Amazon S3", "Amazon Simple Storage Service (Amazon S3)", "Amazon Simple Storage Service (".length);
  first("Amazon EC2", "Amazon Elastic Compute Cloud (Amazon EC2)", "Amazon Elastic Compute Cloud (".length);
  assert.ok(text.indexOf("Amazon CloudWatch") > 0);
  // O usuário raiz entra com "(root user)" só na primeira ocorrência da tela, e a segunda chamada respeita a tela que já o apresentou.
  assert.equal([...html.matchAll(/usuário raiz \(<span lang="en">root user<\/span>\)/gi)].length, 1);
  assert.ok(html.search(/usuário raiz/i) === html.search(/usuário raiz \(<span lang="en">root user<\/span>\)/i));
  assert.doesNotMatch(scpCeilingExplorer({ rootTermIntroduced: true }), /root user/);
  assert.match(html, /<span lang="en">service-linked role<\/span>/);
  assert.match(html, /<span lang="en">Deny<\/span>/);
});

test("CT-08: sem JSON de política, ARN, id de conta, e-mail, comando ou credencial", () => {
  for (const value of [...dataStrings, ...blocks]) {
    assert.doesNotMatch(value, /arn:aws|\b\d{12}\b|@|\baws\s+(?:s3|iam|ec2|organizations)\s+[a-z-]+|"Effect"|"Statement"|AKIA[0-9A-Z]{8}|password|senha|segredo|token/, value);
    assert.doesNotMatch(value, /[{}]/, value);
  }
});

test("CT-09: cada item tem fonte oficial e a data de verificação segue o padrão existente", () => {
  assert.match(scpReviewedAt, /^\d{4}-\d{2}-\d{2}$/);
  const reviewedDate = scpReviewedAt.split("-").reverse().join("/");
  assert.ok(text.includes(`Fatos conferidos na documentação oficial em ${reviewedDate}`));
  for (const { id, url } of scpSources) assert.match(url, /^https:\/\/docs\.aws\.amazon\.com\//, id);
  const known = new Set(scpSources.map(({ id }) => id));
  for (const [key, ids] of Object.entries(scpSourceRefs)) {
    assert.ok(ids.length > 0, key);
    for (const id of ids) assert.ok(known.has(id), `${key}: ${id}`);
  }
  const needing = [...scpScenarios.map(({ id }) => id), ...scpTruthTable.map(({ id }) => id), ...scpScopeCases.map(({ id }) => id), "core", "matrix", "intersection", "scope"];
  for (const key of needing) assert.ok(scpSourceRefs[key], key);
  // Cada bloco de conteúdo mostra a linha de fontes com links oficiais.
  assert.ok([...html.matchAll(/class="aws-scp-sources"/g)].length >= 7);
  assert.ok([...html.matchAll(/target="_blank" rel="noopener noreferrer"/g)].length >= 14);
});

test("CT-10: o conteúdo não contradiz as frases existentes sobre SCP (R3, R7, R9 e R10)", () => {
  assert.match(read("frontend/data/aws-library/clf-c02/fundamentals/domain-2.js"), /Uma política de identidade pode conceder acesso dentro dos limites da SCP do AWS Organizations aplicada à conta-membro\./);
  assert.match(read("frontend/data/aws-library/clf-c02/operations.js"), /SCP define o teto de permissões\. As permissões das identidades são concedidas por políticas IAM apropriadas\./);
  const cards = read("frontend/data/aws-flashcards/services.js");
  assert.match(cards, /por si só, concede permissão para gravar em um bucket\?[\s\S]*?"Não\./);
  assert.match(read("frontend/data/aws-flashcards/depth.js"), /"Não\. A função ainda precisa receber a permissão aplicável\."/);
  assert.match(scpCore.intro, /não concede permissões/);
  assert.match(scpCore.intro, /Neste modelo,?[^.]*só é permitida quando uma política baseada em identidade a concede e ela está dentro do teto da SCP/);
});

test("tabela de rótulos: as quatro chaves do contrato e os complementos do bloqueio explícito e implícito", () => {
  assert.deepEqual(Object.keys(scpOutcomeLabels), ["grant", "no-grant", "explicit-deny", "outside-ceiling"]);
  assert.equal(scpOutcomeLabel({ reason: "grant" }), "Permitido");
  assert.equal(scpOutcomeLabel({ reason: "no-grant" }), "Negado: negação implícita");
  assert.equal(scpOutcomeLabel({ reason: "explicit-deny", explicit: true }), "Negado: negação explícita");
  assert.equal(scpOutcomeLabel({ reason: "outside-ceiling", explicit: true }),
    "Negado: fora do teto, por instrução Deny numa SCP (negação explícita)");
  assert.equal(scpOutcomeLabel({ reason: "outside-ceiling", explicit: false }),
    "Negado: fora do teto, porque, em pelo menos um nível do caminho, nenhuma SCP permite a ação");
  assert.throws(() => scpOutcomeLabel({ reason: "outro" }), /Motivo de resultado desconhecido/);
});

test("tabela de verdade: T1 a T6 seguem as regras do pacote e os textos de T3 a T6 começam pelo rótulo comum", () => {
  assert.deepEqual(scpTruthTable.map(({ id }) => id), ["T1", "T2", "T3", "T4", "T5", "T6"]);
  // Oráculo escrito aqui, a partir das regras 1 a 4 da seção 5.3 do pacote. A função de resultado da #274 não está na main.
  const oracle = ({ grant, ceiling }) => {
    const outside = ceiling === "not-included" || ceiling === "denies";
    const allowed = grant === "applicable" && !outside;
    const causes = [...(outside ? ["outside-ceiling"] : []), ...(grant === "absent" ? ["no-grant"] : [])];
    return {
      decision: allowed ? "allowed" : "denied",
      reason: allowed ? "grant" : outside ? "outside-ceiling" : "no-grant",
      explicit: ceiling === "denies",
      causes,
    };
  };
  for (const row of [...scpTruthTable, ...scpScopeCases.filter(({ input }) => input)]) {
    const input = row.input;
    assert.equal(input.deny, "absent", row.id);
    const expected = row.expected ?? oracle(input);
    assert.deepEqual(expected, oracle(input), row.id);
  }
  const labels = Object.fromEntries(scpTruthTable.map((row) => [row.id, scpOutcomeLabel(row.expected)]));
  assert.equal(labels.T1, "Permitido");
  assert.equal(labels.T2, "Negado: negação implícita");
  for (const id of ["T3", "T4", "T5", "T6"]) assert.match(labels[id], /^Negado: fora do teto, /, id);
  assert.match(labels.T4, /negação explícita/);
  assert.match(labels.T6, /negação explícita/);
  assert.match(labels.T3, /em pelo menos um nível do caminho, nenhuma SCP permite a ação/);
  assert.doesNotMatch(labels.T3, /Deny|negação explícita/);
  assert.match(text, /Negado: fora do teto, porque, em pelo menos um nível do caminho, nenhuma SCP permite a ação\. Há duas causas/);
  assert.doesNotMatch(scpTruthTable[4].text + scpTruthTable[5].text, /primeiro|antes de|depois de/);
  assert.match(scpTruthTable[4].text, /O modelo não define ordem entre elas/);
});

test("matriz e cenários: três estados e a combinação de controle, cada célula começa pelo resultado", () => {
  const cells = scpMatrix.rows.flatMap(({ cells: row }) => row);
  assert.deepEqual(cells.map(({ state }) => state), [1, 3, 2, 0]);
  for (const cell of cells) assert.match(scpOutcomeLabels[cell.reason].label, cell.state === 1 ? /^Permitido$/ : /^Negado: /);
  assert.match(html, /Negado: fora do teto\. Estado 3\./);
  assert.match(html, /<caption>Concessão e teto da SCP: o resultado de cada combinação<\/caption>/);
  assert.match(html, /<th scope="col" role="columnheader"><span>Dentro do teto da SCP<\/span><\/th>/);
  assert.match(html, /<th scope="row" role="rowheader"><span>A política baseada em identidade concede a ação<\/span><\/th>/);
  assert.equal([...html.matchAll(/<article class="aws-scp-card"/g)].length, 3);
  assert.deepEqual(scpScenarios.map(({ outcome }) => outcome), ["T1", "T2", "T3"]);
  assert.match(html, /<dt>Resultado<\/dt><dd><strong>Permitido<\/strong><\/dd>/);
  assert.match(html, /<dt>Resultado<\/dt><dd><strong>Negado: negação implícita<\/strong><\/dd>/);
  assert.match(html, /<dt>Resultado<\/dt><dd><strong>Negado: fora do teto, porque, em pelo menos um nível do caminho, nenhuma SCP permite a ação/);
  // Diagrama decorativo, com descrição equivalente nas quatro regiões.
  assert.match(html, /<svg class="aws-scp-venn"[^>]*aria-hidden="true"/);
  assert.equal(scpIntersection.regions.length, 4);
  assert.equal([...html.matchAll(/data-region="/g)].length, 4);
});

test("renderizador: estático, sem controle interativo nem script, com títulos e tabelas acessíveis", () => {
  assert.doesNotMatch(html, /<(?:input|button|select|textarea|script)\b|onclick|tabindex|aria-live|role="status"/i);
  assert.doesNotMatch(html, /\sstyle="/);
  assert.equal([...html.matchAll(/<table\b/g)].length, 3);
  assert.equal([...html.matchAll(/<caption>/g)].length, 3);
  const sections = [...html.matchAll(/<section[^>]*aria-labelledby="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(sections.length, 5);
  for (const id of sections) assert.ok(html.includes(`id="${id}"`), id);
  assert.equal([...html.matchAll(/<h3 /g)].length, 5);
  assert.equal([...html.matchAll(/<h4 /g)].length, 3);
  assert.equal([...html.matchAll(/<details\b/g)].length, 2);
  assert.doesNotMatch(html, /<details[^>]*\sopen/);
  // Nada do simulador (E5) nem da hierarquia (E6).
  assert.doesNotMatch(html, /Recomeçar|Verificar|permissionOutcome|organizationTree|organization-tree/);
});

test("resolução do teto no caminho das sete contas da organização fictícia", () => {
  const expected = {
    "conta-gerenciamento": ["management", "none", "none"],
    "conta-auditoria": ["member", "allows", "allows"],
    "conta-registros": ["member", "allows", "allows"],
    "conta-desenvolvimento": ["member", "allows", "allows"],
    "conta-testes": ["member", "allows", "allows"],
    "conta-producao": ["member", "not-included", "denies"],
    "conta-pagamentos": ["member", "not-included", "denies"],
  };
  const accounts = organizationTree.nodes.filter(({ kind }) => kind === "account");
  assert.deepEqual(accounts.map(({ id }) => id).sort(), Object.keys(expected).sort());
  assert.deepEqual(pathTo("conta-producao"), ["raiz-organizacao", "ou-producao", "conta-producao"]);
  assert.deepEqual(pathTo("conta-pagamentos"), ["raiz-organizacao", "ou-producao", "ou-pagamentos", "conta-pagamentos"]);
  for (const { id, role } of accounts) {
    const [expectedRole, base, variant] = expected[id];
    assert.equal(role, expectedRole, id);
    for (const [name, attachments, dynamodb] of [["base", scpAttachments, base], ["com Deny", scpAttachmentsDenyDynamodb, variant]]) {
      for (const action of ["s3", "ec2", "cloudwatch", "dynamodb"]) {
        const ceiling = action === "dynamodb" ? dynamodb : role === "management" ? "none" : "allows";
        assert.equal(resolveScpCeiling({ role, path: pathTo(id), action, attachments }), ceiling, `${id} ${action} ${name}`);
      }
    }
  }
});

test("resolução do teto: valor do nó, conta de gerenciamento em qualquer posição e entradas inválidas", () => {
  const under = ["raiz-organizacao", "ou-producao", "conta-gerenciamento"];
  // H5: a conta de gerenciamento decide por `role`, mesmo abaixo de uma OU com SCP restritiva.
  assert.equal(resolveScpCeiling({ role: "management", path: under, action: "dynamodb" }), "none");
  // FullAWSAccess ao lado de uma lista continua permitindo (os Allow do mesmo nível se somam).
  const soma = { "ou-x": [{ id: "a", allow: "*", deny: [] }, { id: "b", allow: ["s3"], deny: [] }] };
  assert.equal(resolveScpCeiling({ role: "member", path: ["raiz", "ou-x", "conta"], action: "dynamodb", attachments: soma }), "allows");
  // Deny no mesmo nó vence o Allow; Deny num nível acima vence uma lista que inclui a ação num nível abaixo.
  const deny = { raiz: [{ id: "d", allow: [], deny: ["s3"] }, { id: "f", allow: "*", deny: [] }], "ou-x": [{ id: "l", allow: ["s3"], deny: [] }] };
  assert.equal(resolveScpCeiling({ role: "member", path: ["raiz", "ou-x", "conta"], action: "s3", attachments: deny }), "denies");
  // Falta de Allow em qualquer nível do caminho, inclusive na própria conta.
  const conta = { conta: [{ id: "l", allow: ["s3"], deny: [] }] };
  assert.equal(resolveScpCeiling({ role: "member", path: ["raiz", "ou-x", "conta"], action: "ec2", attachments: conta }), "not-included");
  assert.equal(resolveScpCeiling({ role: "member", path: ["raiz", "ou-x", "conta"], action: "s3", attachments: conta }), "allows");
  assert.throws(() => resolveScpCeiling({ role: "outro", path: ["raiz"], action: "s3" }), /Papel de conta desconhecido/);
  assert.throws(() => resolveScpCeiling({ role: "member", path: [], action: "s3" }), /ao menos um nó/);
  assert.throws(() => resolveScpCeiling({ role: "member", path: ["raiz"], action: "" }), /chave do cenário/);
  assert.ok(Object.keys(scpAttachments).length === 1 && Object.keys(scpAttachmentsDenyDynamodb).length === 1);
});

test("IT-06: determinístico e sem leitura ou escrita de progresso, armazenamento ou rede", () => {
  assert.equal(scpCeilingExplorer(), scpCeilingExplorer());
  for (const file of ["frontend/aws-scp-ceiling.js", "frontend/data/aws-library/visual/scp-ceiling.js"]) {
    assert.doesNotMatch(read(file), /localStorage|sessionStorage|indexedDB|\bfetch\(|XMLHttpRequest|WebSocket|state\.js|api\.js|Math\.random|Date\.now|new Date\(/, file);
  }
  assert.doesNotMatch(read("frontend/aws-scp-ceiling.js"), /permissionOutcome/);
  assert.doesNotMatch(read("frontend/data/aws-library/visual/scp-ceiling.js"), /organization-tree/);
});

test("IT-08: ids novos não colidem com os de desafios, fichas, cartões, comparações nem entre si", () => {
  const domIds = [...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(new Set(domIds).size, domIds.length);
  const own = [...domIds, ...scpScenarios.map(({ id }) => id), ...scpSources.map(({ id }) => id).map((id) => `scp-fonte-${id}`)];
  const files = [];
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      if (statSync(path).isDirectory()) walk(path);
      else if (name.endsWith(".js") || name.endsWith(".css") || name.endsWith(".html")) files.push(path);
    }
  };
  walk(new URL("../frontend", import.meta.url).pathname);
  const others = files.filter((path) => !/aws-scp-ceiling\.js$|visual\/scp-ceiling\.js$/.test(path)).map((path) => readFileSync(path, "utf8")).join("\n");
  for (const id of own.filter((value) => /^(?:aws-)?scp-/.test(value))) assert.ok(!others.includes(id), `id já usado: ${id}`);
  // Os ids de OU e conta são os da árvore fictícia da #276, sem copiar casos do Desafio #143.
  assert.doesNotMatch(read("frontend/aws-scp-ceiling.js") + read("frontend/data/aws-library/visual/scp-ceiling.js"), /clf-identidades-menor-privilegio/);
});

test("registro: o build copia os dois módulos e o teste está na lista de npm test", () => {
  const build = read("scripts/build_frontend.py");
  assert.ok(build.includes('"aws-scp-ceiling.js"') && build.includes('"data/aws-library/visual/scp-ceiling.js"'));
  const scripts = JSON.parse(read("package.json")).scripts;
  assert.equal(scripts.test.split(" ").filter((part) => part === "tests/aws-scp-ceiling.mjs").length, 1);
});
