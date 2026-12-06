import { diagramFigure } from "../aws-library-diagrams.js";
import { foundationGraph } from "../data/aws-library/diagrams/comparisons.js";
import { awsIconTile } from "../aws-library-icons.js";
import { e, icon, plural } from "../ui.js";
import { awsLibrarySearchTerms, filterAwsLibraryServices } from "../data/aws-library/index.js";
import {
  filterFundamentals, fundamentalDomains, fundamentals, fundamentalsForService, fundamentalsGuide, getFundamental,
} from "../data/aws-library/clf-c02/fundamentals/index.js";
import { architectureFlow, comparisonTable, libraryBreadcrumbs, list, officialLink, paragraph, readingIndex, relatedComparisonSlot, routeAttrs, section, startPathContext, startPathNavigation } from "./aws-library.js";

export { getFundamental };

const foundationPath = (certification, id) => `${certification.id}/fundamentos${id ? `/${id}` : ""}`;
const domainById = (id) => fundamentalDomains.find((domain) => domain.id === id);
const foundationCount = (count) => plural(count, "fundamento", "fundamentos");
const serviceCount = (count) => plural(count, "serviço", "serviços");
const domainSymbols = { "1": "bulb", "2": "users", "3": "network", "4": "clock" };
const domainSymbol = (id) => awsIconTile("concept", id, { size: 28, fallback: domainSymbols[id] });

function sectionLinks(entries) {
  return `<ul class="aws-library-related-links">${entries.map(({ title, path }) =>
    `<li><a class="text-link" ${routeAttrs(path)}>${e(title)} <span aria-hidden="true">→</span></a></li>`).join("")}</ul>`;
}

function domainCards(selected) {
  return `<section aria-labelledby="aws-foundations-domains">
    <h2 id="aws-foundations-domains">Domínios do exame</h2>
    <p class="aws-library-domain-explanation">Os percentuais indicam a distribuição oficial do conteúdo pontuado. Um fundamento pode atender a tarefas de mais de um domínio.</p>
    <ul class="aws-library-category-grid aws-library-domain-grid">${fundamentalDomains.map((domain) => {
      const count = filterFundamentals({ domain: domain.id }).length;
      return `<li><button type="button" class="aws-library-category-card aws-library-domain-card" data-accent="${e(domain.accent)}"
        data-aws-foundation-domain="${e(domain.id)}" aria-pressed="${domain.id === selected}" aria-controls="aws-foundations-results">
        <span class="aws-library-domain-meta">${domainSymbol(domain.id)}<span>Domínio ${e(domain.id)}</span><span>${e(domain.weight)}%</span></span>
        <span class="aws-library-category-name">${e(domain.title)}</span>
        <span class="aws-library-category-count">${e(foundationCount(count))}</span>
      </button></li>`;
    }).join("")}</ul>
  </section>`;
}

function topicCard(certification, topic) {
  const domain = domainById(topic.domain);
  const titleId = `aws-foundation-card-${topic.id}`;
  return `<li><a class="aws-library-service-card aws-library-foundation-card" data-accent="${e(domain.accent)}"
    ${routeAttrs(foundationPath(certification, topic.id))} aria-labelledby="${e(titleId)}">
    ${domainSymbol(domain.id)}
    <span class="aws-library-category-caption">Domínio ${e(domain.id)} · ${e(domain.title)}</span>
    <h3 id="${e(titleId)}">${e(topic.title)}</h3>
    <p>${e(topic.summary)}</p>
  </a></li>`;
}

function topicGrid(certification, topics) {
  if (!topics.length) return `<div class="aws-library-empty">
    <p>Tente outro termo ou limpe os filtros para ver todos os fundamentos.</p>
    <button type="button" class="button secondary" data-aws-foundations-reset>Limpar filtros</button>
  </div>`;
  return `<ul class="aws-library-service-grid">${topics.map((topic) => topicCard(certification, topic)).join("")}</ul>`;
}

function serviceMatches(certification, query) {
  if (!awsLibrarySearchTerms(query).length) return "";
  const matches = filterAwsLibraryServices(certification, { query });
  if (!matches.length) return "";
  return `<section class="aws-library-cross-matches" aria-labelledby="aws-foundations-services-title">
    <h2 id="aws-foundations-services-title">Serviços AWS encontrados</h2>
    <p>${e(serviceCount(matches.length))}</p>
    ${sectionLinks(matches.map((service) => ({ title: service.name, path: `${certification.id}/${service.slug}` })))}
  </section>`;
}

