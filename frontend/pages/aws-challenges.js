import { awsIconTile } from "../aws-library-icons.js";
import { comparisonPath, comparisonReference, getComparison } from "../aws-comparisons/index.js";
import { challengeCatalogPath, challengePath } from "../aws-challenges-navigation.js";
import { mountChallenge } from "../aws-challenges-interaction.js";
import { createChallengeProgress } from "../aws-challenges-storage.js";
import { challengeCatalog, challengeCertification } from "../data/aws-challenges/catalog.js";
import { storageCosts } from "../data/aws-challenges/storage-costs.js";
import { applicationIntegration } from "../data/aws-challenges/application-integration.js";
import { demo, e } from "../ui.js";
import { libraryBreadcrumbs, libraryRouteLink, officialLink } from "./aws-library.js";

const definitions = new Map([storageCosts, applicationIntegration].map((item) => [item.id, item]));
const mounted = new WeakMap();
const date = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeZone: "UTC" });
const notice = "A validação editorial e conceitual compara sua montagem com os requisitos deste cenário. Uma arquitetura real exige testes próprios de operação, entrega de mensagens, custo e segurança.";
const participation = "Seu histórico de participação fica neste navegador. Ele registra as validações e os requisitos atendidos.";

function progressStore(me) {
  let storage;
  try { storage = window.localStorage; } catch { /* Navegador sem armazenamento disponível. */ }
  return createChallengeProgress({
    ownerId: me.userId || me.email, certification: challengeCertification,
    memoryOnly: demo || !me.userId, storage, locks: navigator.locks,
  });
}

const tile = (item, size) => awsIconTile(...item.icon, { size, eager: true });
const optionVisual = (item) => `${tile(item, 34)}<span>${e(item.name)}</span>`;

function catalog(certification, me) {
  const store = progressStore(me);
  return `${libraryBreadcrumbs(certification, [["Desafios conceituais"]])}
    <header class="aws-library-hero aws-challenge-hero">
      <div class="aws-library-hero-copy">
        <h1 tabindex="-1">Desafios conceituais AWS</h1>
        <p>Use os requisitos de uma loja fictícia para montar soluções com serviços AWS. Escolha por onde começar.</p>
      </div>
    </header>
    <div class="aws-challenge-catalog">${challengeCatalog.map((entry) => {
      const progress = store.read(entry);
      return `<article class="aws-challenge-catalog-card">
        ${tile(entry, 48)}
        <div class="aws-challenge-catalog-copy">
          <p class="aws-library-exam-code">Tarefa ${e(entry.task)} · CLF-C02</p>
          <h2>${e(entry.title)}</h2>
          <p>${e(entry.description)}</p>
          ${progress ? `<p>Última validação em <time datetime="${e(progress.lastValidatedAt)}">${e(date.format(new Date(progress.lastValidatedAt)))}</time>.
            ${progress.metRequirements.length} requisitos atendidos nessa tentativa. ${progress.attempts} ${progress.attempts === 1 ? "validação" : "validações"}.</p>` :
            "<p>Ainda sem validação.</p>"}
          ${libraryRouteLink(challengePath(entry.id), `Abrir desafio de ${entry.title.toLocaleLowerCase("pt-BR")}`, "button secondary")}
        </div>
      </article>`;
    }).join("")}</div>
    <p class="aws-challenge-local">${e(demo ? "Na demonstração, o histórico fica na memória desta aba." : participation)}</p>`;
}

function criteria(definition, ids, showId = false) {
  return `<ul class="aws-challenge-criteria">${ids.map((id) => {
    const { label, text } = definition.requirements[id];
    return `<li>${showId ? `<strong>${e(label)}</strong> ` : ""}<span>${e(text)}</span></li>`;
  }).join("")}</ul>`;
}

function factTable({ title, caption, columns, rows, note }) {
  return `<details class="aws-challenge-disclosure">
    <summary>${e(title)}</summary>
    <div class="table-scroll aws-challenge-facts" data-scroll-label="aws-challenge-facts-caption">
      <table><caption id="aws-challenge-facts-caption">${e(caption)}</caption>
        <thead><tr>${columns.map((column) => `<th scope="col">${e(column)}</th>`).join("")}</tr></thead>
        <tbody>${rows.map(([name, ...values]) => `<tr><th scope="row">${e(name)}</th>${values.map((value) => `<td>${e(value)}</td>`).join("")}</tr>`).join("")}</tbody>
      </table>
    </div>
    <p>${e(note)}</p>
  </details>`;
}

