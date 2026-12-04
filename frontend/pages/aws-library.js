import { awsLibraryHref } from "../aws-library-navigation.js";
import { filterAwsLibraryServices } from "../data/aws-library/index.js";
import { e, icon, plural } from "../ui.js";

const serviceCount = (count) => plural(count, "serviço", "serviços");
const detailPath = (certification, service) => `${certification.id}/${service.slug}`;
export const routeAttrs = (path) => `href="${e(awsLibraryHref(path))}" data-aws-library-path="${e(path)}"`;
const accent = (category) => ` data-accent="${e(category.accent)}"`;

export function officialLink({ label, url }) {
  try {
    const link = new URL(url);
    if (link.protocol !== "https:" || link.username || link.password || link.port ||
        !(link.hostname === "repost.aws" || /(^|\.)aws\.amazon\.com$/.test(link.hostname))) return "";
  } catch { return ""; }

  return `<a class="text-link aws-library-official" href="${e(url)}" target="_blank" rel="noopener noreferrer" aria-label="${e(label)} (abre em nova aba)">${e(label)} ${icon("external", 16)}</a>`;
}

function categoryButton(category, selected) {
  return `<li><button type="button" class="aws-library-category-card"${accent(category)} data-aws-library-category="${e(category.id)}"
    aria-pressed="${category.id === selected}" aria-controls="aws-library-results">
    <span class="aws-library-category-name">${e(category.name)}</span>
    <span class="aws-library-category-count">${serviceCount(category.count)}</span>
  </button></li>`;
}

function categoryCards(categories, selected) {
  const featured = categories.filter((category) => category.featured);
  const remaining = categories.filter((category) => !category.featured);
  return `
    <section class="aws-library-categories" aria-labelledby="aws-library-category-title">
      <h2 id="aws-library-category-title">Explore por categoria</h2>
      <ul class="aws-library-category-grid">${featured.map((category) => categoryButton(category, selected)).join("")}</ul>
      ${remaining.length ? `<details class="aws-library-more-categories"${remaining.some(({ id }) => id === selected) ? " open" : ""}>
        <summary>Mais categorias</summary>
        <ul class="aws-library-category-grid">${remaining.map((category) => categoryButton(category, selected)).join("")}</ul>
      </details>` : ""}
    </section>`;
}

function serviceCard(certification, service) {
  const category = certification.categories.find(({ id }) => id === service.category);
  const path = detailPath(certification, service);
  const titleId = `aws-library-card-${service.slug}`;
  return `<li><a class="aws-library-service-card"${accent(category)} ${routeAttrs(path)} aria-labelledby="${e(titleId)}">
    <span class="aws-library-service-meta">
      <span class="aws-library-category-caption">${e(category.name)}</span>
      ${service.examRelevance === "essencial" ? '<span class="aws-library-essential-tag">Essencial</span>' : ""}
    </span>
    <h3 id="${e(titleId)}">${e(service.name)}</h3>
    <p>${e(service.summary)}</p>
    <span class="aws-library-card-arrow" aria-hidden="true">→</span>
  </a></li>`;
}

function catalogResults(certification, services) {
  if (!services.length) {
    return `<div class="aws-library-empty">
      <p>Tente outro nome ou sigla, ou limpe os filtros para ver todos os serviços.</p>
      <button type="button" class="button secondary" data-aws-library-reset>Limpar filtros</button>
    </div>`;
  }

  return `<ul class="aws-library-service-grid">${services.map((service) => serviceCard(certification, service)).join("")}</ul>`;
}

function resultStatus(certification, services) {
  if (!services.length) return "Nenhum serviço encontrado";
  if (services.length === certification.services.length) return serviceCount(services.length);
  return `${serviceCount(services.length)} de ${certification.services.length}`;
}

