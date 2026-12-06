import { comparisonPath, comparisonReference, comparisons } from "../aws-comparisons/index.js";
import { challengeForTask, challengePath } from "../aws-challenges-navigation.js";
import { awsIconTile } from "../aws-library-icons.js";
import { awsLibrarySearchTerms } from "../data/aws-library/index.js";
import { fundamentalDomains, fundamentals } from "../data/aws-library/clf-c02/fundamentals/index.js";
import { studyStartPath, studyStartRoute } from "../data/aws-library/clf-c02/start-path.js";
import { e, plural } from "../ui.js";
import { libraryRouteLink, routeAttrs, studyStartProgressMessage } from "./aws-library.js";

export const libraryPageSize = 24;
const collator = new Intl.Collator("pt-BR", { sensitivity: "base", numeric: true });
const views = { tasks: "Por tarefa do guia", categories: "Por categoria", alphabet: "A–Z" };
const filters = [["unstudied", "Não estudados"], ["favorites", "Favoritos"], ["essentials", "Essenciais"]];
const activeFilters = (options) => filters.filter(([id]) => options[id]).length;
const filterCount = (count) => count ? plural(count, "ativo", "ativos") : "";
const stopWords = new Set(["a", "as", "o", "os", "de", "da", "das", "do", "dos", "e", "em", "para"]);
const normalizedWords = (query) => awsLibrarySearchTerms(query).filter((word) => !stopWords.has(word))
  .map((word) => word.endsWith("gens") ? word.slice(0, -2) + "m" :
    word.length > 4 && word.endsWith("s") ? word.slice(0, -1) : word);
const studied = (item) => Boolean(item?.studied || item?.studiedAt);
const tasksOf = (coverage) => coverage.flatMap(({ tasks }) => tasks);

const topics = fundamentals.map((item) => ({
  kind: "foundation", key: `f:${item.id}`, title: item.title, summary: item.summary,
  path: `clf-c02/fundamentos/${item.id}`, tasks: item.tasks,
  search: [item.title, item.english, item.summary, ...item.keywords, ...(item.aliases ?? [])].join(" "),
}));
const comparisonsByTask = {
  "3.6": ["armazenamento-aws", "classes-do-s3"],
  "3.8": ["mensageria-e-eventos"],
};
const comparisonEntries = comparisons.map((group) => ({
  kind: "comparison", key: `c:${group.id}`, title: group.title, summary: group.description, path: comparisonPath(group),
  tasks: Object.entries(comparisonsByTask).filter(([, ids]) => ids.includes(group.id)).map(([task]) => task),
  search: [group.title, group.description, ...group.participants.flatMap(({ id, label, keywords, ref }) =>
    [id, label, ...keywords, ...(comparisonReference(ref)?.search ?? [])])].join(" "),
}));

function catalog(certification) {
  const services = certification.services.map((item) => ({
    kind: "service", key: `s:${item.slug}`, icon: item.slug, title: item.name, summary: item.summary,
    path: `${certification.id}/${item.slug}`, tasks: tasksOf(item.coverage),
    category: item.category, essential: item.examRelevance === "essencial",
    search: [item.name, item.slug, item.summary, ...item.aliases].join(" "),
  }));
  return [...services, ...topics, ...comparisonEntries];
}

function matches(entry, options, terms) {
  const progress = options.progress?.contents[entry.key];
  if (options.favorites && !progress?.favorite) return false;
  if (options.unstudied && studied(progress)) return false;
  if (options.essentials && !entry.essential) return false;
  if (options.browse === "categories" && options.category && entry.category !== options.category) return false;
  if (!terms.length) return true;
  const search = normalizedWords(entry.search).join(" ");
  return terms.every((term) => search.includes(term));
}

function countMarkup(ref, learning) {
  const count = learning?.relatedQuestionCount(ref);
  return `<span class="aws-discovery-question-count" data-aws-question-count="${e(ref)}">${count === undefined ? "" :
    e(plural(count, "questão relacionada", "questões relacionadas"))}</span>`;
}

