import { awsLibraryHref } from "../aws-library-navigation.js";
import {
  comparisonCatalog, comparisonCategories, comparisonCategory, comparisonPath, comparisonReference,
  comparisons, comparisonsForReference, filterComparisons, getComparison, minSelected, maxSelected,
  selectedParticipants, toggleParticipant,
} from "../aws-comparisons/index.js";
import { comparisonPractice, transferDecisions } from "../aws-comparisons/transfer-decisions.js";
import { awsIconTile, comparisonIcon } from "../aws-library-icons.js";
import { diagramFigure } from "../aws-library-diagrams.js";
import { comparisonBlueprints, comparisonGraph } from "../data/aws-library/diagrams/comparisons.js";
import { comparisonFlowVisuals } from "../data/aws-library/visual/comparison-flows.js";
import { hasInteractiveAnimations, renderInteractiveSection } from "../aws-animations-catalog.js";
import { e, icon, plural } from "../ui.js";
import { architectureFlow, comparisonTable, libraryBreadcrumbs, officialLink, paragraph, readingIndex, readingProgress, routeAttrs, section, serviceDisclosure, serviceTitle } from "./aws-library.js";
import { awsLibraryService, awsServiceTitle } from "../data/aws-library/index.js";
import { decisionScenarios } from "../data/aws-library/visual/decisions.js";

const comparisonCount = (count) => plural(count, "comparação", "comparações");
const participantIcon = (participant, size = 28) => {
  const [kind, id] = comparisonIcon(participant);
  return awsIconTile(kind, id, { size });
};
const categoryAccent = (group) => `data-accent="${e(comparisonCategory(group.category).accent)}"`;

function comparisonCard(group, featured) {
  const category = comparisonCategory(group.category);
  const titleId = `aws-compare-${featured ? "featured" : "card"}-${group.id}`;
  return `<li><a class="aws-library-service-card aws-compare-card" ${categoryAccent(group)}
    ${routeAttrs(comparisonPath(group))} aria-labelledby="${e(titleId)}">
    <span class="aws-compare-card-icons">${group.participants.slice(0, 4).map((item) => participantIcon(item, 28)).join("")}</span>
    <span class="aws-compare-card-category">${icon(category.icon, 16)} ${e(category.name)}</span>
    <h3 id="${e(titleId)}">${e(group.title)}</h3>
    <p>${e(group.description)}</p>
    <span class="aws-compare-card-participants">${e(plural(group.participants.length, "participante", "participantes"))}</span>
  </a></li>`;
}

function groupGrid(groups, featured = false) {
  return groups.length ? `<ul class="aws-library-service-grid">${groups.map((group) => comparisonCard(group, featured)).join("")}</ul>` :
    '<div class="aws-library-empty"><p>Tente outro nome, sigla ou conceito.</p><button type="button" class="button secondary" data-aws-comparison-reset>Limpar filtros</button></div>';
}

function catalogStatus(groups) {
  if (!groups.length) return "Nenhuma comparação encontrada";
  return groups.length === comparisons.length ? comparisonCount(groups.length) : `${comparisonCount(groups.length)} de ${comparisons.length}`;
}

function comparisonBreadcrumbs(certification, title) {
  return libraryBreadcrumbs(certification, title ? [["Comparador", comparisonCatalog], [title]] : [["Comparador"]]);
}

