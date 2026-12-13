import { awsLibraryCatalogPath, awsLibraryHome, awsLibraryHref } from "../aws-library-navigation.js";
import { awsLibraryCertifications, awsLibraryService, awsServiceTitle } from "../data/aws-library/index.js";
import { libraryLevels } from "../data/aws-library/certifications.js";
import { librarySectionCounts } from "../data/aws-library/summary.js";
import { studyStartOverview, studyStartPath, studyStartRoute } from "../data/aws-library/clf-c02/start-path.js";
import { awsIconTile } from "../aws-library-icons.js";
import { architectureFlow, componentList } from "../aws-visual-flows.js";
import { exampleFlowVisuals } from "../data/aws-library/visual/example-flows.js";
import { labeledLayerList, layeredBlock } from "../aws-reading-layers.js";
import { hasInteractiveAnimations, renderInteractiveSection } from "../aws-animations-catalog.js";
import { challengeCatalogPath, challengeForReference, challengePath } from "../aws-challenges-navigation.js";
import { challengeCertification } from "../data/aws-challenges/catalog.js";
import { e, icon, plural } from "../ui.js";

const detailPath = (certification, service) => `${certification.id}/${service.slug}`;
export const routeAttrs = (path) => `href="${e(awsLibraryHref(path))}" data-aws-library-path="${e(path)}"`;
// #103: título composto com o mesmo destaque em todo o texto. A expansão é inglês e leva `lang="en"`; os parênteses
// ficam fora para a leitura em português não mudar de idioma no meio da pontuação.
export function serviceTitle(service) {
  const { short, expansion } = awsServiceTitle(service);
  return expansion ? `${e(short)} (<span lang="en">${e(expansion)}</span>)` : e(short);
}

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