function catalogPage(certification, filters, study) {
  const { query, category, essentials } = filters;
  const services = filterAwsLibraryServices(certification, filters);
  const guideLink = officialLink({ label: "Guia oficial do exame", url: certification.guideUrl });
  const badgeSrc = certification.badge && new URL(certification.badge, new URL("../", import.meta.url)).href;
  return `
    <header class="aws-library-hero">
      <div class="aws-library-hero-copy">
        <span class="aws-library-exam-code">${e(certification.code)}</span>
        <h1 tabindex="-1">${e(certification.title)}</h1>
        <p>${e(certification.description)}</p>
        ${guideLink}
      </div>
      ${badgeSrc ? `<div class="aws-library-badge" aria-hidden="true"><img src="${e(badgeSrc)}" width="120" height="120" alt=""></div>` : ""}
    </header>
    <div class="aws-library-filters" role="search" aria-label="Serviços da Biblioteca AWS">
      <div class="aws-library-field">
      <label for="aws-library-search">Buscar na Biblioteca</label>
        <input type="search" id="aws-library-search" value="${e(query)}" placeholder="Nome, sigla ou palavra-chave" autocomplete="off" aria-controls="aws-library-results aws-library-foundation-matches">
      </div>
      <div class="aws-library-field">
        <label for="aws-library-category">Categoria</label>
        <select id="aws-library-category" aria-controls="aws-library-results">
          <option value="">Todas as categorias</option>
          ${certification.categories.map(({ id, name }) => `<option value="${e(id)}"${id === category ? " selected" : ""}>${e(name)}</option>`).join("")}
        </select>
      </div>
      <label class="aws-library-essentials" for="aws-library-essentials">
        <input type="checkbox" id="aws-library-essentials" aria-controls="aws-library-results"${essentials ? " checked" : ""}>
        Só essenciais
      </label>
    </div>
    <div class="aws-library-category-browse"${query.trim() ? " hidden" : ""}>
      ${categoryCards(certification.categories, category)}
    </div>
    <section class="aws-library-results-section" aria-labelledby="aws-library-results-title">
      <div class="aws-library-results-heading">
        <h2 id="aws-library-results-title" tabindex="-1">Serviços e conceitos</h2>
        <p id="aws-library-result-status" role="status">${resultStatus(certification, services)}</p>
      </div>
      <div id="aws-library-results">${catalogResults(certification, services)}</div>
    </section>
    <div id="aws-library-foundation-matches">${study?.renderFundamentalsMatches(certification, query) || ""}</div>`;
}

export function updateAwsLibraryResults(root, { certification, query = "", category = "", essentials = false, study }) {
  const results = root?.querySelector("#aws-library-results");
  if (!results) return;
  const search = root.querySelector("#aws-library-search");
  if (search.value !== query) search.value = query;
  root.querySelector("#aws-library-category").value = category;
  root.querySelector("#aws-library-essentials").checked = essentials;
  root.querySelector(".aws-library-category-browse").hidden = Boolean(query.trim());
  for (const button of root.querySelectorAll("[data-aws-library-category]")) {
    const selected = button.dataset.awsLibraryCategory === category;
    button.setAttribute("aria-pressed", String(selected));
    const disclosure = selected && button.closest("details");
    if (disclosure) disclosure.open = true;
  }

  const services = filterAwsLibraryServices(certification, { query, category, essentials });
  const status = root.querySelector("#aws-library-result-status");
  const message = resultStatus(certification, services);
  if (status.textContent !== message) status.textContent = message;
  results.innerHTML = catalogResults(certification, services);
  root.querySelector("#aws-library-foundation-matches").innerHTML = study?.renderFundamentalsMatches(certification, query) || "";
}

function breadcrumbs(certification, current) {
  return `<nav class="aws-library-breadcrumbs" aria-label="Caminho na Biblioteca AWS">
    <ol>
      <li><a class="text-link" ${routeAttrs(certification.id)}>Biblioteca AWS</a></li>
      <li><span aria-current="page">${e(current)}</span></li>
    </ol>
  </nav>`;
}

export const paragraph = (value) => `<p>${e(value)}</p>`;
export const list = (items) => `<ul>${items.map((item) => `<li>${e(item)}</li>`).join("")}</ul>`;
export const section = (id, title, contents) =>
  `<section class="aws-library-detail-section" aria-labelledby="aws-library-${id}"><h2 id="aws-library-${id}">${title}</h2>${contents}</section>`;

export function architectureFlow(flow, nodes) {
  const schematic = Boolean(nodes?.length);
  const steps = schematic ? nodes : flow;
  return `<ol class="aws-library-flow${schematic ? " aws-library-flow-nodes" : ""}" role="list" aria-label="${schematic ? "Percurso do fluxo" : "Etapas do fluxo"}">
    ${steps.map((step, index) => `<li><span>${e(step)}</span>${index < steps.length - 1 ? '<span class="aws-library-flow-arrow" aria-hidden="true">→</span>' : ""}</li>`).join("")}
  </ol>
  ${schematic && flow.length ? `<ol class="aws-library-flow-detail" aria-label="Etapas do fluxo">${flow.map((step) => `<li>${e(step)}</li>`).join("")}</ol>` : ""}`;
}

