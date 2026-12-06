import { awsLibraryHome, awsLibraryHref } from "../aws-library-navigation.js";
import { awsLibraryCertifications, awsLibraryService, filterAwsLibraryServices } from "../data/aws-library/index.js";
import { libraryLevels } from "../data/aws-library/certifications.js";
import { librarySectionCounts } from "../data/aws-library/summary.js";
import { studyStartOverview, studyStartPath, studyStartRoute } from "../data/aws-library/clf-c02/start-path.js";
import { awsIconTile } from "../aws-library-icons.js";
import { architectureFlow, componentList } from "../aws-visual-flows.js";
import { exampleFlowVisuals } from "../data/aws-library/visual/example-flows.js";
import { layeredBlock, layeredList } from "../aws-reading-layers.js";
import { hasInteractiveAnimations, renderInteractiveSection } from "../aws-animations-catalog.js";
import { challengeCatalogPath, challengeForReference, challengePath } from "../aws-challenges-navigation.js";
import { e, icon, plural } from "../ui.js";

const serviceCount = (count) => plural(count, "serviço", "serviços");
const detailPath = (certification, service) => `${certification.id}/${service.slug}`;
export const routeAttrs = (path) => `href="${e(awsLibraryHref(path))}" data-aws-library-path="${e(path)}"`;
export const libraryRouteLink = (path, label, className = "text-link") =>
  `<a class="${e(className)}" ${routeAttrs(path)}>${e(label)}</a>`;
const accent = (category) => ` data-accent="${e(category.accent)}"`;

export function officialLink({ label, url }) {
  try {
    const link = new URL(url);
    if (link.protocol !== "https:" || link.username || link.password || link.port ||
        !(link.hostname === "repost.aws" || /(^|\.)aws\.amazon\.com$/.test(link.hostname))) return "";
  } catch { return ""; }

  return `<a class="text-link aws-library-official" href="${e(url)}" target="_blank" rel="noopener noreferrer" aria-label="${e(label)} (abre em nova aba)">${e(label)} ${icon("external", 16)}</a>`;
}

const categoryFeatures = {
  compute: ["ec2", "elastic-beanstalk"], storage: ["s3", "ebs", "efs"], database: ["rds", "dynamodb"],
  networking: ["vpc", "route-53", "cloudfront"], security: ["iam", "kms", "waf"],
  serverless: ["lambda", "fargate"], management: ["cloudwatch", "cloudtrail"], integration: ["sqs", "sns"],
};

const compactName = (service) => service.name.match(/\((?:Amazon |AWS )?([A-Z][A-Z0-9-]{1,8})\)/)?.[1] ||
  service.name.replace(/^(?:Amazon|AWS) /, "");

function categoryButton(category, selected) {
  const names = categoryFeatures[category.id]?.map((slug) => compactName(awsLibraryService(slug)));
  return `<li><button type="button" class="aws-library-category-card aws-library-family-card"${accent(category)} data-aws-library-category="${e(category.id)}"
    aria-pressed="${category.id === selected}" aria-controls="aws-library-results" aria-label="Explorar ${e(category.name)}">
    <span class="aws-library-family-top">${awsIconTile("categories", category.id, { size: 34 })}
      <span class="aws-library-category-count">${serviceCount(category.count)}</span></span>
    <span class="aws-library-category-name">${e(category.name)}</span>
    <span class="aws-library-category-description">${e(category.description)}</span>
    ${names?.length ? `<span class="aws-library-category-examples">${e(names.join(" · "))}</span>` : ""}
  </button></li>`;
}

function categoryCards(categories, selected) {
  return `<section class="aws-library-categories" aria-labelledby="aws-library-category-title">
    <h2 id="aws-library-category-title">Categorias AWS</h2>
    <ul class="aws-library-category-grid aws-library-families">${categories.map((category) => categoryButton(category, selected)).join("")}</ul>
  </section>`;
}

function certificationStats(certification) {
  const counts = librarySectionCounts[certification.id] ?? {};
  return [
    [certification.services.length, "Serviços"],
    [counts.fundamentals ?? 0, "Fundamentos"],
    [counts.comparisons ?? 0, "Comparações"],
    [counts.flashcards ?? 0, "Flashcards"],
  ];
}