export function renderFundamentalsMatches(certification, query) {
  if (!awsLibrarySearchTerms(query).length) return "";
  const matches = filterFundamentals({ query });
  if (!matches.length) return "";
  return `<section class="aws-library-cross-matches" aria-labelledby="aws-library-foundation-matches-title">
    <h2 id="aws-library-foundation-matches-title">Fundamentos encontrados</h2>
    <p>${e(foundationCount(matches.length))}</p>
    ${topicGrid(certification, matches)}
  </section>`;
}

function taskOverview(domainId) {
  const domain = domainById(domainId);
  if (!domain) return "";
  return `<details class="aws-library-more-categories aws-library-foundation-tasks">
    <summary>Tarefas do Domínio ${e(domain.id)}</summary>
    ${list(domain.tasks.map((task) => `${task.id} · ${task.title}`))}
    ${officialLink({ label: `Guia do Domínio ${domain.id}`, url: domain.url })}
  </details>`;
}

function catalog(certification, { query, domain }) {
  const topics = filterFundamentals({ query, domain });
  return `${libraryBreadcrumbs(certification, [["Fundamentos"]])}<header class="aws-library-hero">
    <div class="aws-library-hero-copy">
      <span class="aws-library-exam-code">${e(certification.code)}</span>
      <h1 tabindex="-1">Fundamentos do CLF-C02</h1>
      <p>Estude os conceitos que ajudam a escolher serviços AWS, organizados pelas tarefas dos quatro domínios.</p>
      ${officialLink({ label: "Guia oficial do exame", url: fundamentalsGuide.url })}
    </div>
  </header>
  <div class="aws-library-filters aws-library-foundation-filters" role="search" aria-label="Fundamentos e serviços da Biblioteca AWS">
    <div class="aws-library-field">
      <label for="aws-foundations-search">Buscar na Biblioteca</label>
      <input id="aws-foundations-search" type="search" autocomplete="off" value="${e(query)}"
        placeholder="Nome, sigla ou termo em inglês" aria-controls="aws-foundations-results">
    </div>
    <div class="aws-library-field">
      <label for="aws-foundations-domain">Domínio</label>
      <select id="aws-foundations-domain" aria-controls="aws-foundations-results">
        <option value="">Todos os domínios</option>
        ${fundamentalDomains.map((item) => `<option value="${e(item.id)}"${item.id === domain ? " selected" : ""}>Domínio ${e(item.id)} · ${e(item.title)}</option>`).join("")}
      </select>
    </div>
  </div>
  <div class="aws-library-domain-browse">${domainCards(domain)}</div>
  <div id="aws-foundations-task-overview" data-domain="${e(domain)}">${taskOverview(domain)}</div>
  <section class="aws-library-results-section" aria-labelledby="aws-foundations-results-title">
    <div class="aws-library-results-heading">
      <h2 id="aws-foundations-results-title" tabindex="-1">Fundamentos</h2>
      <p id="aws-foundations-result-status" role="status">${e(foundationsStatus(topics))}</p>
    </div>
    <div id="aws-foundations-results">${topicGrid(certification, topics)}</div>
  </section>
  <div id="aws-foundations-service-matches">${serviceMatches(certification, query)}</div>`;
}

const foundationsStatus = (topics) => topics.length ? foundationCount(topics.length) : "Nenhum fundamento encontrado";

export function updateFundamentalsResults(root, certification, { query, domain }) {
  const results = root.querySelector("#aws-foundations-results");
  if (!results) return;
  const search = root.querySelector("#aws-foundations-search");
  if (search.value !== query) search.value = query;
  const select = root.querySelector("#aws-foundations-domain");
  if (select.value !== domain) select.value = domain;
  for (const button of root.querySelectorAll("[data-aws-foundation-domain]")) {
    button.setAttribute("aria-pressed", String(button.dataset.awsFoundationDomain === domain));
  }
  const topics = filterFundamentals({ query, domain });
  const status = root.querySelector("#aws-foundations-result-status");
  const message = foundationsStatus(topics);
  if (status.textContent !== message) status.textContent = message;
  results.innerHTML = topicGrid(certification, topics);
  const overview = root.querySelector("#aws-foundations-task-overview");
  if ((overview.dataset.domain || "") !== domain) {
    overview.innerHTML = taskOverview(domain);
    overview.dataset.domain = domain;
  }
  root.querySelector("#aws-foundations-service-matches").innerHTML = serviceMatches(certification, query);
}

function breadcrumbs(certification, title) {
  return libraryBreadcrumbs(certification, [["Fundamentos", foundationPath(certification)], [title]]);
}

