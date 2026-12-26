// #273 (SIGV1): explorações de IAM em f:identidades-e-permissoes e f:credenciais-e-federacao e a prática "Do login ao
// resultado". Conteúdo, terminologia, fatos e estrutura, sem navegador (CT-01 a CT-10 e CT-19 do pacote revisado).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

globalThis.location = { hostname: "portal.test", search: "", href: "https://portal.test/" };
const { awsLibraryCertifications } = await import("../frontend/data/aws-library/index.js");
const { fundamentals } = await import("../frontend/data/aws-library/clf-c02/fundamentals/index.js");
const { fundamentalsPage } = await import("../frontend/pages/aws-fundamentals.js");
const { decisionScenarios } = await import("../frontend/data/aws-library/visual/decisions.js");
const data = await import("../frontend/data/aws-library/visual/iam-identities.js");

const certification = awsLibraryCertifications.find(({ id }) => id === "clf-c02");
const page = (id) => fundamentalsPage(certification, id, { query: "", domain: "" });
const section = (html, id) => {
  const start = html.indexOf(`<section class="aws-library-detail-section" aria-labelledby="aws-library-${id}">`);
  assert.ok(start >= 0, id);
  return html.slice(start, html.indexOf("</section>\n", start) + 1 || undefined);
};
const text = (html) => html.replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<\/?(?:span|a|strong|em)\b[^>]*>/g, "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
const strings = (value) => (typeof value === "string" ? [value] : value && typeof value === "object" ? Object.values(value).flatMap(strings) : []);
const practice = decisionScenarios["identidades-e-permissoes"];
// Todo o texto novo e escrito pelo PR: dados das explorações e a prática.
const newText = [...strings(data.iamMap), ...strings(data.iamFlow), ...strings(data.iamRelations), ...strings(data.rootProtection), ...strings(practice)];

const identities = page("identidades-e-permissoes");
const credentials = page("credenciais-e-federacao");
const identitiesExplore = identities.slice(identities.indexOf('id="aws-library-foundation-explore"'), identities.indexOf('id="aws-library-foundation-practice"'));
const credentialsExplore = credentials.slice(credentials.indexOf('id="aws-library-foundation-explore"'), credentials.indexOf('id="aws-library-foundation-how"'));

test("CT-01: cinco cartões na ordem, com nome em português, nome em inglês com lang e os três campos", () => {
  const cards = [...identitiesExplore.matchAll(/<li class="aws-iam-card" data-identity="([a-z]+)">([\s\S]*?)<\/li>/g)];
  assert.deepEqual(cards.map(([, id]) => id), ["root", "user", "group", "role", "policy"]);
  const names = ["Usuário raiz da conta", "Usuário IAM", "Grupo IAM", "Role IAM", "Política IAM"];
  const english = ["AWS account root user", "IAM user", "IAM user group", "IAM role", "IAM policy"];
  cards.forEach(([, , body], index) => {
    assert.match(body, new RegExp(`<h3>[\\s\\S]*${names[index]}`), names[index]);
    assert.ok(body.includes(`<span lang="en">${english[index]}</span>`), english[index]);
    assert.deepEqual([...body.matchAll(/<dt>([^<]+)<\/dt>/g)].map(([, term]) => term), ["O que é", "Credencial", "Quem usa"]);
    assert.match(body, /<span class="aws-iam-icon" aria-hidden="true">/);
  });
  assert.match(identitiesExplore, /<figure class="aws-iam-map">\s*<figcaption>/);
  // A tabela de elementos e a sugestão de leitura da main continuam na página.
  assert.ok(identities.includes("O papel de cada elemento no controle de acesso"));
});

