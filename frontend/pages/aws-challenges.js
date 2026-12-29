import { awsIconTile } from "../aws-library-icons.js";
import { comparisonPath, comparisonReference, getComparison } from "../aws-comparisons/index.js";
import { challengeCatalogPath, challengeFilterPath, challengePath, filterChallenges } from "../aws-challenges-navigation.js";
import { challengeOptionName, challengeOptionService, challengePaletteRule } from "../aws-challenges.js";
import { mountChallenge } from "../aws-challenges-interaction.js";
import { createChallengeProgress } from "../aws-challenges-storage.js";
import { flashcardRoute } from "../aws-flashcards-navigation.js";
import { challengeCertification, challengeDomain, challengeDomains, challengeTasks } from "../data/aws-challenges/catalog.js";
import { challengeDefinitions } from "../data/aws-challenges/registry.js";
import { practiceHref, practiceModePath } from "../practice-navigation.js";
import { demo, e } from "../ui.js";
import { libraryBreadcrumbs, libraryRouteLink, officialLink, routeAttrs, serviceTitle } from "./aws-library.js";

const definitions = challengeDefinitions;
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
// Peça da paleta, peça posicionada, prévia do arrasto e retorno usam a marcação da ficha da Biblioteca (#103): nome curto e
// expansão em inglês com lang="en".
const optionLabel = (item) => {
  const service = challengeOptionService(item);
  return service?.fullName ? serviceTitle(service) : e(item.name);
};
const optionVisual = (item) => `${tile(item, 34)}<span>${optionLabel(item)}</span>`;

const countLabel = (count) => `${count} ${count === 1 ? "desafio" : "desafios"}`;

// Filtros compactos de domínio e tarefa. Cada opção é um link da própria rota (voltar e recarregar preservam o filtro).
function filters({ domainId, task } = {}) {
  const link = (filter, label, count, current) => `<li><a class="aws-challenge-filter" ${routeAttrs(challengeFilterPath(filter))}${current ? ' aria-current="true"' : ""}>${e(label)} (${count})</a></li>`;
  const tasks = domainId ? challengeTasks.filter((id) => id.startsWith(`${challengeDomains.find(({ id: domain }) => domain === domainId).number}.`)) : [];
  return `<nav class="aws-challenge-filters" aria-label="Filtrar desafios">
    <ul>${link({}, "Todos", filterChallenges().length, !domainId)}${challengeDomains.map(({ id, title }) =>
      link({ domainId: id }, title, filterChallenges({ domainId: id }).length, domainId === id && !task)).join("")}</ul>
    ${tasks.length ? `<ul aria-label="Tarefas do domínio">${tasks.map((id) =>
      link({ domainId, task: id }, `Tarefa ${id}`, filterChallenges({ domainId, task: id }).length, task === id)).join("")}</ul>` : ""}
  </nav>`;
}

