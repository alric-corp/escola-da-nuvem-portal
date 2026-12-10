import { comparisonPath, comparisonReference, comparisons } from "../aws-comparisons/index.js";
import { challengeForTask, challengePath } from "../aws-challenges-navigation.js";
import { awsIconTile } from "../aws-library-icons.js";
import { awsLibraryCatalogPath } from "../aws-library-navigation.js";
import { awsLibrarySearchTerms, awsServiceNames } from "../data/aws-library/index.js";
import { fundamentalDomains, fundamentals } from "../data/aws-library/clf-c02/fundamentals/index.js";
import { studyStartOverview, studyStartPath, studyStartRoute } from "../data/aws-library/clf-c02/start-path.js";
import { e, icon, plural } from "../ui.js";
import { libraryRouteLink, routeAttrs, studyStartProgressMessage } from "./aws-library.js";

export const libraryPageSize = 24;
const collator = new Intl.Collator("pt-BR", { sensitivity: "base", numeric: true });
const filters = [["unstudied", "Não estudados"], ["favorites", "Favoritos"], ["essentials", "Essenciais"]];
const activeFilters = (options) => filters.filter(([id]) => options[id]).length;
const filterCount = (count) => count ? plural(count, "ativo", "ativos") : "";
const showStarter = (options) => options.showStart && (options.startPathOverview || (!options.query.trim() && !activeFilters(options)));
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
  const names = new Map(certification.categories.map(({ id, name }) => [id, name]));
  const services = certification.services.map((item) => ({
    kind: "service", key: `s:${item.slug}`, icon: item.slug, title: item.name, fullName: item.fullName, summary: item.summary,
    path: `${certification.id}/${item.slug}`, tasks: tasksOf(item.coverage),
    category: item.category, essential: item.examRelevance === "essencial",
    search: [...awsServiceNames(item), item.slug, item.summary, names.get(item.category), ...item.aliases, ...(item.keywords || [])].join(" "),
  }));
  return [...services, ...topics, ...comparisonEntries];
}

function matches(entry, options, terms, category) {
  const progress = options.progress?.contents[entry.key];
  if (options.favorites && !progress?.favorite) return false;
  if (options.unstudied && studied(progress)) return false;
  if (options.essentials && !entry.essential) return false;
  if (category && entry.category !== category.id) return false;
  if (!terms.length) return true;
  const search = normalizedWords(entry.search).join(" ");
  return terms.every((term) => search.includes(term));
}

function countMarkup(ref, learning) {
  const count = learning?.relatedQuestionCount(ref);
  return `<span class="aws-discovery-question-count" data-aws-question-count="${e(ref)}">${count === undefined ? "" :
    e(plural(count, "questão relacionada", "questões relacionadas"))}</span>`;
}

// O link leva só o título, como antes: o leitor de tela anuncia um nome curto e lê o resumo e as marcações
// (Favorito, Estudado, questões) como texto. A linha inteira continua clicável pelo link estendido no CSS.
// O nome por extenso de um serviço com sigla segue o título na mesma linha, como texto fora do link.
// Fundamentos e comparações usam a mesma hierarquia, sem a coluna do ícone.
function contentRow(entry, options) {
  const progress = options.progress?.contents[entry.key];
  const link = `<a class="aws-discovery-row-link" data-aws-discovery-ref="${e(entry.key)}" ${routeAttrs(entry.path)}>${e(entry.title)}</a>`;
  return `<li><div class="aws-discovery-row${entry.icon ? "" : " aws-discovery-text-row"}">
    ${entry.icon ? awsIconTile("services", entry.icon, { size: options.query.trim() ? 44 : 48 }) : ""}
    <div class="aws-discovery-row-copy">
      ${entry.fullName ? `<span class="aws-discovery-row-title">${link}<span class="aws-discovery-row-full-name" lang="en">${e(entry.fullName)}</span></span>` : link}
      <p>${e(entry.summary)}</p>
      <div class="aws-discovery-row-meta">
        ${countMarkup(entry.key, options.learning)}
        ${progress?.favorite ? '<span>Favorito</span>' : ""}
        ${studied(progress) ? '<span>Estudado</span>' : ""}
      </div>
    </div>
    <span class="aws-discovery-direction">${icon("arrow", 18)}</span>
  </div></li>`;
}

function entryList(entries, options, extra = "") {
  return `<ul class="aws-discovery-list${extra}"${extra ? ' id="aws-discovery-page-list"' : ""}>${entries.map((entry) => contentRow(entry, options)).join("")}</ul>`;
}