function contentRow(entry, options) {
  const progress = options.progress?.contents[entry.key];
  return `<li>
    ${entry.icon ? awsIconTile("services", entry.icon, { size: 29 }) : ""}
    <div><a class="text-link" data-aws-discovery-ref="${e(entry.key)}" ${routeAttrs(entry.path)}>${e(entry.title)}</a>
      <p>${e(entry.summary)}</p>
      <div class="aws-discovery-row-meta">
        ${countMarkup(entry.key, options.learning)}
        ${progress?.favorite ? '<span>Favorito</span>' : ""}
        ${studied(progress) ? '<span>Estudado</span>' : ""}
      </div>
    </div>
  </li>`;
}

function entryList(entries, options, extra = "") {
  return `<ul class="aws-discovery-list${extra}"${extra ? ' id="aws-discovery-page-list"' : ""}>${entries.map((entry) => contentRow(entry, options)).join("")}</ul>`;
}

function starter(entries, progress, open) {
  const path = studyStartPath.map((key) => entries.find((entry) => entry.key === key)).filter(Boolean);
  const completed = path.filter((entry) => studied(progress?.contents[entry.key])).length;
  const next = path.find((entry) => !studied(progress?.contents[entry.key]));
  return `<section class="aws-discovery-start" aria-labelledby="aws-discovery-start-title">
    <h2 id="aws-discovery-start-title">Comece por aqui</h2>
    ${progress?.readingLoaded ? `<p>${completed} de ${path.length} leituras concluídas</p>
      ${next ? `<a class="text-link aws-discovery-next" ${routeAttrs(studyStartRoute(next.key))}>${e(next.title)} ${e(completed ? "· Continuar" : "· Começar")}</a>` :
        "<p>Percurso inicial concluído.</p>"}` : `<p role="status">${e(studyStartProgressMessage(progress?.readingStatus))}</p>`}
    <details id="aws-discovery-start-path"${open ? " open" : ""}><summary>Ver percurso completo</summary><ol>
      ${path.map((entry) => `<li><a class="text-link" ${routeAttrs(studyStartRoute(entry.key))}>${e(entry.title)}</a>
        ${studied(progress?.contents[entry.key]) ? "<small>Leitura concluída</small>" : ""}</li>`).join("")}
    </ol></details>
  </section>`;
}

function taskBrowser(entries, options, expanded) {
  return `<div class="aws-discovery-tasks">${fundamentalDomains.map((domain) => {
    const references = new Set();
    const details = domain.tasks.flatMap(({ id, title }) => {
      const contents = entries.filter((entry) => entry.tasks.includes(id));
      if (!contents.length) return [];
      for (const { key } of contents) references.add(key);
      const totalRead = contents.filter(({ key }) => studied(options.progress?.contents[key])).length;
      const count = options.progress?.readingKnown ? `${totalRead}/${contents.length} estudados` : plural(contents.length, "conteúdo", "conteúdos");
      const taskId = `aws-task-${id}`;
      const challenge = options.showChallengeLinks !== undefined && challengeForTask(id);
      return [`<details id="${taskId}"${expanded.has(taskId) ? " open" : ""}><summary>
        <span>${e(id)} · ${e(title)}</span><small>${e(count)}</small></summary>
        ${challenge ? `<p class="aws-challenge-task-link" data-aws-challenge-suggestion${options.showChallengeLinks ? "" : " hidden"}>
          ${libraryRouteLink(challengePath(challenge.id), `Desafio de ${challenge.title.toLocaleLowerCase("pt-BR")}`)}</p>` : ""}
        ${entryList(contents, options)}</details>`];
    });
    if (!details.length) return "";
    const id = `aws-domain-${domain.id}`;
    return `<details class="aws-discovery-domain" id="${id}"${expanded.has(id) ? " open" : ""}>
      <summary><span>${e(domain.title)}</span><small>${domain.weight}% do exame · ${e(plural(references.size, "conteúdo", "conteúdos"))}</small></summary>
      ${details.join("")}</details>`;
  }).join("")}</div>`;
}

function categoriesGrid(certification, options) {
  return `<ul class="aws-discovery-categories">${certification.categories.map(({ id, name, count }) => `<li>
    <button type="button" class="button secondary aws-library-category-card" data-aws-library-category="${e(id)}"
      aria-pressed="${options.category === id}" aria-controls="aws-library-results">
      ${awsIconTile("categories", id, { size: 27 })}<span>${e(name)} <small>${e(plural(count, "ficha", "fichas"))}</small></span>
    </button>
  </li>`).join("")}</ul>`;
}

