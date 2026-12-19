// Explorações da organização fictícia do AWS Organizations (#276).
// Governança: árvore, seleção de OU, antes e depois, termos e AWS Control Tower. Cobrança: cobrança consolidada.
// A seleção usa rádios nativos, sem JavaScript: o CSS (aws-visual.css, bloco "#276") destaca as contas da OU escolhida e
// mostra só o painel dela. Sem suporte a :has(), os cinco painéis aparecem em sequência, cada um com título, sem perda
// de conteúdo. Nenhum controle anexa política; nada aqui calcula permissão (salvaguardas G1 a G5 da #276).
import { challengePath } from "./aws-challenges-navigation.js";
import { organizationTree, accountsUnder, pathTo } from "./data/aws-library/visual/organization-tree.js";
import { pictogram } from "./aws-visual-pictograms.js";
import { comparisonTable, officialLink, routeAttrs } from "./pages/aws-library.js";
import { e } from "./ui.js";

export const organizationExplorerTitle = "Explore a organização";
export const billingExplorerTitle = "Veja a cobrança consolidada";

const { nodes, terms, sources } = organizationTree;
const byId = new Map(nodes.map((item) => [item.id, item]));
const label = (id) => byId.get(id).label;
const pathText = (id) => pathTo(id).map(label).join(" › ");
const ous = nodes.filter(({ kind }) => kind === "ou");
const countText = (id) => {
  const count = accountsUnder(id).length;
  return count === 1 ? "1 conta" : `${count} contas`;
};
// Termos em inglês levam lang="en" para o leitor de tela; o restante é português.
const english = /\b(root user|Reserved Instances|Savings Plans|landing zone|AWS Control Tower|AWS Organizations|AWS Service Catalog|AWS IAM Identity Center)\b/g;
const prose = (text) => e(text).replace(english, (match) => `<span lang="en">${match}</span>`);
const icon = (name) => `<span class="aws-org-icon" aria-hidden="true">${pictogram(name, 22)}</span>`;
const source = (index) => officialLink(sources[index]);
const sourceList = (indexes) =>
  `<ul class="aws-library-source-links aws-org-sources">${indexes.map((index) => `<li>${source(index)}</li>`).join("")}</ul>`;

function treeNode(item) {
  if (item.kind === "account") {
    const management = item.role === "management";
    // Só as contas-membro recebem "Abrangida": a conta de gerenciamento não sofre SCP.
    const under = ous.filter(({ id }) => pathTo(item.id).includes(id)).map(({ id }) => id).join(" ");
    return `<li class="aws-org-account" data-node="${e(item.id)}" data-under="${e(under)}">
      <span class="aws-org-node">${icon(management ? "billing" : "account")}<strong>${e(item.label)}</strong>
        ${management ? '<span class="aws-org-tag">Conta pagadora</span>' : '<span class="aws-org-reach">Abrangida</span>'}</span>
      <span class="aws-org-purpose">${prose(item.purpose)}</span>
    </li>`;
  }
  const kids = `<ul>${nodes.filter(({ parent }) => parent === item.id).map(treeNode).join("")}</ul>`;
  if (item.kind === "root") {
    return `<li class="aws-org-root" data-node="${e(item.id)}">
      <span class="aws-org-node">${icon("building")}<strong>${e(item.label)}</strong></span>
      <span class="aws-org-purpose">${prose(item.purpose)}</span>${kids}</li>`;
  }
  return `<li class="aws-org-ou" data-node="${e(item.id)}"><details open>
    <summary><span class="aws-org-node">${icon("folder")}<strong>${e(item.label)}</strong> <span class="aws-org-count">(${countText(item.id)})</span></span></summary>
    <p class="aws-org-purpose">${prose(item.purpose)}</p>${kids}</details></li>`;
}

function picker() {
  const options = [["none", "Nenhuma OU"], ...ous.map(({ id, label: text }) => [id, `${text} (${countText(id)})`])];
  return `<fieldset class="aws-org-picker">
    <legend>Escolha uma OU para ver as contas que ela abrange</legend>
    <div class="aws-org-options">${options.map(([value, text]) => `<label>
      <input type="radio" name="aws-org-ou" value="${e(value)}"${value === "none" ? " checked" : ""}> <span>${e(text)}</span></label>`).join("")}</div>
  </fieldset>`;
}