function catalog(certification, filters, unavailable) {
  const groups = filterComparisons(filters);
  return `${comparisonBreadcrumbs(certification)}
    <header class="aws-library-hero aws-compare-hero">
      <div class="aws-library-hero-copy">
        <span class="aws-library-exam-code">${e(certification.code)} · ${e(comparisonCount(comparisons.length))}</span>
        <h1 tabindex="-1">Comparador AWS</h1>
        <p>Compare serviços e conceitos lado a lado e veja como os requisitos de cada cenário orientam a escolha.</p>
      </div>
    </header>
    ${unavailable ? '<p class="aws-compare-notice" role="status">Esta comparação está indisponível. Escolha outro grupo abaixo.</p>' : ""}
    <div class="aws-library-filters aws-library-foundation-filters" role="search" aria-label="Comparações AWS">
      <div class="aws-library-field">
        <label for="aws-compare-search">Buscar comparações</label>
        <input type="search" id="aws-compare-search" autocomplete="off" placeholder="Nome, sigla ou conceito"
          value="${e(filters.query)}" aria-controls="aws-compare-results">
      </div>
      <div class="aws-library-field">
        <label for="aws-compare-category">Categoria</label>
        <select id="aws-compare-category" aria-controls="aws-compare-results">
          <option value="">Todas as categorias</option>
          ${comparisonCategories.map(({ id, name }) => `<option value="${e(id)}"${id === filters.category ? " selected" : ""}>${e(name)}</option>`).join("")}
        </select>
      </div>
    </div>
    <section class="aws-compare-catalog-section" id="aws-compare-featured" aria-labelledby="aws-compare-featured-title"
      ${filters.query.trim() || filters.category ? "hidden" : ""}>
      <h2 id="aws-compare-featured-title">Comparações recomendadas</h2>
      ${groupGrid(comparisons.filter((group) => group.recommended), true)}
    </section>
    <section class="aws-compare-catalog-section" aria-labelledby="aws-compare-results-title">
      <div class="aws-library-results-heading">
        <h2 id="aws-compare-results-title">Grupos de comparação</h2>
        <p id="aws-compare-results-status" role="status">${e(catalogStatus(groups))}</p>
      </div>
      <div id="aws-compare-results">${groupGrid(groups)}</div>
    </section>`;
}

export function updateComparisonResults(root, filters) {
  const results = root.querySelector("#aws-compare-results");
  if (!results) return;
  const search = root.querySelector("#aws-compare-search");
  if (search.value !== filters.query) search.value = filters.query;
  root.querySelector("#aws-compare-category").value = filters.category;
  root.querySelector("#aws-compare-featured").hidden = Boolean(filters.query.trim() || filters.category);
  const groups = filterComparisons(filters);
  const status = root.querySelector("#aws-compare-results-status");
  const message = catalogStatus(groups);
  if (status.textContent !== message) status.textContent = message;
  results.innerHTML = groupGrid(groups);
}

function selectedStatus(group, count) {
  const max = Math.min(maxSelected, group.participants.length);
  if (max === minSelected) return "Este grupo tem dois participantes.";
  if (count === minSelected) return `${count} selecionados. Adicione outro antes de remover um.`;
  if (count === max && max < group.participants.length) return `${count} selecionados. Remova um para adicionar outro.`;
  return `${count} de ${max} selecionados.`;
}

function selector(group, active) {
  const max = Math.min(maxSelected, group.participants.length);
  const fixed = max === minSelected;
  return `<fieldset class="aws-compare-selector" aria-describedby="aws-compare-selection-status">
    <legend>${fixed ? "Participantes" : `Selecione de ${minSelected} a ${max} participantes`}</legend>
    ${fixed ? `<ul class="aws-compare-fixed-options">${group.participants.map((item) =>
      `<li>${participantIcon(item)}<span>${e(item.label)}</span></li>`).join("")}</ul>` :
      `<div class="aws-compare-options">${group.participants.map((item) => {
        const checked = active.includes(item);
        const locked = checked ? active.length === minSelected : active.length === max;
        return `<label class="aws-compare-option">
          <input type="checkbox" data-aws-compare-participant="${e(item.id)}" aria-controls="aws-compare-selection"
            ${checked ? "checked" : ""} aria-disabled="${locked}">
          ${participantIcon(item)}
          <span>${e(item.label)}</span>
        </label>`;
      }).join("")}</div>`}
    <p id="aws-compare-selection-status" class="aws-compare-selection-status" role="status">${e(selectedStatus(group, active.length))}</p>
  </fieldset>`;
}

const scopeLabel = (item) => {
  if (item.scope === "in-scope") return "Em escopo no CLF-C02";
  if (item.scope === "out-of-scope") return "Fora do escopo oficial";
  if (item.scope === "context") return "Detalhe complementar";
  if (item.feature) return "Funcionalidade";
  return item.ref[0] === "fundamental" ? "Conceito" : "";
};