function certificationCard(certification, level) {
  const active = certification.status !== "preparing";
  const action = active ? "Abrir biblioteca" : "Ver detalhes";
  const status = { available: "Disponível", partial: "Cobertura parcial", preparing: "Em preparação" }[certification.status];
  const stats = active ? `<dl class="aws-library-cert-stats">${certificationStats(certification).map(([count, label]) =>
    `<div><dt>${label}</dt><dd>${count}</dd></div>`).join("")}</dl>` : '<p class="aws-library-cert-empty-count">0 conteúdos revisados</p>';
  return `<li><article class="aws-library-cert-card" data-level="${e(level.id)}">
    <div class="aws-library-cert-top">
      <span class="aws-library-pictogram" aria-hidden="true">${icon(certification.symbol, 28)}</span>
      <span class="aws-library-cert-status${active ? " is-available" : ""}">${status}</span>
    </div>
    <div class="aws-library-cert-meta"><span class="aws-library-exam-code">${e(certification.code)}</span><span>${e(level.title)}</span></div>
    <h3>${e(certification.title)}</h3>
    ${paragraph(certification.description)}
    ${stats}
    <a class="button ${active ? "primary" : "secondary"}" ${routeAttrs(certification.id)}
      aria-label="${action} para ${e(certification.code)}">${action}</a>
  </article></li>`;
}

function libraryHomePage() {
  return `<div class="aws-library-page aws-library-home">
    <header class="aws-library-home-heading">
      <div><h1 tabindex="-1">Biblioteca AWS</h1>
      <p>Estude serviços, explore arquiteturas e compare soluções para a sua certificação.</p></div>
      <span class="aws-library-pictogram" aria-hidden="true">${icon("library", 42)}</span>
    </header>
    ${libraryLevels.map((level) => `<section class="aws-library-level" data-level="${e(level.id)}" aria-labelledby="aws-library-level-${e(level.id)}">
      <header><h2 id="aws-library-level-${e(level.id)}">${e(level.title)}</h2><p>${e(level.description)}</p></header>
      <ul class="aws-library-cert-grid">${awsLibraryCertifications.filter(({ level: id }) => id === level.id)
        .map((certification) => certificationCard(certification, level)).join("")}</ul>
    </section>`).join("")}
  </div>`;
}

function challengeCatalogLink(show) {
  return show === undefined ? "" : `<div data-aws-challenge-suggestion${show ? "" : " hidden"}>
    ${libraryRouteLink(challengeCatalogPath, "Explorar desafios conceituais AWS", "button secondary")}</div>`;
}

function certificationHeading(certification, showChallenges) {
  const level = libraryLevels.find(({ id }) => id === certification.level);
  const preparing = certification.status === "preparing";
  return `<header class="aws-library-hero aws-library-cert-heading" data-level="${e(level.id)}">
    <span class="aws-library-pictogram" aria-hidden="true">${icon(certification.symbol, 32)}</span>
    <div class="aws-library-hero-copy">
      <div class="aws-library-cert-meta"><span class="aws-library-exam-code">${e(certification.code)}</span><span>${e(level.title)}</span></div>
      <h1 tabindex="-1">${e(certification.title)}</h1>
      ${paragraph(certification.description)}
      ${preparing ? '<p class="aws-library-cert-status">Em preparação · 0 conteúdos revisados</p>' : ""}
      ${officialLink({ label: "Guia oficial do exame", url: certification.guideUrl })}
      ${challengeCatalogLink(showChallenges)}
    </div>
  </header>`;
}

function discoveryHeading(certification) {
  const { fundamentals, comparisons } = librarySectionCounts[certification.id];
  return `<header class="aws-discovery-heading">
    <p class="aws-library-cert-meta"><span class="aws-library-exam-code">${e(certification.code)}</span></p>
    <h1 tabindex="-1">${e(certification.title)}</h1>
    <p>${certification.services.length} fichas · ${fundamentals} fundamentos · ${comparisons} comparações</p>
  </header>`;
}

function serviceCard(certification, service) {
  const category = certification.categories.find(({ id }) => id === service.category);
  const path = detailPath(certification, service);
  const titleId = `aws-library-card-${service.slug}`;
  return `<li><a class="aws-library-service-card"${accent(category)} ${routeAttrs(path)} aria-labelledby="${e(titleId)}">
    <span class="aws-library-service-card-top">
      ${awsIconTile("services", service.slug)}
      ${service.examRelevance === "essencial" ? '<span class="aws-library-essential-tag">Essencial</span>' : ""}
    </span>
    <span class="aws-library-category-caption">${e(category.name)}</span>
    <h3 id="${e(titleId)}">${e(service.name)}</h3>
    <p>${e(service.summary)}</p>
  </a></li>`;
}