function pagedServices(entries, options) {
  const services = entries.filter(({ kind }) => kind === "service").sort((a, b) => collator.compare(a.title, b.title));
  const visible = services.slice(0, options.limit ?? libraryPageSize);
  return `${visible.length ? `<section aria-labelledby="aws-discovery-service-heading">
      <h3 id="aws-discovery-service-heading">Serviços AWS</h3>${entryList(visible, options, " aws-discovery-page-list")}
      ${services.length > visible.length ? `<button type="button" class="button secondary" data-aws-library-more aria-controls="aws-discovery-page-list">
        Mostrar mais serviços <small>(${visible.length} de ${services.length})</small></button>` : ""}</section>` : ""}`;
}

function results(certification, entries, options, expanded = new Set()) {
  if (options.favorites && !options.progress?.favoritesKnown || options.unstudied && !options.progress?.readingKnown)
    return { message: "Progresso em carregamento", html: "<p>As marcações desta conta vão aparecer quando o progresso estiver disponível.</p>" };
  const terms = normalizedWords(options.query);
  const found = entries.filter((entry) => matches(entry, options, terms));
  const filtered = terms.length || options.unstudied || options.favorites || options.essentials;
  const message = plural(found.length, "conteúdo", "conteúdos");
  if (!found.length) return { message, html: `<div class="aws-library-empty"><p>Tente outro termo ou limpe os filtros.</p>
    <button type="button" class="button secondary" data-aws-library-reset>Limpar filtros</button></div>` };

  if (options.browse === "tasks" && !filtered) {
    const byTask = found.filter((entry) => entry.tasks.length);
    return { message: plural(byTask.length, "conteúdo", "conteúdos"), html: taskBrowser(byTask, options, expanded) };
  }

  if (options.browse === "categories" && !options.category && !filtered)
    return { message: plural(certification.categories.length, "categoria", "categorias"), html: categoriesGrid(certification, options) };

  const moreMatches = [["foundation", "Fundamentos"], ["comparison", "Comparações"]].map(([kind, title]) => {
    const members = found.filter((entry) => entry.kind === kind);
    return members.length ? `<section aria-label="${title}"><h3>${title}</h3>${entryList(members, options)}</section>` : "";
  }).join("");
  const showMoreMatches = terms.length || options.favorites || options.unstudied;
  return { message: showMoreMatches ? message : plural(found.filter(({ kind }) => kind === "service").length, "ficha", "fichas"),
    html: pagedServices(found, options) + (showMoreMatches ? moreMatches : "") };
}

function controls(certification, options) {
  const count = activeFilters(options);
  return `<div class="aws-discovery-controls">
    <div class="aws-library-field" role="search" aria-label="Catálogo CLF-C02">
      <label for="aws-library-search">Buscar na Biblioteca</label>
      <input type="search" id="aws-library-search" value="${e(options.query)}" placeholder="Nome, sigla ou assunto" autocomplete="off" aria-controls="aws-library-results">
    </div>
    <div class="aws-discovery-switch" role="group" aria-label="Explorar Biblioteca">
      ${Object.entries(views).map(([id, label]) => `<button type="button" class="button secondary" data-aws-discovery-view="${id}"
        aria-controls="aws-library-results" aria-pressed="${options.browse === id}">${label}</button>`).join("")}
    </div>
    <details class="aws-discovery-filter-panel"${count ? " open" : ""}>
      <summary>Filtros de conteúdo <small id="aws-discovery-active-filters">${e(filterCount(count))}</small></summary>
      <div class="aws-discovery-filters" role="group" aria-label="Filtros de conteúdo">
        ${filters.map(([id, label]) =>
          `<label for="aws-library-${id}"><input id="aws-library-${id}" type="checkbox" data-aws-discovery-filter="${id}"${options[id] ? " checked" : ""}> ${label}</label>`).join("")}
      </div>
    </details>
    <div class="aws-library-field" id="aws-discovery-category-field"${options.browse !== "categories" ? " hidden" : ""}>
      <label for="aws-library-category">Categoria</label>
      <select id="aws-library-category" aria-controls="aws-library-results"><option value="">Todas as categorias</option>
        ${certification.categories.map(({ id, name }) => `<option value="${e(id)}"${options.category === id ? " selected" : ""}>${e(name)}</option>`).join("")}
      </select></div>
  </div>`;
}