function starter(entries, options, open) {
  const { progress, personalized } = options;
  const path = studyStartPath.map((key) => entries.find((entry) => entry.key === key)).filter(Boolean);
  const completed = path.filter((entry) => studied(progress?.contents[entry.key])).length;
  const next = path.find((entry) => !studied(progress?.contents[entry.key]));
  return `<section class="aws-discovery-start" aria-labelledby="aws-discovery-start-title">
    <div class="aws-discovery-start-summary">
      <h2 id="aws-discovery-start-title">Comece por aqui</h2>
      ${!personalized ? `<p>${path.length} leituras guiadas</p>` : progress?.readingLoaded ?
        `<p>${completed} de ${path.length} leituras concluídas</p>${next ? "" : "<p>Percurso inicial concluído.</p>"}` :
        `<p role="status">${e(studyStartProgressMessage(progress?.readingStatus))}</p>`}
    </div>
    ${personalized && progress?.readingLoaded && next
      ? `<a class="text-link aws-discovery-next" ${routeAttrs(studyStartRoute(next.key))}>${e(next.title)} ${e(completed ? "· Continuar" : "· Começar")}</a>`
      : ""}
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

function categoriesGrid(certification) {
  const security = certification.categories.find(({ id }) => id === "security");
  const displayOrder = certification.categories.filter(({ id }) => id !== "security");
  if (security) displayOrder.push(security);
  // Sem aria-label: o nome do link continua com a categoria, a contagem e a descrição, como antes do refinamento.
  return `<ul class="aws-discovery-categories">${displayOrder.map(({ id, name, count, description }) => `<li data-aws-category="${e(id)}">
    <a class="aws-library-category-card" ${routeAttrs(awsLibraryCatalogPath(certification.id, "categories", id))}>
      ${awsIconTile("categories", id, { size: id === "security" ? 56 : 48 })}
      <span class="aws-discovery-category-copy">
        <strong class="aws-library-category-name">${e(name)}</strong>
        <small class="aws-library-category-count">${e(plural(count, "serviço", "serviços"))}</small>
        ${description ? `<span class="aws-discovery-category-description">${e(description)}</span>` : ""}
      </span>
      <span class="aws-discovery-direction">${icon("arrow", 18)}</span>
    </a>
  </li>`).join("")}</ul>`;
}

function pagedServices(entries, options, { paginated, heading }) {
  const services = entries.filter(({ kind }) => kind === "service").sort((a, b) => collator.compare(a.title, b.title));
  const visible = paginated ? services.slice(0, options.limit ?? libraryPageSize) : services;
  if (!visible.length) return "";
  const list = `${entryList(visible, options, " aws-discovery-page-list")}
    ${services.length > visible.length ? `<button type="button" class="button secondary" data-aws-library-more aria-controls="aws-discovery-page-list">
      Mostrar mais serviços <small>(${visible.length} de ${services.length})</small></button>` : ""}`;
  return heading ? `<section aria-labelledby="aws-discovery-service-heading">
    <h3 id="aws-discovery-service-heading">Serviços AWS</h3>${list}</section>` : list;
}

function results(certification, entries, options, expanded = new Set()) {
  const searching = Boolean(options.query.trim());
  const category = searching ? undefined : options.category;
  const filtered = searching || activeFilters(options);
  const title = searching ? "Resultados na Biblioteca" : category ? "Serviços da categoria" : options.view === "tasks" ? "Tarefas do guia" :
    options.view === "alphabet" ? "Serviços de A a Z" : filtered ? "Conteúdos filtrados" : "Categorias AWS";
  if (options.favorites && !options.progress?.favoritesKnown || options.unstudied && !options.progress?.readingKnown)
    return { title, message: "Progresso em carregamento", html: "<p>As marcações desta conta vão aparecer quando o progresso estiver disponível.</p>" };
  if (options.view === "categories" && !category && !filtered)
    return { title, message: plural(certification.categories.length, "categoria", "categorias"), html: categoriesGrid(certification) };
  const words = normalizedWords(options.query);
  const terms = words.length ? words : awsLibrarySearchTerms(options.query);
  const includeRelated = searching || (!category && options.view !== "alphabet" && (options.favorites || options.unstudied));
  const byTask = options.view === "tasks" && !filtered;
  const found = searching && !terms.length ? [] : entries.filter((entry) =>
    (includeRelated || byTask || entry.kind === "service") && matches(entry, options, terms, category));
  const message = includeRelated ? plural(found.length, "conteúdo", "conteúdos") : plural(found.length, "serviço", "serviços");
  if (!found.length) return { title, message, html: `<div class="aws-library-empty"><p>Tente outro termo ou limpe os filtros.</p>
    <button type="button" class="button secondary" data-aws-library-reset>Limpar filtros</button></div>` };

  if (byTask) {
    const contents = found.filter((entry) => entry.tasks.length);
    return { title, message: plural(contents.length, "conteúdo", "conteúdos"), html: taskBrowser(contents, options, expanded) };
  }

  const moreMatches = [["foundation", "Fundamentos"], ["comparison", "Comparações"]].map(([kind, title]) => {
    const members = found.filter((entry) => entry.kind === kind);
    return members.length ? `<section aria-label="${title}"><h3>${title}</h3>${entryList(members, options)}</section>` : "";
  }).join("");
  return { title, message, html: pagedServices(found, options, { paginated: !category, heading: includeRelated }) + (includeRelated ? moreMatches : "") };
}

function controls(certification, options) {
  const count = activeFilters(options);
  const alternatives = [["categories", "Voltar às categorias"], ["tasks", "Por tarefa do guia"], ["alphabet", "Ver todos os serviços (A–Z)"]];
  return `<div class="aws-discovery-controls">
    <div class="aws-library-field" role="search" aria-label="Catálogo CLF-C02">
      <label for="aws-library-search">Buscar na Biblioteca</label>
      <input type="search" id="aws-library-search" value="${e(options.query)}" placeholder="Nome, sigla ou assunto" autocomplete="off" aria-controls="aws-library-results">
    </div>
    <nav class="aws-discovery-switch" aria-label="Explorar Biblioteca">
      ${alternatives.filter(([id]) => id !== options.view || options.category).map(([id, label]) =>
        libraryRouteLink(awsLibraryCatalogPath(certification.id, id), label)).join("")}
      ${options.showStart && !options.startPathOverview ?
        `<a class="text-link aws-discovery-start-shortcut" ${routeAttrs(studyStartOverview)}${showStarter(options) ? " hidden" : ""}>Comece por aqui</a>` : ""}
    </nav>
    <details class="aws-discovery-filter-panel"${count ? " open" : ""}>
      <summary>Filtros de conteúdo <small id="aws-discovery-active-filters">${e(filterCount(count))}</small></summary>
      <div class="aws-discovery-filters" role="group" aria-label="Filtros de conteúdo">
        ${filters.filter(([id]) => options.personalized || id === "essentials").map(([id, label]) =>
          `<label for="aws-library-${id}"><input id="aws-library-${id}" type="checkbox" data-aws-discovery-filter="${id}"${options[id] ? " checked" : ""}> ${label}</label>`).join("")}
      </div>
    </details>
  </div>`;
}

export function discoveryCatalog(certification, options) {
  const entries = catalog(certification), section = results(certification, entries, options);
  const path = options.showStart ? `<div id="aws-discovery-start"${showStarter(options) ? "" : " hidden"}>${starter(entries, options, options.startPathOverview)}</div>` : "";
  return `<div id="aws-library-discovery" class="aws-library-discovery">
    ${controls(certification, options)}
    ${path}
    <section class="aws-discovery-browser" aria-labelledby="aws-library-results-title">
      <div class="aws-discovery-results-heading"><h2 id="aws-library-results-title" tabindex="-1">${e(section.title)}</h2>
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
  const heading = layout.querySelector("#aws-library-results-title");
  const input = layout.querySelector("#aws-library-search");
  if (input.value !== options.query) input.value = options.query;
  if (heading.textContent !== section.title) heading.textContent = section.title;
  if (status.textContent !== section.message) status.textContent = section.message;
  const starterSection = layout.querySelector("#aws-discovery-start");
  if (starterSection) {
    starterSection.hidden = !showStarter(options);
    const starterShortcut = layout.querySelector(".aws-discovery-start-shortcut");
    if (starterShortcut) starterShortcut.hidden = !starterSection.hidden;
  }
  for (const box of layout.querySelectorAll("[data-aws-discovery-filter]"))
    box.checked = options[box.dataset.awsDiscoveryFilter];
  layout.querySelector("#aws-discovery-active-filters").textContent = filterCount(activeFilters(options));
  const focused = list.contains(document.activeElement) ? document.activeElement : null;
  const ref = focused?.dataset.awsDiscoveryRef;
  const path = focused?.dataset.awsLibraryPath;
  const disclosure = focused?.closest("details")?.id;
  list.innerHTML = section.html;
  if (!focused) return;
  const scope = disclosure ? document.getElementById(disclosure) : list;
  const replacement = ref ? [...(scope?.querySelectorAll("[data-aws-discovery-ref]") ?? [])]
    .find((item) => item.dataset.awsDiscoveryRef === ref) :
    path ? [...(scope?.querySelectorAll("[data-aws-library-path]") ?? [])].find((item) => item.dataset.awsLibraryPath === path) ?? scope?.querySelector("summary") :
      disclosure ? scope?.querySelector("summary") : list.querySelector("[data-aws-library-more]");
  (replacement ?? heading).focus({ preventScroll: true });
}

export function updateDiscoveryProgress(root, certification, options) {
  const path = root?.querySelector("#aws-discovery-start");
  if (path) {
    const focused = path.contains(document.activeElement) ? document.activeElement : null;
    const currentPath = focused?.dataset.awsLibraryPath;
    const selector = focused?.closest("details") ? "details [data-aws-library-path]" : ".aws-discovery-next";
    path.innerHTML = starter(catalog(certification), options, path.querySelector("details")?.open);
    if (focused) {
      const replacement = currentPath && [...path.querySelectorAll(selector)]
        .find((link) => link.dataset.awsLibraryPath === currentPath);
      (replacement || path.querySelector("summary")).focus({ preventScroll: true });
    }
  }
  updateDiscoveryCatalog(root, certification, options);
}

export function updateDiscoveryCounts(root, learning) {
  for (const count of root?.querySelectorAll("[data-aws-question-count]") ?? [])
    count.textContent = plural(learning.relatedQuestionCount(count.dataset.awsQuestionCount), "questão relacionada", "questões relacionadas");
}