function briefing(definition) {
  const { assumptions, assumptionNote, scenarioRequirements, calculator } = definition;
  return `<div class="aws-challenge-briefing${scenarioRequirements ? " aws-challenge-briefing-split" : ""}">
    <section class="aws-challenge-scenario" aria-labelledby="aws-challenge-scenario">
      <h2 id="aws-challenge-scenario">Cenário</h2>
      <p>${e(definition.scenario)}</p>
      ${scenarioRequirements ? assumptions.map(([title, description]) => `<p><strong>${e(title)}</strong> ${e(description)}</p>`).join("") : ""}
      ${!scenarioRequirements ? '<p>Uma classe pode ser usada em mais de um conjunto.</p>' : ""}
    </section>
    ${scenarioRequirements ? `<section class="aws-challenge-requirements" aria-labelledby="aws-challenge-requirements">
      <h2 id="aws-challenge-requirements">Requisitos</h2>
      ${criteria(definition, scenarioRequirements, true)}
    </section>` : `<section class="aws-challenge-requirements" aria-labelledby="aws-challenge-requirements">
      <h2 id="aws-challenge-requirements">Hipóteses do exercício</h2>
      <ol class="aws-challenge-assumptions">${assumptions.map(([title, description]) => `<li><strong>${e(title)}</strong> ${e(description)}</li>`).join("")}</ol>
      <p>${e(assumptionNote)}</p>
      ${calculator ? `<a class="text-link" href="${e(calculator.url)}" target="_blank" rel="noopener noreferrer">${e(calculator.label)}
        <span class="sr-only"> (abre em nova aba)</span></a>` : ""}
      ${definition.factTable ? factTable(definition.factTable) : ""}
    </section>`}
    <p class="aws-challenge-notice">${e(notice)}</p>
  </div>`;
}

function slotCard(definition, slot) {
  const showRequirements = !definition.scenarioRequirements;
  const id = e(slot.id);
  return `<article class="aws-challenge-slot-card" data-challenge-drop="${id}" aria-labelledby="aws-challenge-title-${id}">
    <div class="aws-challenge-slot-copy">
      <h3 id="aws-challenge-title-${id}">${e(slot.title)}</h3>
      <p>${e(slot.description)}</p>
      ${showRequirements ? criteria(definition, slot.requirements) : ""}
    </div>
    <div class="aws-challenge-slot-controls">
      <button type="button" class="aws-challenge-target" id="aws-challenge-slot-${id}" data-challenge-slot="${id}"></button>
      <button type="button" class="aws-challenge-remove" id="aws-challenge-remove-${id}" data-challenge-remove="${id}"
        aria-label="Remover de ${e(slot.title)}" hidden>Remover</button>
      <p class="aws-challenge-component-status" id="aws-challenge-status-${id}" data-challenge-status="${id}" hidden></p>
    </div>
  </article>`;
}

function diagramNode(definition, step) {
  return step.slot ? slotCard(definition, definition.slots.find(({ id }) => id === step.slot)) :
    `<div class="aws-challenge-fixed-node">
      <strong>${e(step.title)}</strong>${step.description ? `<p>${e(step.description)}</p>` : ""}
    </div>`;
}

function diagramStep(definition, step, className) {
  return `<li${className ? ` class="${className}"` : ""}>
    ${diagramNode(definition, step)}
    ${step.branches ? `<ul class="aws-challenge-branches" role="list" aria-label="Ramificações">
      ${step.branches.map((branch) => diagramStep(definition, branch)).join("")}
    </ul>` : ""}
  </li>`;
}

function diagram(definition) {
  return `<ol class="aws-challenge-flow" role="list" aria-label="${e(definition.layout.diagramLabel)}">
    ${definition.layout.steps.map((step) => diagramStep(definition, step, "aws-challenge-step")).join("")}
  </ol>`;
}