function groupedServices(certification, services) {
  return `<div class="aws-library-grouped">${certification.categories.map((category) => {
    const members = services.filter((service) => service.category === category.id);
    if (!members.length) return "";
    const heading = `aws-library-group-${category.id}`;
    return `<section aria-labelledby="${heading}"${accent(category)}>
      <header>${awsIconTile("categories", category.id, { size: 28 })}<h3 id="${heading}">${e(category.name)}</h3>
        <span>${serviceCount(members.length)}</span></header>
      <ul>${members.map((service) => `<li><a ${routeAttrs(detailPath(certification, service))}>
        ${awsIconTile("services", service.slug, { size: 23 })}<span>${e(service.name)}</span>
      </a></li>`).join("")}</ul>
    </section>`;
  }).join("")}</div>`;
}

function catalogResults(certification, services, view) {
  if (!services.length) {
    return `<div class="aws-library-empty">
      <p>Tente outro nome ou sigla, ou limpe os filtros para ver todos os serviços.</p>
      <button type="button" class="button secondary" data-aws-library-reset>Limpar filtros</button>
    </div>`;
  }

  if (view === "grouped") return groupedServices(certification, services);
  return `<ul class="aws-library-service-grid">${services.map((service) => serviceCard(certification, service)).join("")}</ul>`;
}

function resultStatus(certification, services) {
  if (!services.length) return "Nenhum serviço encontrado";
  if (services.length === certification.services.length) return serviceCount(services.length);
  return `${serviceCount(services.length)} de ${certification.services.length}`;
}

function catalogPage(certification, filters, study) {
  const { query, category, essentials, view, showChallengeLinks } = filters;
  const services = filterAwsLibraryServices(certification, filters);
  return `${certificationHeading(certification, showChallengeLinks)}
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
    <div class="aws-library-catalog-tools">
      <div class="aws-library-view-switch" role="group" aria-label="Visualização dos serviços">
        <button type="button" data-aws-library-view="cards" aria-controls="aws-library-results" aria-pressed="${view === "cards"}">${icon("grid", 18)} Categorias e fichas</button>
        <button type="button" data-aws-library-view="grouped" aria-controls="aws-library-results" aria-pressed="${view === "grouped"}">${icon("library", 18)} Lista agrupada</button>
      </div>
      <a class="text-link" href="#aws-library-results-title" data-aws-library-section="aws-library-results-title">Ir para serviços</a>
    </div>
    <div class="aws-library-category-browse"${query.trim() || view === "grouped" ? " hidden" : ""}>
      ${categoryCards(certification.categories, category)}
    </div>
    <section class="aws-library-results-section" aria-labelledby="aws-library-results-title">
      <div class="aws-library-results-heading">
        <h2 id="aws-library-results-title" tabindex="-1">Serviços AWS</h2>
        <p id="aws-library-result-status" role="status">${resultStatus(certification, services)}</p>
      </div>
      <div id="aws-library-results">${catalogResults(certification, services, view)}</div>
    </section>
    <div id="aws-library-foundation-matches">${study?.renderFundamentalsMatches(certification, query) || ""}</div>`;
}

export function updateAwsLibraryResults(root, { certification, query = "", category = "", essentials = false, view = "cards", study }) {
  const results = root?.querySelector("#aws-library-results");
  if (!results) return;
  const search = root.querySelector("#aws-library-search");
  if (search.value !== query) search.value = query;
  root.querySelector("#aws-library-category").value = category;
  root.querySelector("#aws-library-essentials").checked = essentials;
  root.querySelector(".aws-library-category-browse").hidden = Boolean(query.trim()) || view === "grouped";
  for (const button of root.querySelectorAll("[data-aws-library-view]")) {
    button.setAttribute("aria-pressed", String(button.dataset.awsLibraryView === view));
  }
  for (const button of root.querySelectorAll("[data-aws-library-category]")) {
    const selected = button.dataset.awsLibraryCategory === category;
    button.setAttribute("aria-pressed", String(selected));
  }

  const services = filterAwsLibraryServices(certification, { query, category, essentials });
  const status = root.querySelector("#aws-library-result-status");
  const message = resultStatus(certification, services);
  if (status.textContent !== message) status.textContent = message;
  results.innerHTML = catalogResults(certification, services, view);
  root.querySelector("#aws-library-foundation-matches").innerHTML = study?.renderFundamentalsMatches(certification, query) || "";
}