test("CT-02: o que cada cartão diz sobre credencial, grupo, role, política e usuário raiz", () => {
  const card = (id) => text(identitiesExplore.match(new RegExp(`data-identity="${id}">([\\s\\S]*?)</li>`))[1]);
  assert.match(card("group"), /não faz login/);
  assert.match(card("group"), /Nenhuma própria/);
  assert.match(card("role"), /Nenhuma de longa duração/);
  assert.match(card("policy"), /Não é uma identidade/);
  const root = card("root");
  assert.match(root, /acesso total por padrão/);
  assert.match(root, /Não recebe políticas baseadas em identidade/);
  assert.match(root, /conta-membro.*SCPs.*restringem inclusive o usuário raiz/);
  assert.ok(identitiesExplore.includes('data-aws-library-path="clf-c02/fundamentos/governanca-e-conformidade"'));
  // Raiz da organização: destaque visível, com o motivo (separar duas coisas com nome parecido).
  const callout = text(identitiesExplore.match(/data-callout="organization-root"[\s\S]*?<\/aside>/)[0]);
  assert.match(callout, /Usuário raiz da conta não é a raiz da organização/);
  assert.match(callout, /não é uma identidade e não faz login/);
  assert.match(identitiesExplore, /<aside class="aws-iam-callout" data-callout="administrator"/);
  assert.match(text(identitiesExplore), /Administrador não é o usuário raiz/);
  // Pessoa ou workload: as duas identidades humanas e de carga, com credenciais temporárias.
  assert.match(text(identitiesExplore), /Pessoas\. Identidade humana.*federação.*credenciais temporárias.*Workloads\. .*role IAM, com credenciais temporárias/);
});

test("CT-03: termos do usuário raiz e da role, sem 'raiz' sozinho e sem 'usuário root'", () => {
  for (const [name, explore] of [["identidades", identitiesExplore], ["credenciais", credentialsExplore]]) {
    // O título da seção vem antes do corpo; a forma completa abre o texto do corpo (primeira ocorrência na exploração).
    const body = text(explore.slice(explore.indexOf("</h2>")));
    assert.match(body.slice(body.search(/usu[aá]rio raiz/i)), /^[Uu]suário raiz da conta \(AWS account root user; no guia do exame, usuário-raiz\)/, name);
  }
  const allowed = /acesso raiz centralizado|usuário raiz da conta|usuário raiz|usuário-raiz|raiz da organização/gi;
  for (const entry of newText) {
    assert.doesNotMatch(entry, /usuário root|conta root|acesso root/i, entry);
    assert.doesNotMatch(entry.replace(allowed, ""), /\braiz\b/i, entry);
  }
  // Role IAM na primeira ocorrência; depois, role.
  assert.match(text(identitiesExplore), /Role IAM \(IAM role\)/);
});

test("CT-04: relação entre usuários, grupos e políticas", () => {
  const { facts, rows } = data.iamRelations;
  const users = new Set(rows.map(([user]) => user));
  const groups = new Set(rows.map(([, group]) => group));
  assert.ok([...users].some((user) => rows.filter(([name]) => name === user).length === 2), "um usuário em dois grupos");
  assert.ok([...users].every((user) => !groups.has(user)) && [...groups].every((group) => !users.has(group)), "grupo não contém grupo nem usuário com nome de grupo");
  for (const [user, group] of rows) assert.ok(facts.some((fact) => fact.includes(user) && fact.includes(group)), `${user} em ${group}`);
  assert.ok(facts.some((fact) => /Ana recebe as permissões dos dois grupos/.test(fact)));
  assert.deepEqual(data.iamRelations.notes, ["Um grupo não contém outro grupo.", "Quem faz login é o usuário, não o grupo."]);
  const details = identitiesExplore.match(/<details class="aws-library-deepen aws-iam-relations">[\s\S]*?<\/details>/)[0];
  assert.doesNotMatch(details.split(">")[0], /\bopen\b/, "recolhido no início");
  // A lista textual vem antes do desenho, e o desenho é decorativo.
  assert.ok(details.indexOf('<ol class="aws-iam-facts">') < details.indexOf("aws-iam-relation-figure"));
  assert.match(details, /<div class="aws-iam-relation-figure" aria-hidden="true">/);
  assert.match(details, /href="#aws-library-foundation-visual" data-aws-library-section="aws-library-foundation-visual"/);
  assert.ok(identities.includes('id="aws-library-foundation-visual"'), "a ligação tem destino");
});