// #103: o cartão do participante identifica o serviço com o título composto quando o rótulo é o próprio nome curto
// (Amazon EC2, AWS IAM). Rótulos próprios da comparação, os controles e os diagramas continuam compactos.
function participantName(item) {
  const service = item.ref[0] === "service" && !item.feature ? awsLibraryService(item.ref[1]) : null;
  return service?.fullName && awsServiceTitle(service).short === item.label ? serviceTitle(service) : e(item.label);
}

function participantCard(item) {
  const reference = comparisonReference(item.ref);
  const scope = scopeLabel(item);
  const referenceLabel = item.ref[0] === "service" ? "Abrir ficha" : "Abrir fundamento";
  return `<li class="aws-compare-participant">
    <h3>${participantIcon(item)}<span>${participantName(item)}</span></h3>
    ${scope ? `<p class="aws-compare-scope">${e(scope)}</p>` : ""}
    <dl>
      <div><dt>Quando utilizar</dt><dd>${e(item.when)}</dd></div>
      <div><dt>Quando evitar</dt><dd>${e(item.limits)}</dd></div>
      <div><dt>Palavras-chave</dt><dd>${item.keywords.map(e).join(" · ")}</dd></div>
    </dl>
    ${reference ? `<a class="text-link" ${routeAttrs(reference.path)} aria-label="${e(referenceLabel + " sobre " + reference.title)}">${e(referenceLabel)} <span aria-hidden="true">→</span></a>` : ""}
  </li>`;
}

// Em telas estreitas, a tabela pode ser consultada uma dimensão por vez. A tabela completa continua no HTML:
// a escolha só filtra linhas por CSS e "Todas as dimensões" mostra tudo de novo. Nas telas largas, a tabela inteira.
function dimensionPicker(group) {
  const name = `aws-compare-dimension-${group.id}`;
  return `<fieldset class="aws-compare-dimensions">
    <legend>Comparar por dimensão <span>(${group.dimensions.length})</span></legend>
    ${group.dimensions.map((label, index) => `<label><input type="radio" name="${e(name)}" value="${index}" data-dimension-choice="${index}"${index ? "" : " checked"}>
      <span>${e(label)}</span></label>`).join("")}
    <label><input type="radio" name="${e(name)}" value="all" data-dimension-choice="all"><span>Todas as dimensões</span></label>
  </fieldset>`;
}

const participantFlow = (group, item) => item.flow?.length
  ? architectureFlow([], item.flow, { nodes: comparisonFlowVisuals[`${group.id}/${item.id}`] }) : "";

function selectionContent(group, active) {
  const table = comparisonTable({
    caption: "Características dos participantes selecionados",
    headers: ["Dimensão", ...active.map(({ label }) => label)],
    rows: group.dimensions.map((label, i) => [label, ...active.map(({ values }) => values[i])]),
    headerIcons: ["", ...active.map((item) => participantIcon(item))], dimensions: true,
  });
  const flows = active.filter((item) => item.flow?.length);
  const graph = comparisonGraph(group.id, active);
  // As etapas de cada opção ficam embaixo da sua raia, em vez de uma seção que repetia as trilhas (achado A-11).
  const lanes = graph ? active.map((item) => ({
    label: item.label, graph: comparisonGraph(group.id, [item]),
    steps: item.flow?.length ? `<div class="aws-compare-lane-steps"><p class="aws-compare-lane-steps-title">${participantIcon(item, 23)}<span>Etapas: ${e(item.label)}</span></p>${participantFlow(group, item)}</div>` : "",
  })) : null;
  return `
    ${graph ? section("compare-diagrams", "Fluxos comparativos", diagramFigure(graph, group.id, { lanes })) : ""}
    ${section("compare-table", "Diferenças lado a lado", `<div class="aws-compare-dimension-view">${dimensionPicker(group)}${table}</div>`)}
    ${section("compare-choice", "Como escolher", `<ul class="aws-compare-participants">${active.map(participantCard).join("")}</ul>`)}
    ${!graph && flows.length ? section("compare-flows", "Fluxos comparativos", flows.map((item) =>
      `<figure class="aws-library-foundation-flow aws-compare-flow">
        <figcaption>${participantIcon(item, 23)} ${e(item.label)}</figcaption>
        ${participantFlow(group, item)}
      </figure>`).join("")) : ""}
    ${group.decisionScenarios || group.practice || group.practiceAt ? "" : section("compare-scenarios", "Cenários concretos", `<ul class="aws-compare-scenarios">${active.map(({ label, scenario }) =>
      `<li><h3>${e(scenario.situation)}</h3><p><strong>${e(label)}.</strong> ${e(scenario.reason)}</p></li>`).join("")}</ul>`)}`;
}