function workspace(definition) {
  const { layout, options, slots, hints } = definition;
  const palette = (layout.paletteOrder ?? options.map(({ id }) => id)).map((id) => options.find((option) => option.id === id));
  return `<section class="aws-challenge-workspace" aria-labelledby="aws-challenge-workspace-title">
    <header class="aws-challenge-workspace-header">
      <h2 id="aws-challenge-workspace-title">${e(layout.title)}</h2>
      <div class="aws-challenge-progress">
        <p data-challenge-count></p><progress aria-label="Posições preenchidas" max="${slots.length}" value="0"></progress>
      </div>
    </header>
    <div>
      <p>Arraste um ícone da paleta até uma posição ou selecione a opção e depois a posição. Para mover ou trocar, selecione uma peça já posicionada e depois o destino.</p>
      <p>No teclado, use Tab e Shift+Tab para navegar, Enter para selecionar e Esc para cancelar. A lista abaixo da montagem oferece as mesmas opções.</p>
    </div>
    <div class="aws-challenge-toolbox">
      <h3 id="aws-challenge-palette">${e(layout.paletteTitle)}</h3>
      <div class="aws-challenge-palette" role="group" aria-labelledby="aws-challenge-palette">
        ${palette.map((item) => `<button type="button" class="aws-challenge-option" id="aws-challenge-option-${e(item.id)}"
          data-challenge-option="${e(item.id)}" aria-pressed="false">${optionVisual(item)}</button>`).join("")}
      </div>
      <p class="aws-challenge-selected" data-challenge-selection hidden></p>
    </div>
    <div class="aws-challenge-canvas" data-layout="${e(layout.kind)}">
      ${layout.kind === "diagram" ? diagram(definition) :
        `<div class="aws-challenge-datasets">${slots.map((slot) => slotCard(definition, slot)).join("")}</div>`}
    </div>
    <details class="aws-challenge-disclosure aws-challenge-list">
      <summary>Responder por lista</summary>
      <div class="aws-challenge-fields">${slots.map(({ id, title }) => `<label for="aws-challenge-list-${e(id)}">
        <span>${e(title)}</span><select id="aws-challenge-list-${e(id)}" data-challenge-list="${e(id)}">
          <option value="">Sem escolha</option>${palette.map((option) => `<option value="${e(option.id)}">${e(option.name)}</option>`).join("")}
        </select></label>`).join("")}</div>
    </details>
    <details class="aws-challenge-disclosure">
      <summary>Ver dicas</summary>
      <ol class="aws-challenge-criteria">${hints.map((hint) => `<li>${e(hint)}</li>`).join("")}</ol>
    </details>
    <div class="aws-challenge-actions">
      <button type="button" class="button primary" data-challenge-action="validate" id="aws-challenge-validate">Validar solução</button>
      <button type="button" class="button secondary" data-challenge-action="reset" id="aws-challenge-reset">Reiniciar</button>
    </div>
  </section>`;
}

function relatedLink(ref) {
  const [type, id] = ref.split(":");
  if (type === "c") {
    const group = getComparison(id);
    return libraryRouteLink(comparisonPath(group), group.title);
  }
  const { path, title } = comparisonReference([type === "s" ? "service" : "fundamental", id]);
  return libraryRouteLink(path, title);
}

const notes = (items) => `<dl class="aws-challenge-notes">${items.map(([title, content]) => `<div><dt>${e(title)}</dt><dd>${e(content)}</dd></div>`).join("")}</dl>`;

function resultCard({ slot, option, ok, explanation, rows, validOptions }) {
  return `<article class="aws-challenge-result-card" data-outcome="${ok ? "met" : "unmet"}">
    <h3>${e(slot.title)}</h3>
    <p class="aws-challenge-result-choice">${option ? optionVisual(option) : "Sem escolha"}</p>
    ${explanation ? `<p>${e(explanation)}</p>` : ""}
    <ul class="aws-challenge-result-criteria">${rows.map(({ label, ok, text, detail }) => `<li data-outcome="${ok ? "met" : "unmet"}">
      <p><strong>${ok ? "Atendido" : "Não atendido"}</strong> <span>${e(label)}</span></p>
      <p>${e(text)}</p>${detail ? `<p>${e(detail)}</p>` : ""}
    </li>`).join("")}</ul>
    <p><strong>Opções que atendem aos requisitos</strong> ${e(validOptions.map(({ name }) => name).join(" ou "))}.</p>
  </article>`;
}

