// #276 · Organização fictícia do AWS Organizations: contrato de dados da árvore (I1 a I11) e conteúdo das duas
// explorações (T-C1 a T-C15 do pacote revisado). Sem navegador, sem rede e sem dado real.
import assert from "node:assert/strict";
import test from "node:test";

globalThis.location = { hostname: "portal.test", search: "", href: "https://portal.test/" };
const { organizationTree, pathTo, descendantsOf, accountsUnder } = await import("../frontend/data/aws-library/visual/organization-tree.js");
const { organizationExplorer, billingExplorer } = await import("../frontend/aws-organization-explorer.js");
const { fundamentalsPage } = await import("../frontend/pages/aws-fundamentals.js");
const { awsLibraryCertifications } = await import("../frontend/data/aws-library/index.js");
const { filterFundamentals, fundamentals } = await import("../frontend/data/aws-library/clf-c02/fundamentals/index.js");
const { comparisons } = await import("../frontend/aws-comparisons/index.js");

const { nodes, terms } = organizationTree;
const byId = new Map(nodes.map((item) => [item.id, item]));
const ous = nodes.filter(({ kind }) => kind === "ou").map(({ id }) => id);
const accounts = nodes.filter(({ kind }) => kind === "account");
const members = accounts.filter(({ role }) => role === "member").map(({ id }) => id);
const certification = awsLibraryCertifications.find(({ id }) => id === "clf-c02");
const governance = organizationExplorer();
const billing = billingExplorer();
const texts = (html) => html.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ");

test("T-C1 · I1 a I10: a árvore tem raiz única, uma conta de gerenciamento, ordem de pré-ordem e ids sem aparência real", () => {
  assert.equal(organizationTree.contractVersion, 1);
  assert.equal(nodes.length, 12);
  const roots = nodes.filter(({ kind }) => kind === "root");
  assert.deepEqual(roots.map(({ id, parent }) => [id, parent]), [["raiz-organizacao", null]]); // I1
  assert.equal(accounts.filter(({ role }) => role === "management").length, 1); // I2
  assert.ok(accounts.every(({ role }) => role === "management" || role === "member"));
  assert.deepEqual([ous.length, accounts.length], [4, 7]);
  for (const item of nodes.slice(1)) assert.ok(["root", "ou"].includes(byId.get(item.parent)?.kind), item.id); // I3
  for (const item of nodes) assert.ok(item.kind === "account" ? !nodes.some(({ parent }) => parent === item.id) : true, item.id); // I4
  for (const id of ous) assert.ok(accountsUnder(id).length >= 1, id);
  for (const { id } of nodes) assert.equal(pathTo(id)[0], "raiz-organizacao", id); // I5
  assert.ok(nodes.every(({ id }) => pathTo(id).filter((step) => byId.get(step).kind === "ou").length <= 5)); // I6
  assert.equal(Math.max(...nodes.map(({ id }) => pathTo(id).filter((step) => byId.get(step).kind === "ou").length)), 2);
  assert.equal(new Set(nodes.map(({ id }) => id)).size, nodes.length); // I7
  assert.equal(new Set(nodes.map(({ label }) => label)).size, nodes.length);
  for (const { id, kind, label } of nodes) {
    assert.match(id, /^(raiz|ou|conta)-[a-z0-9]+(?:-[a-z0-9]+)*$/);
    if (kind === "ou") assert.match(id, /^ou-[a-z0-9]+$/, "ids de OU têm um só segmento");
    assert.ok(kind === "root" ? label === "Raiz da organização" : label.startsWith(kind === "ou" ? "OU " : "Conta"), label);
  }
  const real = [/\b\d{12}\b/, /arn:/, /@/, /\bo-[a-z0-9]{10,32}\b/, /\br-[a-z0-9]{4,32}\b/, /\bou-[a-z0-9]{4,32}-[a-z0-9]{8,32}\b/]; // I8
  for (const pattern of real) assert.doesNotMatch(JSON.stringify(organizationTree), pattern, String(pattern));
  // I9: pré-ordem, com os filhos na ordem de exibição.
  assert.deepEqual(descendantsOf("raiz-organizacao"), nodes.slice(1).map(({ id }) => id));
  assert.deepEqual(descendantsOf("ou-producao"), ["conta-producao", "ou-pagamentos", "conta-pagamentos"]);
  assert.deepEqual(accountsUnder("ou-producao"), ["conta-producao", "conta-pagamentos"]);
  assert.deepEqual(pathTo("conta-pagamentos"), ["raiz-organizacao", "ou-producao", "ou-pagamentos", "conta-pagamentos"]);
  assert.deepEqual(accountsUnder("conta-testes"), []);
  assert.ok(Object.isFrozen(organizationTree) && Object.isFrozen(nodes) && Object.isFrozen(nodes[0]));
});