export function discoveryCatalog(certification, options) {
  const entries = catalog(certification), section = results(certification, entries, options);
  return `<div id="aws-library-discovery" class="aws-library-discovery">
    ${controls(certification, options)}
    <div id="aws-discovery-start">${starter(entries, options.progress, options.startPathOverview)}</div>
    <section class="aws-discovery-browser" aria-labelledby="aws-library-results-title">
      <div class="aws-discovery-results-heading"><h2 id="aws-library-results-title" tabindex="-1">Explore a Biblioteca</h2>
        <p id="aws-library-result-status" role="status">${e(section.message)}</p></div>
      <div id="aws-library-results">${section.html}</div>
    </section>
  </div>`;
}

export function updateDiscoveryCatalog(root, certification, options) {
  const layout = root?.querySelector("#aws-library-discovery");
  if (!layout) return;
  const list = layout.querySelector("#aws-library-results");
  const expanded = new Set([...list.querySelectorAll("details[open]")].map(({ id }) => id));
  const entries = catalog(certification), section = results(certification, entries, options, expanded);
  const status = layout.querySelector("#aws-library-result-status");
  const input = layout.querySelector("#aws-library-search");
  if (input.value !== options.query) input.value = options.query;
  if (status.textContent !== section.message) status.textContent = section.message;
  layout.querySelector("#aws-discovery-category-field").hidden = options.browse !== "categories";
  layout.querySelector("#aws-library-category").value = options.category;
  for (const button of layout.querySelectorAll("[data-aws-discovery-view]"))
    button.setAttribute("aria-pressed", String(button.dataset.awsDiscoveryView === options.browse));
  for (const box of layout.querySelectorAll("[data-aws-discovery-filter]"))
    box.checked = options[box.dataset.awsDiscoveryFilter];
  layout.querySelector("#aws-discovery-active-filters").textContent = filterCount(activeFilters(options));
  const focused = list.contains(document.activeElement) ? document.activeElement : null;
  const ref = focused?.dataset.awsDiscoveryRef;
  const path = focused?.dataset.awsLibraryPath;
  const disclosure = focused?.closest("details")?.id;
  const category = focused?.dataset.awsLibraryCategory;
  list.innerHTML = section.html;
  if (!focused) return;
  const scope = disclosure ? document.getElementById(disclosure) : list;
  const replacement = ref ? [...(scope?.querySelectorAll("[data-aws-discovery-ref]") ?? [])]
    .find((item) => item.dataset.awsDiscoveryRef === ref) :
    path ? [...(scope?.querySelectorAll("[data-aws-library-path]") ?? [])].find((item) => item.dataset.awsLibraryPath === path) ?? scope?.querySelector("summary") :
    category ? [...list.querySelectorAll("[data-aws-library-category]")].find((item) => item.dataset.awsLibraryCategory === category) :
      disclosure ? scope?.querySelector("summary") : list.querySelector("[data-aws-library-more]");
  (replacement ?? layout.querySelector("#aws-library-results-title")).focus({ preventScroll: true });
}

export function updateDiscoveryProgress(root, certification, options) {
  const path = root?.querySelector("#aws-discovery-start");
  if (!path) return;
  const focused = path.contains(document.activeElement) ? document.activeElement : null;
  const currentPath = focused?.dataset.awsLibraryPath;
  const selector = focused?.closest("details") ? "details [data-aws-library-path]" : ".aws-discovery-next";
  path.innerHTML = starter(catalog(certification), options.progress, path.querySelector("details")?.open);
  if (focused) {
    const replacement = currentPath && [...path.querySelectorAll(selector)]
      .find((link) => link.dataset.awsLibraryPath === currentPath);
    (replacement || path.querySelector("summary")).focus({ preventScroll: true });
  }
  updateDiscoveryCatalog(root, certification, options);
}

export function updateDiscoveryCounts(root, learning) {
  for (const count of root?.querySelectorAll("[data-aws-question-count]") ?? [])
    count.textContent = plural(learning.relatedQuestionCount(count.dataset.awsQuestionCount), "questão relacionada", "questões relacionadas");
}