function catalog(certification, me, filter) {
  const store = progressStore(me);
  const entries = filterChallenges(filter);
  return `${libraryBreadcrumbs(certification, [["Desafios conceituais"]])}
    <header class="aws-library-hero aws-challenge-hero">
      <div class="aws-library-hero-copy">
        <h1 tabindex="-1">Desafios conceituais AWS</h1>
        <p>Use os requisitos de uma loja fictícia para montar soluções com serviços AWS. Escolha por onde começar.</p>
      </div>
    </header>
    ${filters(filter)}
    <p class="aws-challenge-filter-count" role="status">${e(countLabel(entries.length))}${filter?.domainId ? " neste filtro" : ""}.</p>
    ${entries.length ? "" : `<div class="aws-library-empty"><p>Nenhum desafio publicado para este filtro ainda.</p>
      ${libraryRouteLink(challengeCatalogPath, "Ver todos os desafios", "button secondary")}</div>`}
    <div class="aws-challenge-catalog">${entries.map((entry) => {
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
      ${!scenarioRequirements && definition.layout.reuseNote ? `<p>${e(definition.layout.reuseNote)}</p>` : ""}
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

function diagramStep(step, className, renderNode) {
  return `<li${className ? ` class="${className}"` : ""}>
    ${renderNode(step)}
    ${step.branches ? `<ul class="aws-challenge-branches" role="list" aria-label="Ramificações">
      ${step.branches.map((branch) => diagramStep(branch, "", renderNode)).join("")}
    </ul>` : ""}
  </li>`;
}

function diagram(definition, layout = definition.layout, renderNode = (step) => diagramNode(definition, step)) {
  return `<ol class="aws-challenge-flow" role="list" aria-label="${e(layout.diagramLabel)}">
    ${layout.steps.map((step) => diagramStep(step, "aws-challenge-step", renderNode)).join("")}
  </ol>`;
}

function riskPracticeChoice(definition, id, mode) {
  const { title, description } = definition.slots.find((slot) => slot.id === id);
  const { group, icons } = definition.diagramPractice.choices[id];
  const prefix = `risk-practice-${mode}-${id}`;
  return `<label class="aws-challenge-fixed-node aws-challenge-risk-choice">
    <input type="radio" name="risk-practice-${mode}" value="${e(id)}"
      aria-labelledby="${e(prefix)}-title" aria-describedby="${e(prefix)}-description">
    <span class="aws-challenge-risk-copy">
      <strong id="${e(prefix)}-title">${e(title)}</strong>
      ${mode === "diagram" ? `<span class="aws-challenge-risk-icons${group ? " aws-challenge-risk-zone" : ""}" aria-hidden="true">
        ${group ? `<span class="aws-challenge-risk-zone-label">${e(group)}</span>` : ""}
        ${icons.map((icon) => tile({ icon }, 36)).join("")}
      </span>` : ""}
      <span id="${e(prefix)}-description">${e(description)}</span>
    </span>
  </label>`;
}

function riskPractice(definition, me, hintsVisible) {
  const practice = definition.diagramPractice;
  const met = new Set(progressStore(me).read(definition)?.metRequirements);
  const completed = definition.slots.every(({ id, requirements }) => requirements.every((requirement) => met.has(`${id}:${requirement}`)));
  const node = (step) => step.slot ? riskPracticeChoice(definition, step.slot, "diagram") : diagramNode(definition, step);
  return `<div data-risk-practice${completed ? "" : " hidden"}>
    <details class="aws-challenge-disclosure aws-challenge-risk" data-challenge-hints${hintsVisible ? "" : " hidden"}>
      <summary>Localizar no diagrama</summary>
      <div class="aws-challenge-risk-body">
        <p id="risk-practice-prompt"><strong>${e(practice.prompt)}</strong></p>
        <p>${e(practice.route)}</p>
        <div class="aws-challenge-actions" role="group" aria-label="Modo de resposta">
          <button type="button" class="button secondary" data-risk-practice-mode="diagram" aria-pressed="true">Diagrama</button>
          <button type="button" class="button secondary" data-risk-practice-mode="list" aria-pressed="false">Lista textual</button>
        </div>
        <fieldset class="aws-challenge-risk-view aws-challenge-canvas" data-risk-practice-view="diagram" aria-labelledby="risk-practice-prompt">
          ${diagram(definition, practice.layout, node)}
        </fieldset>
        <fieldset class="aws-challenge-risk-view aws-challenge-risk-list" data-risk-practice-view="list" aria-labelledby="risk-practice-prompt" hidden>
          ${Object.keys(practice.choices).map((id) => riskPracticeChoice(definition, id, "list")).join("")}
        </fieldset>
        <button type="button" class="button primary" data-risk-practice-confirm disabled>Confirmar escolha</button>
        <section class="aws-challenge-risk-feedback" data-risk-practice-feedback aria-labelledby="risk-practice-result" hidden>
          <h3 id="risk-practice-result" tabindex="-1" aria-describedby="risk-practice-explanation"></h3>
          <p id="risk-practice-explanation"></p>
          <button type="button" class="button secondary" data-risk-practice-retry>Tentar novamente</button>
        </section>
      </div>
    </details>
  </div>`;
}

function workspace(definition, hintsVisible) {
  const { layout, options, slots, hints } = definition;
  const paletteRule = challengePaletteRule(definition);
  const palette = (layout.paletteOrder ?? options.map(({ id }) => id)).map((id) => options.find((option) => option.id === id));
  return `<section class="aws-challenge-workspace" aria-labelledby="aws-challenge-workspace-title">
    <h2 id="aws-challenge-workspace-title">${e(layout.title)}</h2>
    <p class="aws-challenge-workspace-guide">Arraste uma peça até a posição ou selecione primeiro a peça, depois a posição. Para mover ou trocar, selecione a peça já posicionada e o destino. Use Tab e Shift+Tab para navegar, Enter para selecionar e Esc para cancelar.</p>
    <div class="aws-challenge-toolbox">
      <h3 id="aws-challenge-palette">${e(layout.paletteTitle)}</h3>
      <p class="aws-challenge-palette-rule" id="aws-challenge-palette-rule">${e(paletteRule)}</p>
      <div class="aws-challenge-palette" role="group" aria-labelledby="aws-challenge-palette" aria-describedby="aws-challenge-palette-rule">
        ${palette.map((item) => `<button type="button" class="aws-challenge-option" id="aws-challenge-option-${e(item.id)}"
          data-challenge-option="${e(item.id)}" aria-pressed="false">${optionVisual(item)}</button>`).join("")}
      </div>
      <p class="aws-challenge-palette-empty" data-challenge-palette-empty hidden>Todas as peças foram posicionadas.</p>
      <p class="aws-challenge-selected" data-challenge-selection hidden></p>
    </div>
    <div class="aws-challenge-canvas" data-layout="${e(layout.kind)}">
      ${layout.kind === "diagram" ? diagram(definition) :
        `<div class="aws-challenge-datasets">${slots.map((slot) => slotCard(definition, slot)).join("")}</div>`}
    </div>
    <details class="aws-challenge-disclosure aws-challenge-list" id="aws-challenge-list">
      <summary aria-describedby="aws-challenge-palette-rule">Responder por lista</summary>
      <p class="aws-challenge-palette-rule">${e(paletteRule)}</p>
      <div class="aws-challenge-fields">${slots.map(({ id, title }) => `<label for="aws-challenge-list-${e(id)}">
        <span>${e(title)}</span><select id="aws-challenge-list-${e(id)}" data-challenge-list="${e(id)}">
          <option value="">Sem escolha</option>${palette.map((option) => `<option value="${e(option.id)}">${e(challengeOptionName(option))}</option>`).join("")}
        </select><small class="aws-challenge-list-choice" data-challenge-list-choice="${e(id)}" aria-hidden="true" hidden></small></label>`).join("")}</div>
    </details>
    <details class="aws-challenge-disclosure"${definition.legacy ? "" : ` data-challenge-hints${hintsVisible ? "" : " hidden"}`}>
      <summary>Ver dicas</summary>
      <ol class="aws-challenge-criteria">${hints.map((hint) => `<li>${e(hint)}</li>`).join("")}</ol>
    </details>
    <div class="aws-challenge-controls">
      <div class="aws-challenge-progress">
        <div id="aws-challenge-count" class="aws-challenge-count">
          <span data-challenge-count><span data-challenge-filled></span> <span class="aws-challenge-unit">preenchidas</span></span>
          <span data-challenge-remaining></span>
        </div>
        <progress aria-label="Posições preenchidas" max="${slots.length}" value="0"></progress>
      </div>
      <button type="button" class="button secondary" data-challenge-action="list" aria-controls="aws-challenge-list">Ver montagem</button>
      <button type="button" class="button primary" data-challenge-action="validate" id="aws-challenge-validate" aria-describedby="aws-challenge-count">Validar solução</button>
    </div>
    <div class="aws-challenge-actions">
      <button type="button" class="button secondary" data-challenge-action="reset" id="aws-challenge-reset">Reiniciar</button>
      <p class="aws-challenge-local">${e(demo ? "Na demonstração, o histórico fica na memória desta aba." : participation)}</p>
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
    <p><strong>Opções que atendem aos requisitos</strong> ${e(validOptions.map(challengeOptionName).join(" ou "))}.</p>
  </article>`;
}

function resultContent(definition, { complete, metRequirements, slots }, hintsVisible, journeyReturnLabel, studyGuidanceVisible) {
  const count = slots.reduce((total, { rows }) => total + rows.length, 0);
  const domainNumber = challengeDomain(definition.domainId)?.number;
  const quickPath = domainNumber ? practiceModePath(challengeCertification, "quick", String(domainNumber)) : "";
  const flashcardsPath = definition.related?.length ? flashcardRoute(challengeCertification, definition.related) : "";
  return `<h2 id="aws-challenge-result-title" tabindex="-1">${complete ? "A solução atende a todos os requisitos" : "Revise os requisitos da solução"}</h2>
    <p>${metRequirements.length} de ${count} requisitos atendidos nesta validação.</p>
    <div class="aws-challenge-actions">
      <button type="button" class="button secondary" data-challenge-action="review" id="aws-challenge-review">Revisar escolhas</button>
    </div>
    <p>${complete ? "Para verificar o que aprendeu, explique qual requisito motivou cada escolha e tente aplicar o mesmo critério em outro cenário." : "Use a justificativa de cada posição para ajustar a montagem e valide novamente."}</p>${complete && definition.diagramPractice ? `
    <div data-challenge-hints${hintsVisible ? "" : " hidden"}>
      <button type="button" class="button secondary" data-risk-practice-open>Localizar no diagrama</button>
    </div>` : ""}
    <div class="aws-challenge-result-grid">${slots.map(resultCard).join("")}</div>
    <p class="aws-challenge-notice">${e(notice)}</p>
    <p data-challenge-save-state>${e(demo ? "Na demonstração, o histórico fica na memória desta aba." : participation)}</p>
    ${notes(definition.explanations)}
    ${definition.advanced ? `<details class="aws-challenge-disclosure">
      <summary>${e(definition.advanced.title)}</summary>${notes(definition.advanced.items)}
    </details>` : ""}
    <section class="aws-challenge-related" aria-labelledby="aws-challenge-related">
      <h3 id="aws-challenge-related">Conceitos relacionados</h3>
      <ul>${definition.related.map((ref) => `<li>${relatedLink(ref)}</li>`).join("")}</ul>
    </section>
    ${(flashcardsPath || quickPath) ? `<section class="aws-challenge-related" aria-labelledby="aws-challenge-next" data-challenge-hints data-study-guidance${hintsVisible && studyGuidanceVisible ? "" : " hidden"}>
      <h3 id="aws-challenge-next">Próximos passos</h3>
      <p>Reforce os temas deste cenário com cartões de revisão ou questões do domínio.</p>
      <div class="aws-challenge-actions">
        ${flashcardsPath ? libraryRouteLink(flashcardsPath, "Estudar com Flashcards", "button secondary") : ""}
        ${quickPath ? `<a class="button secondary" href="${e(practiceHref(quickPath))}" data-practice-route="${e(quickPath)}">${e(`Treino rápido · ${definition.domain}`)}</a>` : ""}
      </div>
    </section>` : ""}
    <details class="aws-challenge-disclosure aws-challenge-review-references">
      <summary>Referências oficiais · revisadas em <time class="aws-challenge-review-date" datetime="${e(definition.factsCheckedAt)}">${e(date.format(new Date(definition.factsCheckedAt)))}</time></summary>
      <ul>${definition.references.map(([label, url]) => `<li>${officialLink({ label, url })}</li>`).join("")}</ul>
    </details>
    <div class="aws-challenge-actions">
      ${libraryRouteLink(challengeCatalogPath, "Voltar aos desafios")}
      <button type="button" class="button secondary" id="aws-challenge-journey-return" data-study-journey-return><span data-study-journey-return-label>${e(journeyReturnLabel)}</span></button>
    </div>`;
}

export function challengesPage(certification, id, me, filter, hintsVisible = true) {
  if (!id) return catalog(certification, me, filter);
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
    ${workspace(definition, hintsVisible)}
    <section class="aws-challenge-result" data-challenge-result aria-labelledby="aws-challenge-result-title" hidden></section>${definition.diagramPractice ? `
    ${riskPractice(definition, me, hintsVisible)}` : ""}
    <p class="sr-only" data-challenge-live role="status" aria-live="polite" aria-atomic="true"></p>
  </article>`;
}

export function mountChallengePage(root, previous, me, studyJourneyReturnLabel = () => "Abrir minha Jornada de estudos", studyGuidanceVisible = () => true) {
  if (!root) return;
  const id = root.dataset.challengeRoot;
  const owner = me.userId || me.email;
  if (mounted.get(previous) === owner && previous.dataset.challengeRoot === id) {
    // A página mantém o desafio em andamento; só o estado das dicas (exame ativo) vem da renderização nova.
    const hintsHidden = root.querySelector("[data-challenge-hints]")?.hidden ?? false;
    for (const hints of previous.querySelectorAll("[data-challenge-hints]:not([data-study-guidance])")) hints.hidden = hintsHidden;
    root.replaceWith(previous);
    return;
  }
  const definition = definitions.get(id);
  const store = progressStore(me);
  mounted.set(root, owner);
  mountChallenge(root, definition, {
    optionVisual,
    resultContent: (result) => resultContent(definition, result, !root.querySelector("[data-challenge-hints]")?.hidden,
      studyJourneyReturnLabel(), studyGuidanceVisible()),
    record: (met) => store.record(definition, met),
    temporaryNotice: demo ? "" : "O armazenamento local está indisponível. Esta tentativa fica na memória desta aba.",
  });
}