test("T-C1 · I11: o alcance de uma SCP são só as contas-membro; a de gerenciamento fica de fora", () => {
  const all = accountsUnder("raiz-organizacao");
  assert.equal(all.length, 7);
  assert.equal(all.filter((id) => byId.get(id).role === "management").length, 1);
  for (const id of ["raiz-organizacao", ...ous]) {
    const reach = accountsUnder(id).filter((account) => byId.get(account).role === "member");
    assert.ok(!reach.includes("conta-gerenciamento"), id);
  }
  assert.deepEqual(accountsUnder("raiz-organizacao").filter((id) => byId.get(id).role === "member"), members);
  assert.equal(members.length, 6);
});

test("T-C16 · instantâneo do contrato: id, kind, role e parent dos 12 nós, para que renomear um id não passe despercebido", () => {
  // Mudar uma linha daqui exige nova contractVersion e aviso aos consumidores (#277).
  assert.deepEqual(nodes.map(({ id, kind, role, parent }) => [id, kind, role ?? null, parent]), [
    ["raiz-organizacao", "root", null, null],
    ["conta-gerenciamento", "account", "management", "raiz-organizacao"],
    ["ou-seguranca", "ou", null, "raiz-organizacao"],
    ["conta-auditoria", "account", "member", "ou-seguranca"],
    ["conta-registros", "account", "member", "ou-seguranca"],
    ["ou-desenvolvimento", "ou", null, "raiz-organizacao"],
    ["conta-desenvolvimento", "account", "member", "ou-desenvolvimento"],
    ["conta-testes", "account", "member", "ou-desenvolvimento"],
    ["ou-producao", "ou", null, "raiz-organizacao"],
    ["conta-producao", "account", "member", "ou-producao"],
    ["ou-pagamentos", "ou", null, "ou-producao"],
    ["conta-pagamentos", "account", "member", "ou-pagamentos"],
  ]);
});

test("T-C15 · terms tem as cinco chaves, cada uma com o termo em português, o termo oficial em inglês e a fonte", () => {
  assert.deepEqual(Object.keys(terms).sort(), ["management", "member", "organization", "ou", "root"]);
  for (const [key, term] of Object.entries(terms)) {
    for (const field of ["pt", "en", "source"]) assert.ok(term[field]?.trim(), `${key}.${field}`);
  }
  assert.match(terms.root.note, /Não é o usuário raiz de uma conta/);
});