function panel(ou) {
  const accounts = accountsUnder(ou.id);
  const nested = ous.some(({ parent }) => parent === ou.id);
  return `<section class="aws-org-panel" data-ou="${e(ou.id)}" aria-labelledby="aws-org-panel-${e(ou.id)}">
    <h4 id="aws-org-panel-${e(ou.id)}">${e(ou.label)}</h4>
    <p class="aws-org-path">Caminho: ${e(pathText(ou.id))}</p>
    <p>Uma política anexada a esta OU alcança estas contas${nested ? ", inclusive as das OUs abaixo dela" : ""}:</p>
    <ul class="aws-org-reached">${accounts.map((id) => `<li><strong>${e(label(id))}</strong><span class="aws-org-path">${e(pathText(id))}</span></li>`).join("")}</ul>
    <p>Alcançar não é conceder: uma política de controle de serviços (SCP) não concede permissões. Uma política baseada em identidade pode conceder acesso dentro das permissões máximas que a SCP deixa disponíveis na conta-membro. ${source(3)}</p>
  </section>`;
}

const idlePanel = `<section class="aws-org-panel" data-ou="none" aria-labelledby="aws-org-panel-none">
    <h4 id="aws-org-panel-none">Nenhuma OU escolhida</h4>
    <p>Escolha uma OU para ver as contas que ela abrange. A raiz da organização não está na lista: o alcance de uma política anexada à raiz depende do tipo de política.</p>
  </section>`;

function tree() {
  const root = nodes.find(({ kind }) => kind === "root");
  const accounts = nodes.filter(({ kind }) => kind === "account");
  return `<figure class="aws-org-figure">
    <figcaption>Organização fictícia: uma loja virtual com contas separadas por finalidade.</figcaption>
    <ul class="aws-org-tree">${treeNode(root)}</ul>
    <details class="aws-library-deepen aws-org-paths">
      <summary>Ver a hierarquia como lista de caminhos</summary>
      <ul>${accounts.map(({ id }) => `<li>${e(pathText(id))}</li>`).join("")}</ul>
    </details>
  </figure>`;
}

function notes() {
  return `<ul class="aws-org-notes">
    <li>A conta de gerenciamento cria a organização, cria e convida contas e anexa políticas. Ela também paga as cobranças de todas as contas da organização.</li>
    <li>OUs agrupam contas, e uma OU pode conter outras OUs. Os recursos ficam nas contas, não nas OUs.</li>
  </ul>`;
}

function glossary() {
  return `<div class="aws-org-terms"><h3>Termos desta exploração</h3>
    <dl>${Object.values(terms).map(({ pt, en, note }) => `<div><dt>${e(pt)} <span lang="en">(${e(en)})</span></dt>${note ? `<dd>${e(note)}</dd>` : ""}</div>`).join("")}</dl>
  </div>`;
}

const comparisonRows = [
  ["Pagamento", "Cada conta paga a própria fatura.",
    "A conta de gerenciamento paga as cobranças de todas as contas-membro, com um método de pagamento."],
  ["Separação", "Cada conta é um limite de recursos, segurança e custos.",
    "As contas continuam separadas. A organização não junta os recursos."],
  ["Agrupamento", "Cada conta é tratada uma a uma.",
    "OUs agrupam contas, e uma OU pode conter outras OUs."],
  ["Políticas", "Cada conta mantém os próprios controles.",
    "Uma política anexada a uma OU vale para as contas dessa OU e das OUs abaixo dela, e uma política anexada a uma conta vale para essa conta. Uma SCP anexada à raiz vale para as contas-membro e não vale para a conta de gerenciamento, que nenhuma SCP afeta. A SCP não concede permissões: uma política baseada em identidade concede acesso dentro das permissões máximas que a SCP deixa disponíveis."],
  ["Visão de custos", "Cada conta vê só os próprios custos.",
    "A conta de gerenciamento vê os custos combinados e um relatório por conta-membro."],
  ["Descontos", "Cada conta usa só o próprio consumo.",
    "O uso combinado pode compartilhar descontos por volume, de Reserved Instances e de Savings Plans."],
];

