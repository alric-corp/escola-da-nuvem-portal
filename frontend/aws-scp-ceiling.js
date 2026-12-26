// Teto da SCP: visualização estática de IAM Policy × SCP (#277, entregas E1 a E4). Sem estado, sem reinício e sem
// JavaScript de interação: o aluno lê. O resultado de cada combinação vem escrito nos dados (data/aws-library/visual/scp-ceiling.js),
// que também traz a tabela de rótulos compartilhada e a resolução do teto no caminho. Sem simulador (E5) e sem a vista da
// hierarquia (E6): ambas dependem de decisões e da árvore da #276 e ficam fora desta parte.
import { comparisonTable, officialLink } from "./pages/aws-library.js";
import {
  scpCore, scpIntersection, scpMatrix, scpModel, scpOutcomeLabel, scpOutcomeLabels, scpReviewedAt, scpScenario, scpScenarios, scpScope,
  scpScopeCases, scpSourceRefs, scpSources, scpTruthTable,
} from "./data/aws-library/visual/scp-ceiling.js";
import { e } from "./ui.js";

export const scpCeilingTitle = "IAM Policy × SCP: o teto da SCP";

// Termos em inglês recebem `lang`, para o leitor de tela trocar a pronúncia.
const englishTerms = /\b(?:Service Control Policy|service-linked roles?|root user|permissions boundary|Resource Control Policies|FullAWSAccess|Allow|Deny)\b/g;
const prose = (text) => e(text).replace(englishTerms, (term) => `<span lang="en">${term}</span>`);

const sourceById = Object.fromEntries(scpSources.map((source) => [source.id, source]));
const sourceLine = (key) => `<p class="aws-scp-sources">Fontes oficiais: ${scpSourceRefs[key]
  .map((id) => officialLink(sourceById[id])).filter(Boolean).join(" · ")}</p>`;

const outcomeByTruthId = Object.fromEntries(scpTruthTable.map((row) => [row.id, row]));
const outcomeLabel = (row) => scpOutcomeLabel(row.expected);

const heading = (id, text) => `<h3 id="${id}">${e(text)}</h3>`;

function core() {
  return `<section class="aws-scp-core" aria-labelledby="aws-scp-core-title">
    ${heading("aws-scp-core-title", scpCore.title)}
    <p>${prose(scpCore.intro)}</p>
    ${sourceLine("core")}
  </section>`;
}

function scenario() {
  return `<section class="aws-scp-scenario" aria-labelledby="aws-scp-scenario-title">
    ${heading("aws-scp-scenario-title", scpScenario.title)}
    <ul class="aws-scp-scenario-list">
      <li>${prose(scpScenario.organization)}</li>
      <li>${prose(scpScenario.principal)}</li>
      <li>${prose(scpScenario.ceiling)}</li>
      <li>${prose(scpScenario.premise)}</li>
    </ul>
    <div class="aws-scp-model">
      <p>${prose(scpModel.intro)}</p>
      <ul>${scpModel.outOfModel.map((item) => `<li>${prose(item)}</li>`).join("")}</ul>
      <p class="aws-scp-checked">Fatos conferidos na documentação oficial em ${e(scpReviewedAt.split("-").reverse().join("/"))}.</p>
    </div>
  </section>`;
}

// Interseção de dois conjuntos. É decorativa: a tabela e a lista de regiões dizem tudo em texto.
function intersection() {
  return `<figure class="aws-scp-intersection">
    <svg class="aws-scp-venn" viewBox="0 0 280 130" width="280" height="130" aria-hidden="true" focusable="false">
      <circle cx="105" cy="65" r="55" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-width="2"></circle>
      <circle cx="175" cy="65" r="55" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-width="2" stroke-dasharray="6 4"></circle>
      <text x="70" y="62" text-anchor="middle" font-size="11" fill="currentColor">IAM concede</text>
      <text x="210" y="62" text-anchor="middle" font-size="11" fill="currentColor">Teto da SCP</text>
      <text x="140" y="69" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">Permitido</text>
    </svg>
    <figcaption>
      <p><strong>${e(scpIntersection.title)}.</strong> ${prose(scpIntersection.text)}</p>
      <ul class="aws-scp-regions">${scpIntersection.regions.map((region) =>
        `<li data-region="${e(region.id)}"><strong>${e(region.result)}.</strong> ${prose(region.name)}.</li>`).join("")}</ul>
    </figcaption>
  </figure>`;
}

function matrix() {
  const rows = scpMatrix.rows.map(({ label, cells }) => [label, ...cells.map((cell) =>
    `${scpOutcomeLabels[cell.reason].label}. ${cell.text}`)]);
  return `<section class="aws-scp-matrix" aria-labelledby="aws-scp-matrix-title">
    ${heading("aws-scp-matrix-title", "Matriz de três estados")}
    <p>Duas perguntas decidem o resultado: a política baseada em identidade concede a ação? E a ação está dentro do teto da SCP?</p>
    ${intersection()}
    ${comparisonTable({ caption: scpMatrix.caption, headers: [scpMatrix.rowHeader, ...scpMatrix.columns], rows })}
    ${sourceLine("matrix")}
  </section>`;
}

function card(item) {
  const row = outcomeByTruthId[item.outcome];
  return `<article class="aws-scp-card" data-state="${item.state}" aria-labelledby="${item.id}-title">
    <h4 id="${item.id}-title">${e(item.title)}</h4>
    <dl>
      <div><dt>Situação</dt><dd>${prose(item.situation)}</dd></div>
      <div><dt>Resultado</dt><dd><strong>${e(outcomeLabel(row))}</strong></dd></div>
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
    ${comparisonTable({
      caption: "O resultado de cada combinação, com o motivo",
      headers: ["Combinação", "Concessão", "Teto da SCP", "Resultado e motivo"],
      rows,
    })}
    ${sourceLine("matrix")}
  </section>`;
}

function scope() {
  const rows = scpScopeCases.map((item) => [item.id, item.who, item.situation, item.result, item.text]);
  return `<details class="aws-library-deepen aws-scp-scope">
    <summary>${e(scpScope.summary)}</summary>
    <ul>${scpScope.rules.map((rule) => `<li>${prose(rule)}</li>`).join("")}</ul>
    <p>${prose(scpScope.member)}</p>
    ${comparisonTable({ caption: scpScope.table.caption, headers: ["Caso", ...scpScope.table.headers], rows })}
    ${sourceLine("scope")}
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
