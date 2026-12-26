// Teto da SCP (#277, E1 a E4). Os exemplos fixos usam a organização fictícia do #276.
import { comparisonTable, officialLink } from "./pages/aws-library.js";
import { organizationTree, pathTo } from "./data/aws-library/visual/organization-tree.js";
import {
  scpCore, scpIntersection, scpMatrix, scpModel, scpOutcomeLabel, scpOutcomeLabels, scpReviewedAt, scpScenario, scpScenarios, scpScope,
  scpScopeCases, scpSourceRefs, scpSources, scpTruthTable,
} from "./data/aws-library/visual/scp-ceiling.js";
import { e } from "./ui.js";

export const scpCeilingTitle = "Política do IAM e o teto da SCP";

// Termos em inglês recebem `lang`, para o leitor de tela trocar a pronúncia.
const englishTerms = /\b(?:Service Control Polic(?:y|ies)|Identity and Access Management|service-linked roles?|root user|permissions boundary|Resource Control Policies|Enterprise Support|FullAWSAccess|Allow|Deny|bucket|roles?)\b/gi;
const prose = (text) => e(text).replace(englishTerms, (term) => `<span lang="en">${term}</span>`);

const sourceById = Object.fromEntries(scpSources.map((source) => [source.id, source]));
const sourceLine = (key) => `<p class="aws-scp-sources">Fontes oficiais: ${scpSourceRefs[key]
  .map((id) => officialLink(sourceById[id])).filter(Boolean).join(" · ")}</p>`;

const outcomeByTruthId = Object.fromEntries(scpTruthTable.map((row) => [row.id, row]));
const outcomeLabel = (row) => scpOutcomeLabel(row.expected);
const labels = new Map(organizationTree.nodes.map(({ id, label }) => [id, label]));

const heading = (id, text) => `<h3 id="${id}">${e(text)}</h3>`;

function core() {
  return `<section class="aws-scp-core" aria-labelledby="aws-scp-core-title">
    ${heading("aws-scp-core-title", scpCore.title)}
    <p>${prose(scpCore.intro)}</p>
    ${sourceLine("core")}
  </section>`;
}

function scenario() {
  const path = pathTo(scpScenario.accountId).map((id) => labels.get(id)).join(" › ");
  return `<section class="aws-scp-scenario" aria-labelledby="aws-scp-scenario-title">
    ${heading("aws-scp-scenario-title", scpScenario.title)}
    <p>${prose(scpScenario.organization)}</p>
    <dl class="aws-scp-terms">${scpScenario.terms.map(({ term, definition }) =>
      `<div><dt>${prose(term)}</dt><dd>${prose(definition)}</dd></div>`).join("")}</dl>
    <p class="aws-scp-path"><strong>Caminho da conta:</strong> ${e(path)}</p>
    <ul class="aws-scp-scenario-list">
      <li>${prose(scpScenario.principal)}</li>
      <li>${prose(scpScenario.ceiling)}</li>
      <li>${prose(scpScenario.premise)}</li>
    </ul>
    <p>${prose(scpModel.intro)}</p>
  </section>`;
}

// Interseção de dois conjuntos. É decorativa: a tabela e a lista de regiões dizem tudo em texto.
function intersection() {
  return `<figure class="aws-scp-intersection">
    <svg class="aws-scp-venn" viewBox="0 0 280 144" aria-hidden="true" focusable="false">
      <circle cx="99" cy="68" r="58" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-width="2"></circle>
      <circle cx="180" cy="68" r="58" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-width="2" stroke-dasharray="6 4"></circle>
      <g fill="currentColor" text-anchor="middle" dominant-baseline="central">
        <text x="139.5" y="68">1</text>
        <text x="195" y="68">2</text>
        <text x="84" y="68">3</text>
        <text x="248" y="116">4</text>
      </g>
    </svg>
    <figcaption>
      <p><strong>${e(scpIntersection.title)}.</strong> ${prose(scpIntersection.text)}</p>
      <p>O círculo contínuo representa o que o IAM concede. O tracejado representa o teto da SCP.</p>
      <ol class="aws-scp-regions">${scpIntersection.regions.map((region) =>
        `<li data-region="${e(region.id)}"><strong>${e(region.result)}.</strong> ${prose(region.name)}.</li>`).join("")}</ol>
    </figcaption>
  </figure>`;
}