test("CT-05: cenários de decisão fixos, com premissa antes do primeiro e sem usuário raiz nem negação explícita", () => {
  assert.equal(practice.title, "Do login ao resultado");
  assert.equal(practice.labelLang, "pt-BR");
  assert.deepEqual(Object.values(practice.labels), ["Falha na autenticação", "Autenticada; ação negada", "Autenticada; ação permitida"]);
  assert.deepEqual(practice.items.map(({ id, deepen }) => [id, Boolean(deepen)]).slice(-1), [["role-fora-da-pasta", true]]);
  assert.equal(practice.items.length, 5);
  assert.equal(practice.items.filter(({ deepen }) => deepen).length, 1);
  assert.match(practice.intro, /^Premissa de todos os cenários: uma conta AWS autônoma e fictícia, fora de qualquer organização/);
  const ids = Object.keys(practice.labels);
  for (const { id, options, answer, others, explanation, situation, reference } of practice.items) {
    assert.deepEqual(options, ids, id);
    assert.ok(options.includes(answer), id);
    assert.deepEqual(Object.keys(others).sort(), options.filter((option) => option !== answer).sort(), id);
    assert.ok(explanation.length > 40 && Object.values(others).every((other) => other.length > 20), id);
    assert.ok(reference && new URL(reference.url).hostname === "docs.aws.amazon.com", id);
    assert.doesNotMatch([situation, explanation, ...Object.values(others)].join(" "), /raiz|negação explícita|explicit deny|SCP/i, id);
  }
  assert.ok(practice.items.some(({ situation, answer }) => /MFA/.test(situation) && answer === "denied"), "MFA ativa e ação negada");
  assert.ok(new Set(practice.items.map(({ answer }) => answer)).size === 3, "os três desfechos aparecem");
  // A premissa vem antes do primeiro cenário e a resposta não está no HTML inicial.
  assert.ok(identities.indexOf(practice.intro.slice(0, 40)) < identities.indexOf('class="aws-decision"'));
  assert.match(identities, /aws-decisions/);
  for (const item of practice.items) assert.ok(!identities.includes(item.explanation), item.id);
  assert.match(identities, /data-aws-decision-check="identidades-e-permissoes\/mfa-incompleta"/);
});