export function libraryBreadcrumbs(certification, trail = []) {
  const items = [["Biblioteca AWS", awsLibraryHome], [certification.code, certification.id], ...trail];
  return `<nav class="aws-library-breadcrumbs" aria-label="Caminho na Biblioteca AWS"><ol>
    ${items.map(([label, path], index) => `<li>${index < items.length - 1
      ? `<a class="text-link" ${routeAttrs(path)}>${e(label)}</a>`
      : `<span aria-current="page">${e(label)}</span>`}</li>`).join("")}
  </ol></nav>`;
}

// Um item com nível (terceiro valor) abre um grupo de leitura: essencial, contexto, aprofundamento ou continuidade.
export function readingIndex(items, label = "Nesta página") {
  return `<nav class="aws-library-reading-index" aria-label="${e(label)}"><ul>
    ${items.map(([id, title, level]) => `${level ? `<li class="aws-library-index-level" aria-hidden="true">${e(level)}</li>` : ""}<li><a class="text-link" href="#aws-library-${id}" data-aws-library-section="aws-library-${id}">${e(title)}</a></li>`).join("")}
  </ul></nav>`;
}

// No celular, o mesmo índice fica recolhido para o conteúdo começar mais cedo. O índice completo aparece nas telas
// largas; cada versão só é exibida na sua faixa de largura.
export function compactReadingIndex(items, label = "Nesta página") {
  return `<details class="aws-library-index-compact"><summary>${e(label)} <span>(${items.length} seções)</span></summary>
    <nav aria-label="${e(label)}"><ul>${items.map(([id, title]) =>
      `<li><a class="text-link" href="#aws-library-${id}" data-aws-library-section="aws-library-${id}">${e(title)}</a></li>`).join("")}</ul></nav>
  </details>`;
}

export const paragraph = (value) => `<p>${e(value)}</p>`;
export const list = (items) => `<ul>${items.map((item) => `<li>${e(item)}</li>`).join("")}</ul>`;
export const section = (id, title, contents) =>
  `<section class="aws-library-detail-section" aria-labelledby="aws-library-${id}"><h2 id="aws-library-${id}">${title}</h2>${contents}</section>`;

// O percurso visual mora em aws-visual-flows.js; a Biblioteca, os fundamentos e o Comparador o importam daqui.
export { architectureFlow };

// `dimensions` marca cada linha com o índice da dimensão, para a consulta por dimensão do Comparador.
export function comparisonTable({ caption, headers, rows, headerIcons = [], rowIcons = [], dimensions = false }) {
  return `<table class="aws-library-comparison-table" role="table">
    <caption>${e(caption)}</caption>
    <thead role="rowgroup"><tr role="row">${headers.map((header, index) =>
      `<th scope="col" role="columnheader">${headerIcons[index] || ""}<span>${e(header)}</span></th>`).join("")}</tr></thead>
    <tbody role="rowgroup">${rows.map(([label, ...values], row) => `<tr role="row"${dimensions ? ` data-dimension="${row}"` : ""}>
      <th scope="row" role="rowheader">${rowIcons[row] || ""}<span>${e(label)}</span></th>
      ${values.map((value, index) => `<td role="cell"><span class="aws-library-table-mobile-label" aria-hidden="true">${e(headers[index + 1])}</span>${e(value)}</td>`).join("")}
    </tr>`).join("")}</tbody>
  </table>`;
}