function matrix() {
  const rows = scpMatrix.rows.map(({ label, cells }) => [label, ...cells.map((cell) =>
    `${cell.result ?? scpOutcomeLabels[cell.reason].label}. ${cell.text}`)]);
  return `<section class="aws-scp-matrix" aria-labelledby="aws-scp-matrix-title">
    ${heading("aws-scp-matrix-title", "Matriz de concessão e teto")}
    <p>Duas perguntas decidem o resultado: a política baseada em identidade concede a ação? E a ação está dentro do teto da SCP?</p>
    ${intersection()}
    ${comparisonTable({ caption: scpMatrix.caption, headers: [scpMatrix.rowHeader, ...scpMatrix.columns], rows, renderText: prose })}
    ${sourceLine("matrix")}
  </section>`;
}

function card(item) {
  const row = outcomeByTruthId[item.outcome];
  return `<article class="aws-scp-card" data-state="${item.state}" aria-labelledby="${item.id}-title">
    <h4 id="${item.id}-title">${e(item.title)}</h4>
    <dl>
      <div><dt>Situação</dt><dd>${prose(item.situation)}</dd></div>
      <div><dt>Resultado</dt><dd><strong>${prose(outcomeLabel(row))}</strong></dd></div>
      <div><dt>Motivo</dt><dd>${prose(item.reason)}</dd></div>
    </dl>
    ${sourceLine(item.id)}
  </article>`;
}

function scenarios() {
  return `<section class="aws-scp-scenarios" aria-labelledby="aws-scp-scenarios-title">
    ${heading("aws-scp-scenarios-title", "Três cenários, um para cada estado")}
    <div class="aws-scp-cards">${scpScenarios.map(card).join("")}</div>
  </section>`;
}

function explanation() {
  const rows = scpTruthTable.map((row, index) => [`Combinação ${index + 1}`, row.grant, row.ceiling, `${outcomeLabel(row)}. ${row.text}`]);
  return `<section class="aws-scp-explanation" aria-labelledby="aws-scp-explanation-title">
    ${heading("aws-scp-explanation-title", "Como ler o resultado")}
    <ul class="aws-scp-reading">
      <li>${prose(scpCore.notGrant)}</li>
      <li>${prose(scpCore.inside)}</li>
      <li>${prose(scpCore.outside)}</li>
    </ul>
    <details class="aws-library-deepen aws-scp-combinations">
      <summary>Compare as seis combinações</summary>
      ${comparisonTable({
        caption: "O resultado de cada combinação, com o motivo",
        headers: ["Combinação", "Concessão", "Teto da SCP", "Resultado e motivo"],
        rows, renderText: prose,
      })}
      <p>Ficam fora do modelo:</p>
      <ul>${scpModel.outOfModel.map((item) => `<li>${prose(item)}</li>`).join("")}</ul>
      ${sourceLine("matrix")}
    </details>
  </section>`;
}

function scope() {
  const rows = scpScopeCases.map(({ who, situation, result, text }) => [who, situation, result, text]);
  return `<details class="aws-library-deepen aws-scp-scope">
    <summary>${e(scpScope.summary)}</summary>
    <ul>${scpScope.rules.map((rule) => `<li>${prose(rule)}</li>`).join("")}</ul>
    ${comparisonTable({
      caption: scpScope.table.caption, headers: scpScope.table.headers, rows, renderText: prose,
      rowNotes: scpScopeCases.map(({ id }) => sourceLine(id)),
    })}
    ${sourceLine("scope")}
    <p class="aws-scp-checked">Fatos conferidos na documentação oficial em <time datetime="${e(scpReviewedAt)}">${e(scpReviewedAt.split("-").reverse().join("/"))}</time>.</p>
  </details>`;
}

// `rootTermIntroduced`: a tela já apresentou o "usuário raiz (root user)" antes deste bloco. Na primeira ocorrência de cada tela
// o termo leva o nome oficial em inglês; nas demais, só "usuário raiz".
export function scpCeilingExplorer({ rootTermIntroduced = false } = {}) {
  const html = `<div class="aws-scp">
    ${core()}
    ${scenario()}
    ${matrix()}
    ${scenarios()}
    ${explanation()}
    ${scope()}
  </div>`;
  if (rootTermIntroduced) return html;
  return html.replace(/(usu[aá]rio raiz)(?! \(<span lang="en">root user)/i, (match) => `${match} (<span lang="en">root user</span>)`);
}