function responsibilityExhibit() {
  return `<div class="aws-foundation-exhibit aws-foundation-responsibility" aria-label="A responsabilidade de cada parte">
    <div>
      ${awsIconTile("resources", "users", { size: 30 })}
      <h3>Cliente</h3><p>Segurança na nuvem</p>
      <p>Dados, identidades, permissões e configurações sob seu controle.</p>
    </div>
    <div>
      ${awsIconTile("resources", "data-center", { size: 30 })}
      <h3>AWS</h3><p>Segurança da nuvem</p>
      <p>Infraestrutura física, rede e virtualização que sustentam os serviços.</p>
    </div>
  </div>`;
}

function infrastructureExhibit() {
  return `<div class="aws-foundation-exhibit aws-foundation-infrastructure">
    <div><h3>${awsIconTile("groups", "region", { size: 24 })} Região AWS</h3>
      <div class="aws-foundation-zones">
        <p>Zona de Disponibilidade A <span>Data centers</span></p>
        <p>Zona de Disponibilidade B <span>Data centers</span></p>
      </div>
    </div>
    <div><h3>${awsIconTile("services", "cloudfront", { size: 24 })} Rede de borda</h3>
      <p>Pontos de presença próximos a quem acessa o conteúdo.</p>
    </div>
  </div>`;
}

function scalabilityExhibit() {
  const instance = () => awsIconTile("resources", "instance", { size: 24 });
  return `<div class="aws-foundation-exhibit aws-foundation-scaling">
    <div><h3>Escala vertical</h3><div class="aws-foundation-scale-symbols" aria-hidden="true">
      ${instance()}${icon("arrow")}${awsIconTile("resources", "instance", { size: 39 })}
    </div><p>Mais capacidade por instância.</p></div>
    <div><h3>Escala horizontal</h3><div class="aws-foundation-scale-symbols" aria-hidden="true">
      ${instance()}${icon("arrow")}${instance()}${instance()}${instance()}
    </div><p>Mais instâncias para dividir a carga.</p></div>
  </div>`;
}

const iconTableRows = {
  "responsabilidade-compartilhada": [["services", "ec2"], ["services", "rds"], ["services", "lambda"], ["services", "s3"]],
  "modelos-de-nuvem": [["services", "ec2"], ["services", "elastic-beanstalk"], ["resources", "app"]],
  "aws-caf": ["flag", "users", "check", "grid", "library", "clock"],
  "well-architected": ["clock", "library", "network", "grid", "flag", "globe"],
  "classes-do-s3": ["s3-standard", "s3-standard-ia", "s3-one-zone-ia", "s3-intelligent-tiering",
    "s3-glacier-instant-retrieval", "s3-glacier-flexible-retrieval", "s3-glacier-deep-archive", "s3-express-one-zone"].map((id) => ["resources", id]),
  "modelos-de-compra": [["resources", "instance"], ["resources", "spot"], "clock", "clock", "flag", "check",
    ["resources", "data-center"], ["resources", "instance"]],
};

const exhibits = {
  "responsabilidade-compartilhada": responsibilityExhibit,
  "infraestrutura-global": infrastructureExhibit,
  "elasticidade-e-resiliencia": scalabilityExhibit,
};

function visualExample(topic) {
  const visual = topic.visual;
  const graph = foundationGraph(topic.id);
  const exhibit = graph ? diagramFigure(graph, `foundation-${topic.id}`) :
    (Object.hasOwn(exhibits, topic.id) ? exhibits[topic.id]() : "");
  if (visual.type === "table") {
    const rowIcons = (iconTableRows[topic.id] ?? []).map((reference) => Array.isArray(reference)
      ? awsIconTile(...reference, { size: 22 }) : awsIconTile("concept", reference, { size: 22, fallback: reference }));
    return exhibit + comparisonTable({ ...visual, rowIcons });
  }
  return exhibit + `<figure class="aws-library-foundation-flow">
    <figcaption>${e(visual.caption)}</figcaption>
    <div class="aws-library-architecture-flow">${architectureFlow(visual.steps, visual.nodes)}</div>
  </figure>`;
}

function taskLabels(topic) {
  return topic.tasks.map((id) => {
    const domain = domainById(id.split(".")[0]);
    const task = domain.tasks.find((entry) => entry.id === id);
    return officialLink({ label: `${id} · ${task.title}`, url: domain.url });
  });
}

function topicNavigation(certification, topic) {
  const position = fundamentals.indexOf(topic);
  return `<nav class="aws-library-detail-nav" aria-label="Navegar entre fundamentos">
    ${[fundamentals[position - 1], fundamentals[position + 1]].map((item, index) => item ?
      `<a ${routeAttrs(foundationPath(certification, item.id))}><span>${index ? "Próximo" : "Anterior"}</span><strong>${e(item.title)}</strong></a>` : "").join("")}
  </nav>`;
}