function resultContent(definition, { complete, metRequirements, slots }) {
  const count = slots.reduce((total, { rows }) => total + rows.length, 0);
  return `<h2 id="aws-challenge-result-title" tabindex="-1">${complete ? "A solução atende a todos os requisitos" : "Revise os requisitos da solução"}</h2>
    <p>${metRequirements.length} de ${count} requisitos atendidos nesta validação.</p>
    <p class="aws-challenge-notice">${e(notice)}</p>
    <p data-challenge-save-state>${e(demo ? "Na demonstração, o histórico fica na memória desta aba." : participation)}</p>
    <div class="aws-challenge-result-grid">${slots.map(resultCard).join("")}</div>
    <p>${complete ? "Para verificar o que aprendeu, explique qual requisito motivou cada escolha e tente aplicar o mesmo critério em outro cenário." : "Use a justificativa de cada posição para ajustar a montagem e valide novamente."}</p>
    ${notes(definition.explanations)}
    ${definition.advanced ? `<details class="aws-challenge-disclosure">
      <summary>${e(definition.advanced.title)}</summary>${notes(definition.advanced.items)}
    </details>` : ""}
    <section class="aws-challenge-related" aria-labelledby="aws-challenge-related">
      <h3 id="aws-challenge-related">Conceitos relacionados</h3>
      <ul>${definition.related.map((ref) => `<li>${relatedLink(ref)}</li>`).join("")}</ul>
    </section>
    <details class="aws-challenge-disclosure">
      <summary>Referências oficiais · revisadas em ${e(date.format(new Date(definition.factsCheckedAt)))}</summary>
      <ul>${definition.references.map(([label, url]) => `<li>${officialLink({ label, url })}</li>`).join("")}</ul>
    </details>
    <div class="aws-challenge-actions">
      <button type="button" class="button secondary" data-challenge-action="review" id="aws-challenge-review">Revisar escolhas</button>
      ${libraryRouteLink(challengeCatalogPath, "Voltar aos desafios")}
    </div>`;
}

export function challengesPage(certification, id, me) {
  if (!id) return catalog(certification, me);
  const definition = definitions.get(id);
  const title = definition?.title ?? "Desafio indisponível";
  const breadcrumbs = libraryBreadcrumbs(certification, [["Desafios conceituais", challengeCatalogPath], [title]]);
  if (!definition) return `${breadcrumbs}<section class="aws-library-empty">
    <h1 tabindex="-1">${e(title)}</h1><p>Confira o endereço ou escolha um desafio no catálogo.</p>
    ${libraryRouteLink(challengeCatalogPath, "Voltar aos desafios", "button secondary")}
  </section>`;
  return `${breadcrumbs}<article class="aws-challenge-detail" data-challenge-root="${e(definition.id)}">
    <header class="aws-library-hero aws-challenge-hero">
      <div class="aws-library-hero-copy">
        <p class="aws-library-exam-code">Tarefa ${e(definition.task)} · CLF-C02</p>
        <h1 tabindex="-1">${e(title)}</h1>
        <p>${e(definition.taskDescription)}</p>
      </div>
      ${tile(definition, 64)}
    </header>
    ${briefing(definition)}
    <p class="aws-challenge-local">${e(demo ? "Na demonstração, o histórico fica na memória desta aba." : participation)}</p>
    ${workspace(definition)}
    <section class="aws-challenge-result" data-challenge-result aria-labelledby="aws-challenge-result-title" hidden></section>
    <p class="sr-only" data-challenge-live role="status" aria-live="polite" aria-atomic="true"></p>
  </article>`;
}

export function mountChallengePage(root, previous, me) {
  if (!root) return;
  const id = root.dataset.challengeRoot;
  const owner = me.userId || me.email;
  if (mounted.get(previous) === owner && previous.dataset.challengeRoot === id) {
    root.replaceWith(previous);
    return;
  }
  const definition = definitions.get(id);
  const store = progressStore(me);
  mounted.set(root, owner);
  mountChallenge(root, definition, {
    optionVisual,
    resultContent: (result) => resultContent(definition, result),
    record: (met) => store.record(definition, met),
    temporaryNotice: demo ? "" : "O armazenamento local está indisponível. Esta tentativa fica na memória desta aba.",
  });
}