test("CT-06: lista C1 a C6, três tarefas e comparação recolhida", () => {
  assert.deepEqual([...credentialsExplore.matchAll(/data-item="(C\d)"/g)].map(([, id]) => id), ["C1", "C2", "C3", "C4", "C5", "C6"]);
  assert.doesNotMatch(credentialsExplore, /type="checkbox"|<input/);
  assert.equal(data.rootProtection.tasks.length, 3);
  const deepen = [...credentialsExplore.matchAll(/<details class="aws-library-deepen[^"]*"([^>]*)>\s*<summary>([^<]*)<\/summary>/g)];
  assert.equal(deepen.length, 2);
  for (const [, attributes, summary] of deepen) {
    assert.doesNotMatch(attributes, /open/);
    assert.match(summary, /^Aprofundamento/);
  }
  const compare = text(credentialsExplore.match(/<details class="aws-library-deepen aws-iam-compare">[\s\S]*?<\/details>/)[0]);
  assert.match(compare, /conta autônoma.*conta-membro/i);
  assert.doesNotMatch(compare, /nem MFA/);
  assert.match(compare, /com todos os recursos do Organizations habilitados/);
  assert.match(text(credentialsExplore), /Exemplos de tarefas que exigem o usuário raiz/);
  assert.match(compare, /As SCPs da organização restringem inclusive o usuário raiz\. Elas não afetam a conta de gerenciamento/);
  assert.match(compare, /Não há SCP, porque a conta não faz parte de uma organização/);
  assert.ok(credentialsExplore.includes('data-aws-library-path="clf-c02/fundamentos/governanca-e-conformidade"'));
  assert.match(text(credentialsExplore), /A política de senha do IAM vale para usuários IAM e não se aplica à senha do usuário raiz/);
  // D1-01 (P3): a frase sobre as verificações de MFA "não aplicáveis" não entra no texto novo.
  assert.doesNotMatch(newText.join(" "), /não aplicável|não aplicáveis|not applicable|noncompliant/i);
});

test("CT-07: nenhum dado novo com forma de credencial, conta, ARN ou e-mail", () => {
  for (const entry of newText) {
    assert.doesNotMatch(entry, /\b(?:AKIA|ASIA)[A-Z0-9]{8,}\b/, entry);
    assert.doesNotMatch(entry, /\b\d{12}\b/, entry);
    assert.doesNotMatch(entry, /arn:aws|@[\w.-]+\.\w+/i, entry);
  }
});

test("CT-08: toda referência nova é https em docs.aws.amazon.com", () => {
  const added = {
    "identidades-e-permissoes": ["id_groups.html", "intro-structure.html", "id_credentials_mfa.html"],
    "credenciais-e-federacao": ["root-user-best-practices.html", "id_credentials_passwords_account-policy.html"],
  };
  for (const [id, files] of Object.entries(added)) {
    const urls = fundamentals.find((topic) => topic.id === id).references.map(({ url }) => url);
    for (const file of files) assert.ok(urls.some((url) => url.endsWith(`/${file}`)), `${id} ${file}`);
    for (const { label, url } of fundamentals.find((topic) => topic.id === id).references) {
      const parsed = new URL(url);
      assert.equal(parsed.protocol, "https:");
      assert.equal(parsed.hostname, "docs.aws.amazon.com");
      assert.ok(label.trim());
    }
  }
});

test("CT-09: o texto da main (glossário, tabela) segue igual e o fluxo estático tem quatro etapas", () => {
  const source = readFileSync(new URL("../frontend/data/aws-library/clf-c02/fundamentals/domain-2.js", import.meta.url), "utf8");
  for (const line of [
    '"Revise os acessos reais e ajuste a política ao menor conjunto suficiente. Permissões ausentes são negadas por padrão e uma negação explícita aplicável prevalece."',
    '["Role IAM", "Fornecer uma sessão com acesso delegado", "Confiança define quem assume a role. Permissões definem o que a sessão faz"],',
    '"Uma política de confiança identifica os principais que podem assumir uma role. Uma política de permissões determina as ações disponíveis à sessão.",',
    '"Uma política de identidade pode conceder acesso dentro dos limites da SCP do AWS Organizations aplicada à conta-membro."',
  ]) assert.ok(source.includes(line), line);
  const topic = fundamentals.find(({ id }) => id === "identidades-e-permissoes");
  assert.equal(topic.visual.rows.length, 4);
  assert.equal(data.iamFlow.nodes.length, 4);
  assert.equal(data.iamFlow.steps.length, 4);
  assert.equal([...identitiesExplore.match(/<ol class="aws-library-flow-detail"[^>]*>([\s\S]*?)<\/ol>/)[1].matchAll(/<li>/g)].length, 4);
  assert.match(identitiesExplore, /<ol class="aws-library-flow aws-library-flow-nodes" data-flow-visual="typed"/);
  assert.match(text(identitiesExplore), /Numa conta-membro de uma organização, as SCPs restringem inclusive o usuário raiz\. Por isso os cenários de prática usam usuários IAM e roles numa conta autônoma fictícia/);
});

test("CT-19: nenhum texto novo usa 'limite' ou 'limitar' para política de permissões", () => {
  for (const entry of newText) assert.doesNotMatch(entry, /limit/i, entry);
  const permissions = text(practice.items.at(-1).explanation);
  assert.match(permissions, /políticas de permissões da role concedem/);
});

test("ordem e índice: exploração e prática depois do exemplo, nas duas páginas (a prática só em identidades)", () => {
  const order = ["aws-library-foundation-visual", "aws-library-foundation-explore", "aws-library-foundation-practice"].map((id) => identities.indexOf(`id="${id}"`));
  assert.ok(order.every((position) => position > 0) && order[0] < order[1] && order[1] < order[2], order.join());
  assert.match(identities, /data-aws-library-section="aws-library-foundation-explore">Quem é quem no IAM</);
  assert.match(identities, /data-aws-library-section="aws-library-foundation-practice">Do login ao resultado</);
  assert.match(credentials, /data-aws-library-section="aws-library-foundation-explore">Proteja o usuário raiz da conta</);
  assert.doesNotMatch(credentials, /aws-library-foundation-practice/);
  assert.equal(section(identities, "foundation-explore").includes('class="aws-iam"'), true);
});

test("CSS do bloco #273: só tokens do Design System, sem cor fixa, animação ou transição", () => {
  const css = readFileSync(new URL("../frontend/aws-visual.css", import.meta.url), "utf8");
  const block = css.slice(css.indexOf("/* #273 ·"), css.indexOf("/* #108 ·")).replace(/\/\*[\s\S]*?\*\//g, "");
  assert.ok(block.includes(".aws-iam-card"), "bloco encontrado");
  assert.doesNotMatch(block, /#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/);
  assert.doesNotMatch(block, /animation|transition|@keyframes/);
});