export function comparisonTable({ caption, headers, rows }) {
  return `<table class="aws-library-comparison-table" role="table">
    <caption>${e(caption)}</caption>
    <thead role="rowgroup"><tr role="row">${headers.map((header) => `<th scope="col" role="columnheader">${e(header)}</th>`).join("")}</tr></thead>
    <tbody role="rowgroup">${rows.map(([label, ...values]) => `<tr role="row">
      <th scope="row" role="rowheader">${e(label)}</th>
      ${values.map((value, index) => `<td role="cell"><span class="aws-library-table-mobile-label" aria-hidden="true">${e(headers[index + 1])}</span>${e(value)}</td>`).join("")}
    </tr>`).join("")}</tbody>
  </table>`;
}

function architecture({ title, scenario, components, flow, nodes, result }) {
  return `<div class="aws-library-architecture">
    ${title ? `<p class="aws-library-architecture-title">${e(title)}</p>` : ""}
    <dl class="aws-library-architecture-fields">
      <div><dt>Cenário</dt><dd>${e(scenario)}</dd></div>
      <div><dt>Componentes</dt><dd>${list(components)}</dd></div>
      <div class="aws-library-architecture-flow"><dt>Fluxo</dt><dd>${architectureFlow(flow, nodes)}</dd></div>
      <div class="aws-library-architecture-result"><dt>Resultado</dt><dd>${e(result)}</dd></div>
    </dl>
  </div>`;
}

function serviceNavigation(certification, service) {
  const position = certification.services.indexOf(service);
  const adjacent = [certification.services[position - 1], certification.services[position + 1]];
  return `<nav class="aws-library-detail-nav" aria-label="Navegar entre serviços">
    ${adjacent.map((item, index) => item ? `<a ${routeAttrs(detailPath(certification, item))}>
      <span>${index ? "Próximo" : "Anterior"}</span><strong>${e(item.name)}</strong>
    </a>` : "").join("")}
  </nav>`;
}

export function relatedComparisonSlot(comparator, kind, id) {
  return `<div data-aws-comparison-kind="${e(kind)}" data-aws-comparison-ref="${e(id)}">${comparator?.renderRelatedComparisons(kind, id) || ""}</div>`;
}

function detailPage(certification, service, study, comparator) {
  const category = certification.categories.find(({ id }) => id === service.category);
  const related = (service.relatedServices || []).map((slug) =>
    certification.services.find((item) => item.slug === slug)).filter(Boolean);
  const tags = new Set(service.tags || []);
  if (service.examRelevance === "essencial") tags.add("Essencial");

  return `${breadcrumbs(certification, service.name)}
    <article class="aws-library-detail"${accent(category)}>
      <header class="aws-library-detail-heading">
        <div class="aws-library-service-meta">
          <span class="aws-library-exam-code">${e(certification.code)}</span>
          <span class="aws-library-category-caption">${e(category.name)}</span>
        </div>
        <h1 tabindex="-1">${e(service.name)}</h1>
        ${service.summary && service.summary !== service.whatIs ? paragraph(service.summary) : ""}
        ${service.aliases.length ? `<p class="aws-library-keywords"><strong>Palavras-chave e nomes de busca</strong> ${service.aliases.map(e).join(" · ")}</p>` : ""}
        ${tags.size ? `<ul class="aws-library-tags">${[...tags].map((tag) => `<li class="aws-library-essential-tag">${e(tag)}</li>`).join("")}</ul>` : ""}
      </header>
      <div class="aws-library-detail-intro">
        ${section("what-is", "O que é", paragraph(service.whatIs))}
        ${section("use-cases", "Para que serve", list(service.useCases))}
        ${section("analogy", "Analogia", paragraph(service.analogy))}
        ${section("example", "Exemplo concreto", paragraph(service.concreteExample))}
      </div>
      ${section("architecture", "Arquitetura simplificada", architecture(service.architectureExample))}
      ${section("pitfalls", "Pegadinhas e pontos de atenção", list(service.commonPitfalls))}
      ${section("related", "Serviços relacionados", `<ul class="aws-library-related-links">${related.map((item) =>
        `<li><a class="text-link" ${routeAttrs(detailPath(certification, item))}>${e(item.name)} <span aria-hidden="true">→</span></a></li>`).join("")}</ul>`)}
      <div data-aws-fundamentals-ref="${e(service.slug)}">${study?.renderRelatedFundamentals(certification, service.slug) || ""}</div>
      ${relatedComparisonSlot(comparator, "service", service.slug)}
      ${section("sources", "Referências oficiais", `<ul class="aws-library-source-links">${service.officialLinks.map(officialLink).filter(Boolean).map((link) => `<li>${link}</li>`).join("")}</ul>`)}
      ${serviceNavigation(certification, service)}
    </article>`;
}

