// Explorações de IAM (#273): "Quem é quem no IAM" em f:identidades-e-permissoes e "Proteja o usuário raiz da conta" em
// f:credenciais-e-federacao. Tudo é texto, lista, tabela e <details> nativo: sem script próprio, sem simulador e sem
// movimento. O estilo está em aws-visual.css, bloco "#273". A prática de cenários fixos usa decisionPractice
// (pages/aws-fundamentals.js), com os dados em data/aws-library/visual/decisions.js.
import { architectureFlow, flowIcon } from "./aws-visual-flows.js";
import { comparisonTable, routeAttrs } from "./pages/aws-library.js";
import { iamFlow, iamLinks, iamMap, iamRelations, rootProtection } from "./data/aws-library/visual/iam-identities.js";
import { e } from "./ui.js";

export const iamIdentitiesExplorerTitle = iamMap.title;
export const rootProtectionExplorerTitle = rootProtection.title;

// Nomes em inglês dentro do texto corrido recebem lang="en", como no resto das explorações. Os mais longos vêm antes.
const english = /\b(?:service control policies|administrative root|centralized root access|Reserved Instance Marketplace|AWS IAM Identity Center|IAM Identity Center|AWS Organizations|AWS account root user)\b/g;
const prose = (text) => e(text).replace(english, (term) => `<span lang="en">${term}</span>`);
const icon = (reference) => `<span class="aws-iam-icon" aria-hidden="true">${flowIcon(reference, 32)}</span>`;

function link(key) {
  const target = iamLinks[key];
  return target.path
    ? `<a class="text-link" ${routeAttrs(target.path)}>${e(target.label)}</a>`
    : `<a class="text-link" href="#${e(target.section)}" data-aws-library-section="${e(target.section)}">${e(target.label)}</a>`;
}

function card(item) {
  const english = `(<span lang="en">${e(item.english)}</span>${item.alias ? `; ${e(item.alias)}` : ""})`;
  return `<li class="aws-iam-card" data-identity="${e(item.id)}">
    <h3>${icon(item.visual)}<span>${e(item.name)} <span class="aws-iam-english">${english}</span></span></h3>
    <dl>
      <div><dt>O que é</dt><dd>${prose(item.what)}</dd></div>
      <div><dt>Credencial</dt><dd>${prose(item.credential)}</dd></div>
      <div><dt>Quem usa</dt><dd>${prose(item.who)}${item.link ? ` ${e(item.linkLead)} ${link(item.link)}.` : ""}</dd></div>
    </dl>
  </li>`;
}

function audiences() {
  const { title, items } = iamMap.audiences;
  return `<section class="aws-iam-audience" aria-labelledby="aws-iam-audience-title">
    <h3 id="aws-iam-audience-title">${e(title)}</h3>
    <ul>${items.map((item) => `<li data-audience="${e(item.id)}">${icon(item.visual)}<p><strong>${e(item.name)}.</strong> ${prose(item.text)}</p></li>`).join("")}</ul>
  </section>`;
}

function callouts() {
  return iamMap.callouts.map((item) => `<aside class="aws-iam-callout" data-callout="${e(item.id)}" aria-labelledby="aws-iam-callout-${e(item.id)}">
    <h3 id="aws-iam-callout-${e(item.id)}">${e(item.title)}</h3>
    <p>${prose(item.text)}${item.link ? ` ${e(item.linkLead)} ${link(item.link)}.` : ""}</p>
  </aside>`).join("");
}

// Etapas B: o mesmo percurso didático dos fundamentos, com a lista das etapas em texto abaixo do desenho.
function flow() {
  return `<figure class="aws-iam-path">
    <figcaption>${e(iamFlow.title)}</figcaption>
    <div class="aws-iam-flow aws-library-architecture-flow">${architectureFlow(iamFlow.steps, iamFlow.nodes, { nodes: iamFlow.visual })}</div>
    <p class="aws-iam-note">${prose(iamFlow.note)}</p>
  </figure>`;
}

// D: a lista vem antes e diz tudo; o desenho é decorativo (aria-hidden) e repete as mesmas relações.
function relations() {
  const { summary, facts, notes, columns, rows } = iamRelations;
  return `<details class="aws-library-deepen aws-iam-relations">
    <summary>${e(summary)}</summary>
    <ol class="aws-iam-facts">${facts.map((fact) => `<li>${e(fact)}</li>`).join("")}</ol>
    <ul class="aws-iam-notes">${notes.map((note) => `<li>${e(note)}</li>`).join("")}</ul>
    <div class="aws-iam-relation-figure" aria-hidden="true">
      <p class="aws-iam-relation-head">${columns.map((column) => `<span>${e(column)}</span>`).join("")}</p>
      ${rows.map((row) => `<p class="aws-iam-relation-row">${row.map((cell) => `<span>${e(cell)}</span>`).join("")}</p>`).join("")}
    </div>
    <p>${e(iamMap.cards.find(({ id }) => id === "policy").linkLead)} ${link("policies")}.</p>
  </details>`;
}

export function iamIdentitiesExplorer() {
  return `<div class="aws-iam">
    <figure class="aws-iam-map">
      <figcaption>${e(iamMap.intro)}</figcaption>
      <ul class="aws-iam-cards">${iamMap.cards.map(card).join("")}</ul>
    </figure>
    ${audiences()}
    ${callouts()}
    ${flow()}
    ${relations()}
  </div>`;
}

export function rootProtectionExplorer() {
  const { intro, checklistTitle, checklist, tasksTitle, tasks, comparison } = rootProtection;
  return `<div class="aws-iam">
    <p>${prose(intro)}</p>
    <section class="aws-iam-checklist" aria-labelledby="aws-iam-checklist-title">
      <h3 id="aws-iam-checklist-title">${e(checklistTitle)}</h3>
      <ul>${checklist.map((item) => `<li data-item="${e(item.id)}"><p>${prose(item.text)}</p>${item.deepen ? `<details class="aws-library-deepen">
        <summary>${e(item.deepen.summary)}</summary><p>${prose(item.deepen.text)}</p></details>` : ""}</li>`).join("")}</ul>
    </section>
    <section class="aws-iam-tasks" aria-labelledby="aws-iam-tasks-title">
      <h3 id="aws-iam-tasks-title">${e(tasksTitle)}</h3>
      <ul>${tasks.map((task) => `<li>${prose(task)}</li>`).join("")}</ul>
    </section>
    <details class="aws-library-deepen aws-iam-compare">
      <summary>${e(comparison.summary)}</summary>
      <p>${prose(comparison.intro)}</p>
      ${comparisonTable({ caption: comparison.caption, headers: comparison.headers, rows: comparison.rows })}
      <p>${e(comparison.linkLead)} ${link("governance")}.</p>
    </details>
  </div>`;
}