function comparisonNav(group) {
  const index = comparisons.indexOf(group);
  return `<nav class="aws-library-detail-nav" aria-label="Navegar entre comparações">
    ${[comparisons[index - 1], comparisons[index + 1]].map((item, i) => item ?
      `<a ${routeAttrs(comparisonPath(item))}><span>${i ? "Próxima comparação" : "Comparação anterior"}</span><strong>${e(item.title)}</strong></a>` : "").join("")}
  </nav>`;
}

function shareUrl(group, active) {
  const url = new URL(location.pathname, location.origin);
  if (new URLSearchParams(location.search).get("demo") === "1") url.searchParams.set("demo", "1");
  url.searchParams.set("biblioteca", comparisonPath(group, active.map(({ id }) => id)));
  return url.href;
}

function sharing(group, active) {
  return `<details class="aws-compare-share">
    <summary>Compartilhar seleção</summary>
    <div class="aws-library-field">
      <label for="aws-compare-share-url">Link da comparação</label>
      <input type="url" id="aws-compare-share-url" readonly value="${e(shareUrl(group, active))}">
    </div>
    <button type="button" class="button secondary" data-aws-comparison-copy>Copiar link</button>
    <p id="aws-compare-share-status" role="status"></p>
  </details>`;
}

// #189 (O1): com `practiceAt`, o grupo não repete uma prática que já existe na ficha de um fundamento. A seção leva a ela.
// Sem âncora entre páginas, a ficha abre no topo, e o índice dela tem a entrada da prática.
function linkedPractice(group) {
  const practice = decisionScenarios[group.practiceAt];
  const reference = comparisonReference(["fundamental", group.practiceAt]);
  return section("compare-scenarios", "Pratique a escolha", `${paragraph(`A prática deste grupo fica na ficha ${reference.title}, com ${
    plural(practice.items.length, "situação", "situações")}: você escolhe antes de ver a justificativa. No índice da ficha, ela aparece como "${practice.title}".`)}
    <a class="text-link" ${routeAttrs(reference.path)} aria-label="${e(`Praticar na ficha ${reference.title}`)}">Praticar na ficha <span aria-hidden="true">→</span></a>`);
}

function contextualReferences(group) {
  const references = (group.relatedRefs ?? []).map(comparisonReference).filter(Boolean);
  if (!references.length) return "";
  return section("compare-more", group.context ? "Migração e conectividade" : "Fichas para aprofundar",
    `${group.context ? paragraph(group.context) : ""}<ul class="aws-library-related-links">${references
    .map(({ path, title }) => `<li><a class="text-link" ${routeAttrs(path)}>${e(title)} <span aria-hidden="true">→</span></a></li>`).join("")}</ul>`);
}