function studyNavigation(certification, area) {
  return `<nav class="aws-library-study-nav" aria-label="Áreas do Cloud Practitioner">
    <a ${routeAttrs(certification.id)}${area === "services" ? ' aria-current="page"' : ""}>Serviços AWS</a>
    <a ${routeAttrs(`${certification.id}/fundamentos`)}${area === "fundamentals" ? ' aria-current="page"' : ""}>Fundamentos</a>
    <a ${routeAttrs(`${certification.id}/comparador`)}${area === "comparison" ? ' aria-current="page"' : ""}>Comparador</a>
    <a ${routeAttrs(`${certification.id}/flashcards`)}${area === "flashcards" ? ' aria-current="page"' : ""}>Flashcards</a>
  </nav>`;
}

export function awsLibraryPage({
  certification, service, foundation, unknown = false, query = "", category = "", essentials = false,
  foundationQuery = "", domain = "", study, studyError = false,
  comparison, participants, comparisonQuery = "", comparisonCategory = "", comparator, comparisonError = false, learning,
  flashcards, flashcardPage, flashcardError, flashcardLinks,
}) {
  let content;
  if (unknown) {
    content = `${breadcrumbs(certification, "Página indisponível")}
      <div class="aws-library-empty">
        <h1 tabindex="-1">Página indisponível</h1>
        <p>Confira o endereço ou volte ao catálogo da Biblioteca AWS.</p>
        <a class="button secondary" ${routeAttrs(certification.id)}>Voltar ao catálogo</a>
      </div>`;
  } else if (flashcards !== undefined) {
    content = flashcardPage ?? `<div class="aws-library-empty"><h1 tabindex="-1">Flashcards AWS</h1>${
      flashcardError ? '<p role="alert">Os Flashcards estão indisponíveis nesta página. Recarregue para tentar novamente.</p>' :
        '<p role="status">Carregando cartões…</p>'}</div>`;
  } else if (comparison !== undefined) {
    content = comparator ? comparator.comparisonsPage(certification, comparison, participants, {
      query: comparisonQuery, category: comparisonCategory,
    }) : `<div class="aws-library-empty">
      <h1 tabindex="-1">Comparador AWS</h1>
      ${comparisonError ? '<p role="alert">Não foi possível carregar o comparador.</p><button type="button" class="button secondary" data-aws-comparison-retry>Tentar novamente</button>' :
        '<p role="status">Carregando comparações…</p>'}
    </div>`;
  } else if (foundation !== undefined) {
    content = study ? study.fundamentalsPage(certification, foundation, { query: foundationQuery, domain }, comparator) :
      `<div class="aws-library-empty">
        <h1 tabindex="-1">Fundamentos do CLF-C02</h1>
        ${studyError ? '<p role="alert">Não foi possível carregar os fundamentos.</p><button type="button" class="button secondary" data-aws-foundations-retry>Tentar novamente</button>' :
          '<p role="status">Carregando fundamentos…</p>'}
      </div>`;
  } else {
    content = service ? detailPage(certification, service, study, comparator) : catalogPage(certification, { query, category, essentials }, study);
  }
  const ref = service ? `s:${service.slug}` : foundation ? `f:${foundation}` : comparison ? `c:${comparison}` : "";
  const practice = ref ? `<div data-learning-ref="${e(ref)}">${learning?.renderRelatedPractice(ref) || ""}</div>` : "";
  const recall = ref ? `<div data-flashcard-ref="${e(ref)}" data-flashcard-certification="${e(certification.id)}">${flashcardLinks?.renderFlashcardLink(ref, certification.id) || ""}</div>` : "";
  const area = flashcards !== undefined ? "flashcards" : comparison !== undefined ? "comparison" : foundation !== undefined ? "fundamentals" : "services";
  return `<div class="aws-library-page">${studyNavigation(certification, area)}${content}${recall}${practice}</div>`;
}