function architecture({ title, scenario, components, flow, nodes, result }, visual) {
  return `<div class="aws-library-architecture">
    ${title ? `<p class="aws-library-architecture-title">${e(title)}</p>` :
      '<h3 class="aws-library-architecture-context">Exemplo da ficha</h3>'}
    <dl class="aws-library-architecture-fields">
      <div><dt>Cenário</dt><dd>${e(scenario)}</dd></div>
      <div><dt>Componentes</dt><dd>${componentList(components, visual?.components)}</dd></div>
      <div class="aws-library-architecture-flow"><dt>Como funciona</dt><dd>${architectureFlow(flow, nodes, visual)}</dd></div>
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

export function startPathContext(certification, ref, active) {
  const position = studyStartPath.indexOf(ref);
  if (certification.id !== "clf-c02" || position < 0) return "";
  if (!active) return `<p class="aws-start-path-context">${libraryRouteLink(studyStartRoute(ref), "Ler no percurso Comece por aqui")}</p>`;
  return `<div class="aws-start-path-context">
    <p><strong>Comece por aqui</strong> · Etapa ${position + 1} de ${studyStartPath.length}</p>
    ${libraryRouteLink(studyStartOverview, "Ver todas as etapas")}
  </div>`;
}

export function studyStartProgressMessage(status) {
  if (status === "offline") return "Sem conexão para consultar o progresso do percurso.";
  if (status === "unavailable") return "Não foi possível consultar o progresso do percurso agora.";
  return "Carregando o progresso do percurso…";
}

function startPathLink(certification, ref, label, variant, getFundamental) {
  const [kind, id] = ref.split(":");
  const title = kind === "f" ? getFundamental?.(id)?.title : certification.services.find(({ slug }) => slug === id)?.name;
  return `<a class="button ${variant}" ${routeAttrs(studyStartRoute(ref))}><span>${e(label)}</span>
    <strong${kind === "f" && !title ? ` data-aws-start-fundamental="${e(id)}"` : ""}>${e(title || "")}</strong></a>`;
}

export function startPathNavigation(certification, ref, getFundamental) {
  const position = studyStartPath.indexOf(ref);
  const before = studyStartPath[position - 1];
  const after = studyStartPath[position + 1];
  return `<nav class="aws-start-path-nav" aria-label="Navegar no percurso Comece por aqui">
    ${before ? startPathLink(certification, before, "Leitura anterior", "secondary", getFundamental) : ""}
    ${after ? startPathLink(certification, after, "Próxima leitura", "primary", getFundamental) :
      libraryRouteLink(studyStartOverview, "Voltar às etapas do percurso", "button primary")}
  </nav>`;
}

// "Marcar leitura como concluída", "Favoritar" e o aviso de armazenamento ficam no fim da leitura, junto da
// navegação seguinte: a definição aparece mais cedo no celular (achado A-01) e nada é ocultado.
export const readingProgress = (ref, version) => `<div class="aws-library-reading-progress">
  <div data-study-content="${e(ref)}"${version ? ` data-study-version="${e(version)}"` : ""}></div></div>`;

export function relatedComparisonSlot(comparator, kind, id) {
  return `<div data-aws-comparison-kind="${e(kind)}" data-aws-comparison-ref="${e(id)}">${comparator?.renderRelatedComparisons(kind, id) || ""}</div>`;
}

function detailPage(certification, service, study, comparator, visuals, startPathReading) {
  const category = certification.categories.find(({ id }) => id === service.category);
  const ref = `s:${service.slug}`;
  const related = (service.relatedServices || []).map(awsLibraryService).filter(Boolean);
  const tags = new Set(service.tags || []);
  if (service.examRelevance === "essencial") tags.add("Essencial");
  const items = [
    ["what-is", "O que é", "Essencial"], ["use-cases", "Casos de uso"],
    ["example", "Exemplo", "Contexto"], ["architecture", "Arquitetura e fluxo"],
    ...(hasInteractiveAnimations(ref) ? [["interactive", "Explore como funciona"]] : []),
    ["analogy", "Analogia"],
    ["pitfalls", "Pontos de atenção", "Aprofundamento"],
    ["related", "Conteúdos relacionados", "Continuidade"], ["sources", "Referências"],
  ];
  return `${libraryBreadcrumbs(certification, [[service.name]])}
    <article class="aws-library-detail aws-library-service-detail"${accent(category)}>
      <header class="aws-library-detail-heading">
        ${awsIconTile("services", service.slug, { size: 64, eager: true })}
        <div class="aws-library-service-heading-copy">
          <div class="aws-library-service-meta">
            <span class="aws-library-exam-code">${e(certification.code)}</span>
            <span class="aws-library-category-caption">${e(category.name)}</span>
            ${tags.size ? `<ul class="aws-library-tags">${[...tags].map((tag) => `<li class="aws-library-essential-tag">${e(tag)}</li>`).join("")}</ul>` : ""}
          </div>
          <h1 tabindex="-1">${e(service.name)}</h1>
          ${startPathContext(certification, ref, startPathReading)}
          ${paragraph(service.summary)}
        </div>
      </header>
      <div class="aws-library-editorial">
        <aside class="aws-library-editorial-index" aria-label="Índice da ficha">${readingIndex(items)}${compactReadingIndex(items, "Nesta ficha")}</aside>
        <div class="aws-library-editorial-body">
          ${section("what-is", "O que é", paragraph(service.whatIs))}
          ${section("use-cases", "Para que serve", list(service.useCases))}
          ${section("example", "Exemplo concreto", paragraph(service.concreteExample))}
          ${section("architecture", "Arquitetura e fluxo", `
            <div data-aws-diagram-service="${e(service.slug)}">${visuals?.serviceDiagram(service.slug) || ""}</div>
            ${layeredBlock(ref, "example", architecture(service.architectureExample, exampleFlowVisuals[service.slug]))}`)}
          ${renderInteractiveSection(ref)}
          ${section("analogy", "Analogia", paragraph(service.analogy))}
          ${section("pitfalls", "Pegadinhas e pontos de atenção", layeredList(`s:${service.slug}`, "pitfalls", service.commonPitfalls))}
          ${section("related", "Serviços relacionados", `<ul class="aws-library-related-links">${related.map((item) =>
            `<li><a class="text-link" ${routeAttrs(detailPath(certification, item))}>${awsIconTile("services", item.slug, { size: 22 })} ${e(item.name)}</a></li>`).join("")}</ul>`)}
          <div data-aws-fundamentals-ref="${e(service.slug)}">${study?.renderRelatedFundamentals(certification, service.slug) || ""}</div>
          ${relatedComparisonSlot(comparator, "service", service.slug)}
          ${section("sources", "Referências oficiais", `<ul class="aws-library-source-links">${service.officialLinks.map(officialLink).filter(Boolean).map((link) => `<li>${link}</li>`).join("")}</ul>
            ${service.aliases.length ? `<p class="aws-library-keywords"><strong>Palavras-chave e nomes de busca</strong> ${service.aliases.map(e).join(" · ")}</p>` : ""}`)}
          ${readingProgress(ref, service.studyVersion)}
          ${startPathReading ? startPathNavigation(certification, ref, study?.getFundamental) : serviceNavigation(certification, service)}
        </div>
      </div>
    </article>`;
}

const studyAreas = {
  services: ["", "Serviços AWS", "grid"],
  fundamentals: ["/fundamentos", "Fundamentos", "book"],
  comparison: ["/comparador", "Comparador", "network"],
  flashcards: ["/flashcards", "Flashcards", "library"],
};

function studyNavigation(certification, area) {
  if (!certification.areas.length) return "";
  return `<nav class="aws-library-study-nav" aria-label="Áreas do ${e(certification.shortTitle)}">
    ${certification.areas.map((id) => {
      const [suffix, label, symbol] = studyAreas[id];
      return `<a ${routeAttrs(certification.id + suffix)}${area === id ? ' aria-current="page"' : ""}>${icon(symbol, 18)} ${label}</a>`;
    }).join("")}
  </nav>`;
}

function discoveryNavigation(certification, showChallenges) {
  return `<nav class="aws-discovery-other" aria-labelledby="aws-discovery-other-title">
    <h2 id="aws-discovery-other-title">Outras formas de estudar</h2>
    <ul>
      ${certification.areas.filter((id) => id !== "services").map((id) => {
        const [suffix, label] = studyAreas[id];
        return `<li>${libraryRouteLink(certification.id + suffix, label)}</li>`;
      }).join("")}
      ${showChallenges === undefined ? "" : `<li data-aws-challenge-suggestion${showChallenges ? "" : " hidden"}>
        ${libraryRouteLink(challengeCatalogPath, "Explorar desafios conceituais AWS")}</li>`}
      <li>${officialLink({ label: "Guia oficial do exame", url: certification.guideUrl })}</li>
    </ul>
  </nav>`;
}

export function awsLibraryPage({
  home, certification, service, foundation, unknown = false, query = "", category = "", essentials = false, view = "cards",
  foundationQuery = "", domain = "", study, studyError = false,
  comparison, participants, comparisonQuery = "", comparisonCategory = "", comparator, comparisonError = false, learning, visuals,
  flashcards, flashcardPage, flashcardError, flashcardLinks,
  discovery, browse, limit, favorites, unstudied, progress,
  startPathOverview, startPathReading,
  challenge, challengeModule, challengeError, challengeAccount, showChallengeLinks,
}) {
  if (home) return libraryHomePage();
  if (challenge !== undefined) return `<div class="aws-library-page aws-challenges-page">${challengeModule ?
    challengeModule.challengesPage(certification, challenge, challengeAccount) :
    `${libraryBreadcrumbs(certification, [["Desafios conceituais"]])}
      <div class="aws-library-empty"><h1 tabindex="-1">Desafios conceituais AWS</h1>
        ${challengeError ? '<p role="alert">Não foi possível carregar os desafios.</p><button type="button" class="button secondary" data-aws-challenge-retry>Tentar novamente</button>' :
          '<p role="status">Carregando desafios…</p>'}</div>`}</div>`;
  let content;
  if (unknown) {
    content = `${libraryBreadcrumbs(certification, [["Página indisponível"]])}
      <div class="aws-library-empty">
        <h1 tabindex="-1">Página indisponível</h1>
        <p>Confira o endereço ou volte ao catálogo da Biblioteca AWS.</p>
        <a class="button secondary" ${routeAttrs(certification.id)}>Voltar ao catálogo</a>
      </div>`;
  } else if (certification.status === "preparing") {
    content = libraryBreadcrumbs(certification) + certificationHeading(certification);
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
    content = study ? study.fundamentalsPage(certification, foundation, { query: foundationQuery, domain }, comparator, startPathReading) :
      `<div class="aws-library-empty">
        <h1 tabindex="-1">Fundamentos do CLF-C02</h1>
        ${studyError ? '<p role="alert">Não foi possível carregar os fundamentos.</p><button type="button" class="button secondary" data-aws-foundations-retry>Tentar novamente</button>' :
          '<p role="status">Carregando fundamentos…</p>'}
      </div>`;
  } else {
    if (service) content = detailPage(certification, service, study, comparator, visuals, startPathReading);
    else if (discovery) {
      content = libraryBreadcrumbs(certification) + discoveryHeading(certification) + (discovery.module ?
        discovery.module.discoveryCatalog(certification, { query, category, essentials, browse, limit, favorites, unstudied, progress, learning, showChallengeLinks, startPathOverview }) :
        discovery.error ? '<div class="aws-library-empty"><p role="alert">O catálogo não carregou.</p><button type="button" class="button secondary" data-aws-discovery-retry>Tentar novamente</button></div>' :
          '<p role="status">Carregando catálogo…</p>') + discoveryNavigation(certification, showChallengeLinks);
    } else content = libraryBreadcrumbs(certification) + catalogPage(certification, { query, category, essentials, view, showChallengeLinks }, study);
  }
  const ref = service ? `s:${service.slug}` : foundation ? `f:${foundation}` : comparison ? `c:${comparison}` : "";
  const practice = ref ? `<div data-learning-ref="${e(ref)}">${learning?.renderRelatedPractice(ref) || ""}</div>` : "";
  const recall = ref ? `<div data-flashcard-ref="${e(ref)}" data-flashcard-certification="${e(certification.id)}">${flashcardLinks?.renderFlashcardLink(ref, certification.id) || ""}</div>` : "";
  const area = flashcards !== undefined ? "flashcards" : comparison !== undefined ? "comparison" : foundation !== undefined ? "fundamentals" : "services";
  const relatedChallenge = showChallengeLinks !== undefined && challengeForReference(ref);
  const contextualChallenge = relatedChallenge ? `<section class="aws-challenge-context" aria-labelledby="aws-challenge-context"
    data-aws-challenge-suggestion${showChallengeLinks ? "" : " hidden"}>
    <h2 id="aws-challenge-context">Aplique este conteúdo</h2>
    ${libraryRouteLink(challengePath(relatedChallenge.id), relatedChallenge.title, "button secondary")}</section>` : "";
  return `<div class="aws-library-page">${discovery ? "" : studyNavigation(certification, area)}${content}${contextualChallenge}${recall}${practice}</div>`;
}