function detail(certification, group, ids) {
  const active = selectedParticipants(group, ids);
  const ref = `c:${group.id}`;
  const links = [["compare-table", "Diferenças"], ...(hasInteractiveAnimations(ref) ? [["interactive", "Explore como funciona"]] : []),
    ["compare-choice", "Como escolher"],
    ["compare-scenarios", group.practice || group.practiceAt ? "Pratique a escolha" : "Cenários"], ["compare-analogy", "Analogia"], ["compare-sources", "Referências"]];
  if (Object.hasOwn(comparisonBlueprints, group.id)) links.unshift(["compare-diagrams", "Fluxos comparativos"]);
  const review = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeZone: "UTC" }).format(new Date(group.reviewedAt));
  return `${comparisonBreadcrumbs(certification, group.title)}
    <article class="aws-library-detail aws-compare-detail" ${categoryAccent(group)}>
      <header class="aws-library-detail-heading">
        <div class="aws-library-service-meta">
          <span class="aws-library-exam-code">${e(certification.code)}</span>
          <span class="aws-library-category-caption">${e(comparisonCategory(group.category).name)}</span>
        </div>
        <h1 tabindex="-1">${e(group.title)}</h1>
        ${paragraph(group.description)}
        <p><strong>Objetivo de estudo.</strong> ${e(group.objective)}</p>
      </header>
      ${selector(group, active)}
      ${sharing(group, active)}
      ${readingIndex(links, "Nesta comparação")}
      <div id="aws-compare-selection">${selectionContent(group, active)}</div>
    ${group.decisionScenarios ? transferDecisions(group) : group.practice ? comparisonPractice(group) : group.practiceAt ? linkedPractice(group) : ""}
      ${renderInteractiveSection(ref)}
    ${section("compare-analogy", "Analogia comparativa", `${group.participants.length > 2 ? paragraph(group.decisionScenarios
      ? "A tabela e os fluxos seguem a seleção. A analogia e a prática cobrem as cinco ferramentas."
      : group.practice ? "A tabela e os fluxos seguem a seleção. A analogia e a prática cobrem todos os participantes."
      : group.practiceAt ? "A tabela e os fluxos seguem a seleção. A analogia e a prática da ficha cobrem todos os participantes."
      : "A analogia descreve o grupo completo. A tabela, os fluxos e os cenários acima seguem a seleção.") : ""}${paragraph(group.analogy.comparison)}
        <p><strong>Limite da analogia.</strong> ${e(group.analogy.limit)}</p>`)}
      ${contextualReferences(group)}
      ${section("compare-sources", "Referências oficiais", `<ul class="aws-library-source-links">${group.sources
        .map(([label, url]) => `<li>${officialLink({ label, url })}</li>`).join("")}</ul>
        <p class="aws-library-foundation-reviewed">Revisado em <time datetime="${e(group.reviewedAt)}">${e(review)}</time></p>`)}
      ${readingProgress(`c:${group.id}`, group.studyVersion)}
      ${comparisonNav(group)}
    </article>`;
}

export function comparisonsPage(certification, id, participants, filters) {
  const group = getComparison(id);
  return group ? detail(certification, group, participants) : catalog(certification, filters, id !== "");
}

export function updateComparisonSelection(root, id, participants, control) {
  const group = getComparison(id);
  if (!group) return;
  const ids = selectedParticipants(group, participants).map((item) => item.id);
  const next = toggleParticipant(group, ids, control.dataset.awsCompareParticipant, control.checked);
  const active = selectedParticipants(group, next);
  const max = Math.min(maxSelected, group.participants.length);
  for (const checkbox of root.querySelectorAll("[data-aws-compare-participant]")) {
    checkbox.checked = next.includes(checkbox.dataset.awsCompareParticipant);
    const locked = checkbox.checked ? next.length === minSelected : next.length === max;
    checkbox.setAttribute("aria-disabled", String(locked));
  }
  if (next === ids) return;
  history.replaceState(history.state, "", awsLibraryHref(comparisonPath(group, next)));
  root.querySelector("#aws-compare-selection").innerHTML = selectionContent(group, active);
  root.querySelector("#aws-compare-selection-status").textContent = selectedStatus(group, next.length);
  root.querySelector("#aws-compare-share-url").value = shareUrl(group, active);
  root.querySelector("#aws-compare-share-status").textContent = "";
}

export async function copyComparisonLink(root) {
  const field = root.querySelector("#aws-compare-share-url");
  const status = root.querySelector("#aws-compare-share-status");
  if (!field || !status) return;
  try {
    await navigator.clipboard.writeText(field.value);
    status.textContent = "Link copiado.";
  } catch {
    field.focus();
    field.select();
    status.textContent = "Link selecionado. Use a função de copiar do seu dispositivo.";
  }
}

export function renderRelatedComparisons(kind, id) {
  const related = comparisonsForReference(kind, id);
  if (!related.length) return "";
  const links = `<ul class="aws-library-related-links">${related.map(({ group, path }) =>
    `<li><a class="text-link" ${routeAttrs(path)}>${e(group.title)} <span aria-hidden="true">→</span></a></li>`).join("")}</ul>`;
  // Na ficha de serviço, as comparações são um dos blocos recolhidos de "Aprofundar"; sem comparação, nada aparece.
  if (kind === "service") return serviceDisclosure("related-comparisons", "Comparações", e(plural(related.length, "comparação", "comparações")), links);
  return section("related-comparisons", "Comparações relacionadas", links);
}