function certificationHeading(certification) {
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
    </div>
  </header>`;
}

function discoveryHeading(certification, category) {
  const { fundamentals, comparisons } = librarySectionCounts[certification.id];
  return `<header class="aws-discovery-heading">
    <p class="aws-library-cert-meta"><span class="aws-library-exam-code">${e(certification.code)}</span></p>
    <h1 tabindex="-1">${e(category?.name || certification.title)}</h1>
    <p>${category ? e(category.description) : `${certification.services.length} fichas · ${fundamentals} fundamentos · ${comparisons} comparações`}</p>
  </header>`;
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

// Depois da Analogia, a ficha de serviço agrupa o que é opcional em "Aprofundar" (blocos nativos recolhidos, todos no
// mesmo nível) e a prática em "Praticar" (chamadas compactas com as contagens reais). A conclusão da leitura e a
// navegação ficam fora de qualquer bloco recolhido. As âncoras antigas (pitfalls, related, related-foundations,
// related-comparisons, sources) continuam existindo e apontam para o controle ou o título de cada bloco.
export const serviceDisclosure = (id, title, meta, body) => `<details class="aws-service-disclosure" data-disclosure="${e(id)}">
  <summary id="aws-library-${e(id)}"><span class="aws-service-disclosure-title">${e(title)}</span>${meta ? `<span class="aws-service-disclosure-meta">${meta}</span>` : ""}</summary>
  <div class="aws-service-disclosure-body">${body}</div>
</details>`;

function detailPage(certification, service, study, comparator, visuals, startPathReading, practice = "", visualsPending = false) {
  const category = certification.categories.find(({ id }) => id === service.category);
  const ref = `s:${service.slug}`;
  const related = (service.relatedServices || []).map(awsLibraryService).filter(Boolean);
  const tags = new Set(service.tags || []);
  if (service.examRelevance === "essencial") tags.add("Essencial");
  const items = [
    ["what-is", "O que é", "Aprender"], ["use-cases", "Casos de uso"], ["example", "Exemplo"], ["architecture", "Arquitetura e fluxo"],
    ...(hasInteractiveAnimations(ref) ? [["interactive", "Explore como funciona"]] : []),
    ["analogy", "Analogia"],
    ["pitfalls", "Pontos de atenção", "Aprofundar"], ["related", "Serviços e fundamentos"], ["sources", "Referências oficiais"],
    ["practice", "Flashcards e simulados", "Praticar"],
  ];
  const categoryPath = awsLibraryCatalogPath(certification.id, "categories", category.id);
  const sources = service.officialLinks.map(officialLink).filter(Boolean);
  const pitfalls = serviceDisclosure("pitfalls", "Pegadinhas e pontos de atenção",
    `<strong>Importante para a prova</strong> · ${e(plural(service.commonPitfalls.length, "ponto", "pontos"))}`,
    labeledLayerList(ref, "pitfalls", service.commonPitfalls));
  const relatedContent = serviceDisclosure("related", "Serviços e fundamentos relacionados", "", `
    ${related.length ? `<section aria-labelledby="aws-library-related-services"><h3 id="aws-library-related-services">Serviços relacionados</h3>
      <ul class="aws-library-related-links">${related.map((item) =>
        `<li><a class="text-link" ${routeAttrs(detailPath(certification, item))}>${awsIconTile("services", item.slug, { size: 22 })} ${e(item.name)}</a></li>`).join("")}</ul></section>` : ""}
    <div data-aws-fundamentals-ref="${e(service.slug)}">${study?.renderRelatedFundamentals(certification, service.slug) || ""}</div>`);
  const references = serviceDisclosure("sources", "Referências oficiais", e(plural(sources.length, "link oficial", "links oficiais")),
    `<ul class="aws-library-source-links">${sources.map((link) => `<li>${link}</li>`).join("")}</ul>`);
  return `${libraryBreadcrumbs(certification, [
    ["Categorias AWS", awsLibraryCatalogPath(certification.id)], [category.name, categoryPath], [service.name],
  ])}
    <article class="aws-library-detail aws-library-service-detail"${accent(category)}>
      <header class="aws-library-detail-heading">
        ${awsIconTile("services", service.slug, { size: 64, eager: true })}
        <div class="aws-library-service-heading-copy">
          <div class="aws-library-service-meta">
            <span class="aws-library-exam-code">${e(certification.code)}</span>
            <span class="aws-library-category-caption">${e(category.name)}</span>
            ${tags.size ? `<ul class="aws-library-tags">${[...tags].map((tag) => `<li class="aws-library-essential-tag">${e(tag)}</li>`).join("")}</ul>` : ""}
          </div>
          <h1 tabindex="-1">${serviceTitle(service)}</h1>
          ${startPathContext(certification, ref, startPathReading)}
          ${paragraph(service.summary)}
        </div>
      </header>
      ${visualsPending ? '<p class="aws-library-service-loading" role="status" data-aws-diagram-pending>Carregando ficha…</p>' : ""}
      <div class="aws-library-editorial"${visualsPending ? " hidden" : ""}>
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
          ${section("further", "Aprofundar", `<div class="aws-service-disclosures">${pitfalls}${relatedContent}
            ${relatedComparisonSlot(comparator, "service", service.slug)}${references}</div>`)}
          <section class="aws-library-detail-section aws-service-practice" aria-labelledby="aws-library-practice">
            <h2 id="aws-library-practice">Praticar</h2>
            <div class="aws-service-practice-items">${practice}</div>
            <p class="aws-practice-empty">Flashcards, simulados e desafios deste serviço aparecem aqui quando estiverem disponíveis.</p>
          </section>
          <div class="aws-service-continue">
            ${readingProgress(ref, service.studyVersion)}
            ${startPathReading ? startPathNavigation(certification, ref, study?.getFundamental) : serviceNavigation(certification, service)}
            ${libraryRouteLink(categoryPath, "Voltar à categoria")}
          </div>
        </div>
      </div>
    </article>`;
}

const studyAreas = {
  services: ["/categorias", "Serviços"],
  fundamentals: ["/fundamentos", "Fundamentos"],
  comparison: ["/comparador", "Comparador"],
  flashcards: ["/flashcards", "Flashcards"],
};

function studyNavigation(certification, area) {
  if (!certification.areas.length) return "";
  const links = certification.areas.map((id) => {
    const [suffix, label] = studyAreas[id];
    return `<a ${routeAttrs(certification.id + suffix)}${area === id ? ' aria-current="page"' : ""}>${label}</a>`;
  }).join("");
  const challenges = certification.id === challengeCertification
    ? `<a ${routeAttrs(challengeCatalogPath)}${area === "challenges" ? ' aria-current="page"' : ""}>Desafios</a>` : "";
  return `<nav class="aws-library-study-nav" aria-label="Áreas do ${e(certification.shortTitle)}">
    <div class="aws-library-study-links">${links}${challenges}</div>
    ${challenges ? `<div class="aws-library-study-compact">
      <details><summary>Áreas</summary><div class="aws-library-study-compact-links">${links}</div></details>
      ${challenges}
    </div>` : ""}
  </nav>`;
}

export function awsLibraryPage({
  home, certification, service, foundation, unknown = false, catalogView, catalogCategory,
  foundationQuery = "", domain = "", study, studyError = false,
  comparison, participants, comparisonQuery = "", comparisonCategory = "", comparator, comparisonError = false, learning, visuals, visualsPending = false,
  flashcards, flashcardPage, flashcardError, flashcardLinks,
  discovery, catalogOptions, startPathReading,
  challenge, challengeFilter, challengeModule, challengeError, challengeAccount, challengeHintsVisible = true, showChallengeLinks,
}) {
  if (home) return libraryHomePage();
  if (challenge !== undefined) return `<div class="aws-library-page aws-challenges-page">${studyNavigation(certification, "challenges")}${challengeModule ?
    challengeModule.challengesPage(certification, challenge, challengeAccount, challengeFilter, challengeHintsVisible) :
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
  } else if (!service) {
    // A ficha de serviço é montada no fim, porque recebe os espaços reservados de prática.
    const categories = ["Categorias AWS", awsLibraryCatalogPath(certification.id)];
    const trail = catalogCategory ? [categories, [catalogCategory.name]] :
      catalogView === "alphabet" ? [["Serviços de A a Z"]] : catalogView === "tasks" ? [["Tarefas do guia"]] : [categories];
    content = libraryBreadcrumbs(certification, trail) + discoveryHeading(certification, catalogCategory) + (discovery?.module ?
      discovery.module.discoveryCatalog(certification, catalogOptions) :
      discovery?.error ? '<div class="aws-library-empty"><p role="alert">O catálogo não carregou.</p><button type="button" class="button secondary" data-aws-discovery-retry>Tentar novamente</button></div>' :
        '<p role="status">Carregando catálogo…</p>') +
      `<footer class="aws-discovery-reference">${officialLink({ label: "Guia oficial do exame", url: certification.guideUrl })}</footer>`;
  }
  const ref = service ? `s:${service.slug}` : foundation ? `f:${foundation}` : comparison ? `c:${comparison}` : "";
  // Na ficha de serviço, os mesmos espaços reservados entram em "Praticar" com a variante compacta; nas demais
  // páginas (Fundamentos e Comparador) continuam como painéis no fim, sem mudança.
  const layout = service ? "service" : "";
  const layoutAttr = layout ? ` data-practice-layout="${layout}"` : "";
  const practice = ref ? `<div data-learning-ref="${e(ref)}"${layoutAttr}>${learning?.renderRelatedPractice(ref, layout) || ""}</div>` : "";
  const recall = ref ? `<div data-flashcard-ref="${e(ref)}" data-flashcard-certification="${e(certification.id)}"${layoutAttr}>${flashcardLinks?.renderFlashcardLink(ref, certification.id, layout) || ""}</div>` : "";
  const area = flashcards !== undefined ? "flashcards" : comparison !== undefined ? "comparison" : foundation !== undefined ? "fundamentals" : "services";
  const relatedChallenge = showChallengeLinks !== undefined && challengeForReference(ref);
  const heading = service ? "h3" : "h2";
  const contextualChallenge = relatedChallenge ? `<section class="aws-challenge-context${service ? " aws-practice-item" : ""}" aria-labelledby="aws-challenge-context"
    data-aws-challenge-suggestion${showChallengeLinks ? "" : " hidden"}>
    <${heading} id="aws-challenge-context">Aplique este conteúdo</${heading}>${service ? "<p>Desafio conceitual de arquitetura</p>" : ""}
    ${libraryRouteLink(challengePath(relatedChallenge.id), relatedChallenge.title, service ? "text-link" : "button secondary")}</section>` : "";
  // #103: enquanto o diagrama não chega, o corpo da ficha é montado oculto e só o cabeçalho aparece. O diagrama tem
  // altura variável (mais de 2000 px a 390 px); se entrasse depois, empurraria para baixo a demonstração, a prática e
  // os demais controles já visíveis, e um toque mirado neles cairia em outro elemento.
  if (service) content = detailPage(certification, service, study, comparator, visuals, startPathReading, recall + practice + contextualChallenge, visualsPending);
  return `<div class="aws-library-page">${studyNavigation(certification, area)}${content}${service ? "" : contextualChallenge + recall + practice}</div>`;
}