test("T-C2 · rótulos e usuário raiz: a primeira ocorrência traz (root user) em inglês e nenhum texto diz usuário root", () => {
  for (const html of [governance, billing]) assert.doesNotMatch(texts(html), /usuário root/i);
  const first = governance.search(/usuário raiz/);
  assert.ok(first > 0);
  assert.match(governance.slice(first), /^usuário raiz \(<span lang="en">root user<\/span>\)/);
  // A primeira ocorrência está no nó da raiz, o primeiro nó renderizado, antes de qualquer outra menção.
  assert.ok(first > governance.indexOf('data-node="raiz-organizacao"'));
  assert.ok(first < governance.indexOf('data-node="conta-gerenciamento"'));
  const later = [...governance.slice(first + 10).matchAll(/usuário raiz( \(<span lang="en">root user)?/g)];
  assert.ok(later.length >= 1 && later.every(([, withTerm]) => !withTerm), "as demais ocorrências ficam sem o termo em inglês");
  assert.match(governance, /A raiz da organização[^<]*Não é o usuário raiz de uma conta/);
});

test("T-C3 · a conta de gerenciamento aparece uma vez, com o papel em texto e a nota de conta pagadora", () => {
  assert.equal((governance.match(/<span class="aws-org-tag">Conta pagadora<\/span>/g) ?? []).length, 1);
  const li = governance.match(/<li class="aws-org-account" data-node="conta-gerenciamento"[\s\S]*?<\/li>/)[0];
  assert.match(li, /Conta de gerenciamento/);
  assert.match(li, /Criou a organização e paga a fatura consolidada/);
  assert.doesNotMatch(li, /Abrangida/);
  assert.match(governance, /Ela também paga as cobranças de todas as contas da organização/);
});

test("T-C4 · a SCP não concede: a frase está em cada painel, com link oficial, e nenhum texto diz que SCP ou OU concede", () => {
  const panels = governance.match(/<section class="aws-org-panel" data-ou="ou-[\s\S]*?<\/section>/g);
  assert.equal(panels.length, 4);
  for (const panel of panels) {
    assert.match(texts(panel), /Alcançar não é conceder: uma política de controle de serviços \(SCP\) não concede permissões/);
    assert.match(panel, /href="https:\/\/docs\.aws\.amazon\.com\/organizations\/latest\/userguide\/orgs_manage_policies_scps\.html"/);
  }
  for (const html of [governance, billing]) {
    for (const match of texts(html).matchAll(/(.{0,60})\bconcede\b/g)) {
      assert.match(match[1], /não $|identidade $/, `"concede" fora do contexto permitido: ${match[0]}`);
    }
    assert.doesNotMatch(texts(html), /\b(?:SCP|OU|raiz)\b[^.]{0,40}\bconcede acesso\b/);
  }
});

test("T-C5 · nenhuma política executável nem identificador real nas explorações", () => {
  for (const html of [governance, billing]) {
    const text = texts(html);
    assert.doesNotMatch(html, /"Effect"|"Action"|"Statement"|arn:|@/);
    assert.doesNotMatch(text, /\b\d{12}\b/);
    assert.doesNotMatch(html, /<script|<button|<form|<textarea|<select|contenteditable/i);
  }
});

test("T-C6 · a figura de cobrança lista as seis contas-membro derivadas, nomeia a pagadora e não tem valor monetário", () => {
  const list = billing.match(/<ul class="aws-bill-members"[\s\S]*?<\/ul>/)[0];
  assert.deepEqual([...list.matchAll(/<li>[\s\S]*?<span>([^<]+)<\/span><\/li>/g)].map(([, label]) => label), members.map((id) => byId.get(id).label));
  assert.match(billing, /<strong>Conta de gerenciamento<\/strong>/);
  assert.match(texts(billing), /A conta de gerenciamento paga as cobranças de todas as contas-membro/);
  assert.doesNotMatch(texts(billing), /R\$|US\$|\$\s?\d|\d\s?%/);
  assert.match(billing, /aria-hidden="true">→</);
});

test("T-C7 · a tabela de antes e depois tem seis linhas, a ressalva da raiz e o bloco Não confunda", () => {
  const table = governance.match(/<table[\s\S]*?<\/table>/)[0];
  assert.deepEqual([...table.matchAll(/<th scope="row"[^>]*><span>([^<]+)<\/span>/g)].map(([, row]) => row),
    ["Pagamento", "Separação", "Agrupamento", "Políticas", "Visão de custos", "Descontos"]);
  const policies = texts(table.match(/<tr[^>]*>(?:(?!<\/tr>)[\s\S])*Políticas[\s\S]*?<\/tr>/)[0]);
  assert.match(policies, /Uma SCP anexada à raiz vale para as contas-membro e não vale para a conta de gerenciamento, que nenhuma SCP afeta/);
  assert.match(policies, /vale para as contas dessa OU e das OUs abaixo dela/);
  const confuse = governance.match(/<div class="aws-org-confuse">[\s\S]*?<\/div>/)[0];
  assert.equal((confuse.match(/<li>/g) ?? []).length, 3);
  assert.match(texts(confuse), /OU não é conta/);
  assert.match(texts(confuse), /OU não é conjunto de permissões/);
  assert.match(texts(confuse), /Não é o usuário raiz de uma conta/);
});

test("T-C8 e T-C10 · nenhum catálogo novo, e busca e rotas dos dois fundamentos ficam como na main", () => {
  assert.equal(fundamentals.length, 34);
  assert.equal(certification.services.length, 111);
  assert.equal(comparisons.some(({ slug }) => /organizations/.test(slug)), false, "nenhum grupo novo no Comparador");
  assert.deepEqual(filterFundamentals({ query: "Organizations" }).map(({ id }) => id), []);
  assert.deepEqual(filterFundamentals({ query: "SCP" }).map(({ id }) => id), ["governanca-e-conformidade"]);
  assert.deepEqual(filterFundamentals({ query: "cobrança consolidada" }).map(({ id }) => id), []);
  assert.deepEqual(filterFundamentals({ query: "consolidated billing" }).map(({ id }) => id), ["cobranca-e-custos"]);
});

test("T-C9 · links externos só para domínios oficiais da AWS; os internos usam as rotas existentes", () => {
  for (const html of [governance, billing]) {
    for (const [, href] of html.matchAll(/href="(https?:[^"]+)"/g)) {
      const url = new URL(href);
      assert.equal(url.protocol, "https:");
      assert.match(url.hostname, /(?:^|\.)aws\.amazon\.com$/);
      assert.ok(!url.username && !url.password && !url.port, href);
    }
    for (const [, path] of html.matchAll(/data-aws-library-path="([^"]+)"/g)) assert.match(path, /^clf-c02\//, path);
  }
  const slugs = comparisons.map(({ slug }) => slug);
  assert.ok(slugs.includes("iam-cognito-identity-center"), "grupo do Comparador usado no bloco Não confunda");
  assert.ok(governance.includes('data-aws-library-path="clf-c02/comparador/iam-cognito-identity-center"'));
  for (const slug of ["organizations", "control-tower"]) {
    assert.ok(certification.services.some((service) => service.slug === slug), slug);
    assert.ok(governance.includes(`data-aws-library-path="clf-c02/${slug}"`), slug);
  }
});

test("nenhuma das duas explorações traz link para desafios: elas não se ocultam durante um exame ativo", () => {
  for (const [name, html] of Object.entries({ governance, billing })) {
    for (const [, target] of html.matchAll(/(?:href|data-aws-library-path)="([^"]+)"/g)) assert.doesNotMatch(target, /desafios/, name);
  }
});

test("T-C11 · o caminho em texto de cada conta é igual a pathTo, na ordem da árvore", () => {
  const paths = governance.match(/<details class="aws-library-deepen aws-org-paths">[\s\S]*?<\/details>/)[0];
  const lines = [...paths.matchAll(/<li>([^<]+)<\/li>/g)].map(([, line]) => line.replace(/&gt;/g, ">"));
  assert.equal(lines.length, 7);
  assert.deepEqual(lines, accounts.map(({ id }) => pathTo(id).map((step) => byId.get(step).label).join(" › ")));
  assert.equal(lines[0], "Raiz da organização › Conta de gerenciamento");
  const order = accounts.map(({ id }) => governance.indexOf(`<li class="aws-org-account" data-node="${id}"`));
  assert.deepEqual([...order].sort((a, b) => a - b), order);
});

test("T-C12 · sem :has(), os cinco painéis de B saem no HTML, cada um com título", () => {
  const panels = [...governance.matchAll(/<section class="aws-org-panel" data-ou="([^"]+)" aria-labelledby="([^"]+)">\s*<h4 id="([^"]+)">([^<]+)<\/h4>/g)];
  assert.deepEqual(panels.map(([, ou]) => ou), ["none", ...ous]);
  for (const [, , labelledby, id] of panels) assert.equal(labelledby, id);
  assert.equal((governance.match(/name="aws-org-ou"/g) ?? []).length, 5);
  assert.equal((governance.match(/name="aws-org-ou" value="none" checked/g) ?? []).length, 1);
});

test("T-C13 · nenhum texto trata a SCP como limite de permissões, que nomeia o permissions boundary do IAM", () => {
  for (const text of [JSON.stringify(organizationTree), texts(governance), texts(billing)]) {
    assert.doesNotMatch(text, /limites? de permiss/i);
  }
  assert.match(texts(governance), /permissões máximas que a SCP deixa disponíveis/);
});

test("T-C14 · G1 a G5: B só mostra as contas abrangidas, sem anexar política, sem resultado e sem previsão", () => {
  const picker = governance.match(/<fieldset class="aws-org-picker">[\s\S]*?<\/fieldset>/)[0];
  const panels = governance.match(/<section class="aws-org-panel"[\s\S]*?<\/section>/g);
  assert.equal(panels.length, 5);
  const area = texts(picker + panels.join(""));
  // G1: nenhum controle anexa, remove ou edita política.
  assert.deepEqual([...governance.matchAll(/<(button|select|textarea|form)\b/g)], []);
  assert.deepEqual([...picker.matchAll(/<input[^>]*>/g)].map(([tag]) => tag.match(/type="(\w+)"/)[1]), Array(5).fill("radio"));
  assert.doesNotMatch(area, /\b(anexar|anexe|remover|editar)\b/i);
  // G2: nada de permitido, negado, dentro ou fora do teto, nem Allow e Deny.
  assert.doesNotMatch(area, /permitid|negad|\bteto\b|\bAllow\b|\bDeny\b|fora d[oa]s? (?:limites?|permiss)/i);
  // G3: nenhuma pergunta de previsão. G4: o alcance é fato, não hipótese.
  assert.doesNotMatch(area, /\?|\bE se\b|\bprevej|\badivinh|\bsupon/i);
  assert.match(area, /Uma política anexada a esta OU alcança estas contas/);
  // G5: a raiz da organização não é selecionável.
  const values = [...picker.matchAll(/value="([^"]+)"/g)].map(([, value]) => value);
  assert.deepEqual(values, ["none", ...ous]);
  assert.ok(!values.includes("raiz-organizacao"));
});

test("as duas explorações entram nos fundamentos certos, depois do exemplo e antes da prática, sem mudar o visual existente", () => {
  const filters = { query: "", domain: "" };
  for (const [id, title, html] of [
    ["governanca-e-conformidade", "Explore a organização", governance], ["cobranca-e-custos", "Veja a cobrança consolidada", billing],
  ]) {
    const page = fundamentalsPage(certification, id, filters);
    assert.ok(page.includes(html), `${id}: exploração inteira na página`);
    assert.equal((page.match(/id="aws-library-foundation-explore"/g) ?? []).length, 1);
    assert.match(page, new RegExp(`<h2 id="aws-library-foundation-explore">${title}</h2>`));
    const order = ["aws-library-foundation-visual", "aws-library-foundation-explore", "aws-library-foundation-how"]
      .map((anchor) => page.indexOf(`id="${anchor}"`));
    assert.ok(order[0] > 0 && order[0] < order[1] && order[1] < order[2], id);
    assert.equal((page.match(/id="aws-library-foundation-visual"/g) ?? []).length, 1);
  }
  const page = fundamentalsPage(certification, "governanca-e-conformidade", filters);
  // O usuário raiz aparece com o termo em inglês na primeira ocorrência da exploração.
  assert.ok(page.indexOf("Topo da hierarquia") > page.indexOf('id="aws-library-foundation-explore"'));
});