function beforeAfter() {
  return `<div class="aws-org-compare"><h3>Antes e depois do AWS Organizations</h3>
    ${comparisonTable({
      caption: "Contas isoladas e contas em uma organização",
      headers: ["Aspecto", "Contas administradas isoladamente", "Com AWS Organizations"],
      rows: comparisonRows,
    })}
    <div class="aws-org-confuse"><h4>Não confunda</h4><ul>
      <li>OU não é conta: a OU agrupa contas, e os recursos ficam nas contas.</li>
      <li>OU não é conjunto de permissões do AWS IAM Identity Center, que é um modelo de políticas atribuído a pessoas em contas. Veja o <a class="text-link" ${routeAttrs("clf-c02/comparador/iam-cognito-identity-center")}>Comparador de IAM, Cognito e IAM Identity Center</a>.</li>
      <li>A raiz da organização é o contêiner mais alto da hierarquia. Não é o usuário raiz de uma conta.</li>
    </ul></div>
    <details class="aws-library-deepen">
      <summary>Aprofundar: organização só com cobrança consolidada</summary>
      <p>Uma organização pode habilitar só os recursos de cobrança consolidada. Nesse modo, não há SCPs: elas existem apenas em organizações com todos os recursos habilitados.</p>
    </details>
  </div>`;
}

function controlTower() {
  return `<div class="aws-org-tower"><h3>Organizations e Control Tower</h3>
    <p>O AWS Organizations organiza contas, OUs, políticas e cobrança. O AWS Control Tower monta e governa uma landing zone sobre o Organizations, com controles preventivos, de detecção e proativos. Veja as fichas
    <a class="text-link" ${routeAttrs("clf-c02/organizations")}>AWS Organizations</a> e
    <a class="text-link" ${routeAttrs("clf-c02/control-tower")}>AWS Control Tower</a>.</p>
  </div>`;
}

export function organizationExplorer() {
  return `<div class="aws-org">
    <div class="aws-org-explore">
      <h3>Uma organização fictícia</h3>
      ${picker()}
      ${tree()}
      <div class="aws-org-panels" aria-live="polite">${idlePanel}${ous.map(panel).join("")}</div>
    </div>
    ${notes()}
    ${glossary()}
    ${beforeAfter()}
    ${controlTower()}
    ${sourceList([0, 1, 2, 3, 5])}
  </div>`;
}

export function billingExplorer() {
  const members = accountsUnder("raiz-organizacao").filter((id) => byId.get(id).role === "member");
  const payer = nodes.find(({ role }) => role === "management");
  return `<div class="aws-org aws-org-billing">
    <figure class="aws-bill-figure">
      <figcaption>As contas-membro enviam o uso para a conta de gerenciamento, que recebe a fatura consolidada e paga as cobranças de todas elas. Os valores não aparecem: o cenário é fictício.</figcaption>
      <div class="aws-bill-flow">
        <ul class="aws-bill-members" aria-label="Contas-membro da organização fictícia">${members.map((id) =>
    `<li>${icon("account")}<span>${e(label(id))}</span></li>`).join("")}</ul>
        <span class="aws-bill-arrow" aria-hidden="true">→</span>
        <div class="aws-bill-payer">${icon("billing")}<strong>${e(payer.label)}</strong>
          <span>Recebe a fatura consolidada e paga as cobranças.</span></div>
      </div>
    </figure>
    <ul class="aws-org-notes">
      <li>A conta de gerenciamento paga as cobranças de todas as contas-membro. A organização usa um único método de pagamento.</li>
      <li>A fatura de cada conta-membro é só informativa. A conta de gerenciamento pode realocar os descontos que a conta recebe.</li>
      <li>Com acesso à conta de gerenciamento, vê-se a visão combinada das cobranças e um relatório de custos de cada conta-membro.</li>
      <li>O uso de todas as contas pode ser combinado. Isso compartilha descontos por volume, de Reserved Instances e de Savings Plans, e pode resultar em cobrança menor do que a de contas avulsas.</li>
      <li>A cobrança consolidada é oferecida sem custo adicional.</li>
      <li>Para saber o custo de cada equipe dentro de uma mesma conta, use as tags de alocação de custos.</li>
    </ul>
    <p>Para praticar a decisão, faça o desafio <a class="text-link" ${routeAttrs(challengePath("clf-gerenciamento-financeiro"))}>Gerenciamento financeiro</a>.</p>
    ${sourceList([4, 1])}
  </div>`;
}