export function renderRelatedFundamentals(certification, slug) {
  const topics = fundamentalsForService(slug);
  return topics.length ? section("related-foundations", "Fundamentos relacionados", sectionLinks(topics.map((topic) => ({
    title: topic.title, path: foundationPath(certification, topic.id),
  })))) : "";
}

function detail(certification, topic, comparator, startPathReading) {
  const domain = domainById(topic.domain);
  const ref = `f:${topic.id}`;
  const services = topic.services.map((slug) => certification.services.find((service) => service.slug === slug)).filter(Boolean);
  const related = topic.related.map(getFundamental).filter(Boolean);
  const reviewDate = new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC" }).format(new Date(topic.reviewedAt));
  const index = [
    ["foundation-explanation", "Entenda o conceito"], ["foundation-comparisons", "Como distinguir"],
    ["foundation-services", "Serviços relacionados"], ["foundation-sources", "Referências oficiais"],
  ];
  if (topic.visual) index.splice(1, 0, ["foundation-visual", "Veja o exemplo"]);
  return `${breadcrumbs(certification, topic.title)}
    <article class="aws-library-detail aws-library-foundation-detail" data-accent="${e(domain.accent)}">
      <header class="aws-library-detail-heading">
        <div class="aws-library-service-meta">
          ${domainSymbol(domain.id)}
          <span class="aws-library-exam-code">${e(certification.code)}</span>
          <span class="aws-library-category-caption">Domínio ${e(domain.id)} · ${e(domain.title)}</span>
        </div>
        <h1 tabindex="-1">${e(topic.title)}</h1>
        ${startPathContext(certification, ref, startPathReading)}
        <p class="aws-library-foundation-english" lang="en">${e(topic.english)}</p>
        ${paragraph(topic.summary)}
        <ul class="aws-library-source-links aws-library-foundation-task-links">${taskLabels(topic).map((label) => `<li>${label}</li>`).join("")}</ul>
        <div data-study-content="f:${e(topic.id)}"${topic.studyVersion ? ` data-study-version="${e(topic.studyVersion)}"` : ""}></div>
      </header>
      ${readingIndex(index)}
      ${section("foundation-explanation", "Entenda o conceito", topic.explanation.map(paragraph).join(""))}
      ${section("foundation-how", "Como funciona", `<ol>${topic.how.map((step) => `<li>${e(step)}</li>`).join("")}</ol>`)}
      ${topic.analogy ? section("foundation-analogy", "Analogia", paragraph(topic.analogy)) : ""}
      ${section("foundation-example", "Exemplo concreto", paragraph(topic.example))}
      ${topic.visual ? section("foundation-visual", "Veja o exemplo", visualExample(topic)) : ""}
      ${section("foundation-comparisons", "Como distinguir", list(topic.comparisons))}
      ${section("foundation-keywords", "Palavras-chave para ler a questão", paragraph(topic.keywords.join(" · ")))}
      ${section("foundation-pitfalls", "Erros comuns", list(topic.pitfalls))}
      ${section("foundation-services", "Serviços relacionados", sectionLinks(services.map((service) => ({
        title: service.name, path: `${certification.id}/${service.slug}`,
      }))))}
      ${section("foundation-related", "Outros fundamentos", sectionLinks(related.map((item) => ({
        title: item.title, path: foundationPath(certification, item.id),
      }))))}
      ${relatedComparisonSlot(comparator, "fundamental", topic.id)}
      ${section("foundation-sources", "Referências oficiais", `<ul class="aws-library-source-links">${topic.references.map(officialLink).map((link) => `<li>${link}</li>`).join("")}</ul>
        <p class="aws-library-foundation-reviewed">Revisado em <time datetime="${e(topic.reviewedAt)}">${e(reviewDate)}</time></p>`)}
      ${startPathReading ? startPathNavigation(certification, ref, getFundamental) : topicNavigation(certification, topic)}
    </article>`;
}

export function fundamentalsPage(certification, foundation, filters, comparator, startPathReading) {
  if (!foundation) return catalog(certification, filters);
  const topic = getFundamental(foundation);
  if (topic) return detail(certification, topic, comparator, startPathReading);
  return `${breadcrumbs(certification, "Fundamento indisponível")}
    <div class="aws-library-empty">
      <h1 tabindex="-1">Fundamento indisponível</h1>
      <a class="button secondary" ${routeAttrs(foundationPath(certification))}>Voltar a Fundamentos</a>
    </div>`;
}
