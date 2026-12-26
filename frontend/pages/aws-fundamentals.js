import { vpcArchitecture, networkControls } from "../aws-network-visuals.js";
import { diagramFigure } from "../aws-library-diagrams.js";
import { foundationGraph } from "../data/aws-library/diagrams/comparisons.js";
import { foundationFlowVisuals } from "../data/aws-library/visual/foundation-flows.js";
import { conceptVisual } from "../aws-visual-concepts.js";
import { s3Lifecycle, s3Restore } from "../data/aws-library/visual/concepts.js";
import { pictogram } from "../aws-visual-pictograms.js";
import { architectureLab, checkLabDecision, labTitle } from "../aws-well-architected.js";
import { decisionScenarios } from "../data/aws-library/visual/decisions.js";
import { encryptionExplorer, encryptionExplorerTitle } from "../aws-encryption-explorer.js";
import {
  iamIdentitiesExplorer, iamIdentitiesExplorerTitle, rootProtectionExplorer, rootProtectionExplorerTitle,
} from "../aws-iam-explorer.js";
import { billingExplorer, billingExplorerTitle, organizationExplorer, organizationExplorerTitle } from "../aws-organization-explorer.js";
import { scpCeilingExplorer, scpCeilingTitle } from "../aws-scp-ceiling.js";
import { layeredParagraphs } from "../aws-reading-layers.js";
import { hasInteractiveAnimations, renderInteractiveSection } from "../aws-animations-catalog.js";
import { awsIconTile } from "../aws-library-icons.js";
import { e, plural } from "../ui.js";
import { awsLibrarySearchTerms, filterAwsLibraryServices } from "../data/aws-library/index.js";
import {
  filterFundamentals, fundamentalDomains, fundamentals, fundamentalsForService, fundamentalsGuide, getFundamental,
} from "../data/aws-library/clf-c02/fundamentals/index.js";
import { networkAddressing } from "../aws-network-addressing.js";
import { architectureFlow, comparisonTable, compactReadingIndex, libraryBreadcrumbs, list, officialLink, paragraph, readingIndex, readingProgress, relatedComparisonSlot, routeAttrs, section, startPathContext, startPathNavigation } from "./aws-library.js";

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

// Explorações próprias de um fundamento, logo depois do exemplo visual. Cada entrada tem título e renderizador.
const foundationExplorers = (hintsVisible) => ({
  "well-architected": { title: labTitle, render: () => architectureLab(guard(hintsVisible)) },
  "classes-do-s3": { title: "Lifecycle ou Intelligent-Tiering?", render: s3LifecycleExplorer },
  criptografia: { title: encryptionExplorerTitle, render: encryptionExplorer },
  "identidades-e-permissoes": { title: iamIdentitiesExplorerTitle, render: iamIdentitiesExplorer },
  "credenciais-e-federacao": { title: rootProtectionExplorerTitle, render: rootProtectionExplorer },
  "governanca-e-conformidade": { title: organizationExplorerTitle, render: organizationExplorer },
  "cobranca-e-custos": { title: billingExplorerTitle, render: billingExplorer },
});

function breadcrumbs(certification, title) {
  return libraryBreadcrumbs(certification, [["Fundamentos", foundationPath(certification)], [title]]);
}

const storageIcons = ["s3-standard", "s3-standard-ia", "s3-one-zone-ia", "s3-intelligent-tiering",
  "s3-glacier-instant-retrieval", "s3-glacier-flexible-retrieval", "s3-glacier-deep-archive", "s3-express-one-zone"];

const iconTableRows = {
  "responsabilidade-compartilhada": [["services", "ec2"], ["services", "rds"], ["services", "lambda"], ["services", "s3"]],
  "modelos-de-nuvem": [["services", "ec2"], ["services", "elastic-beanstalk"], ["resources", "app"]],
  // AWS CAF: os pictogramas das perspectivas ficam no diagrama e nos cartões; a tabela não repete outro conjunto.
  "well-architected": ["clock", "library", "network", "grid", "flag", "globe"],
  "classes-do-s3": storageIcons.map((id) => ["resources", id]),
  "modelos-de-compra": [["resources", "instance"], ["resources", "spot"], "clock", "clock", "flag", "check",
    ["resources", "data-center"], ["resources", "instance"]],
};

// #109. Seletor nativo como no fundamento de criptografia. Sem :has(), os exemplos
// ficam em sequência, com o título de cada etapa e a mesma explicação textual.
function s3Switch(id, question, options) {
  return `<div class="s3-switch" data-s3-switch="${id}">
    <fieldset>
      <legend>${e(question)}</legend>
      <div class="s3-options">${options.map(({ label, symbol }, index) =>
        `<label><input type="radio" name="s3-${id}" value="${index}" aria-controls="s3-${id}-${index}"${index === 0 ? " checked" : ""}>
          ${symbol ?? ""}<span>${e(label)}</span></label>`).join("")}</div>
      ${id === "access" ? "" : `<div class="s3-rail" aria-hidden="true">${options.map(() => "<span></span>").join("")}</div>`}
    </fieldset>
    <div class="s3-panels" aria-live="polite">${options.map(({ label, content }, index) =>
      `<div id="s3-${id}-${index}" class="s3-panel"><strong class="s3-fallback">${e(label)}</strong>${content}</div>`).join("")}</div>
  </div>`;
}

function s3Path(topic, classes, note) {
  return `<figure class="s3-branches">
    <figcaption>${e(note)}</figcaption>
    <dl>${classes.map((id) => {
      const [name, clue, zones] = topic.visual.rows[storageIcons.indexOf(id)];
      return `<div>
        <dt>${e(clue)}</dt>
        <dd>${awsIconTile("resources", id, { size: 44 })}
          <strong lang="en">S3 ${e(name)}</strong><span class="s3-zones">${e(zones)}</span></dd>
      </div>`;
    }).join("")}</dl>
  </figure>`;
}

function s3Storage(topic, table) {
  const instant = s3Path(topic, ["s3-standard", "s3-standard-ia", "s3-one-zone-ia", "s3-glacier-instant-retrieval", "s3-express-one-zone"],
    "Leitura direta em milissegundos. Qual é a necessidade?") +
    paragraph("IA vem de Infrequent Access (acesso raro). As classes de uma só AZ correm risco de perda dos dados se toda a zona for destruída.");
  const variable = s3Path(topic, ["s3-intelligent-tiering"], "O S3 observa o uso de cada objeto elegível.") +
    `<div class="aws-library-architecture-flow">${architectureFlow([],
      ["Acesso frequente", "30 dias sem ler o objeto. Acesso raro", "90 dias sem ler o objeto. Arquivo imediato"],
      { nodes: ["resource:resources/s3-intelligent-tiering", "action:pictogram/clock", "result:pictogram/document"] })}</div>
    <p>As três camadas automáticas dão acesso direto, inclusive a última, <span lang="en">Archive Instant Access</span>. Ao ler o arquivo, ele volta à camada frequente. Objetos com menos de 128 KB ficam nessa camada, sem taxa de monitoramento.</p>
    <details class="aws-library-deepen"><summary>Quando é preciso restaurar?</summary>
      <p>Se você ativar o arquivo opcional, o objeto pode ir para <span lang="en">Archive Access</span> a partir de 90 dias sem acesso ou para <span lang="en">Deep Archive Access</span> a partir de 180 dias. Essas camadas exigem restauração.</p>
      <p>Ao concluir o pedido, o S3 devolve o objeto à camada frequente da mesma classe. Aqui não há cópia temporária.</p>
    </details>`;
  const archive = s3Path(topic, ["s3-glacier-flexible-retrieval", "s3-glacier-deep-archive"], "Antes da leitura, peça uma restauração.") +
    s3Switch("restore", "Explore as etapas da recuperação", s3Restore.map(([label, symbol, text]) => ({
      label, symbol: symbol.startsWith("s3-") ? awsIconTile("resources", symbol, { size: 32 }) : pictogram(symbol, 24),
      content: `<p><strong>${e(label)}.</strong> ${e(text)}</p>`,
    }))) +
    `<details class="aws-library-deepen"><summary>Prazos e custos do pedido</summary>
      <p>Em um pedido individual para um vídeo de 20 MB, estes são tempos típicos. A AWS não garante esses prazos.</p>
      ${comparisonTable({
        caption: "Tempo até a leitura da cópia",
        headers: ["Opção", "Flexible Retrieval", "Deep Archive"],
        rows: [["Expedited", "1 a 5 minutos", "Indisponível"], ["Standard", "3 a 5 horas", "Até 12 horas"], ["Bulk", "5 a 12 horas", "Até 48 horas"]],
      })}
      <p>Expedited exige capacidade disponível e tem custo extra. No Flexible Retrieval, a recuperação Bulk é gratuita. O arquivo original e a cópia temporária geram custos de armazenamento.</p>
      <p>Com S3 Batch Operations, pedidos Standard em lote têm outro ritmo. No Flexible Retrieval, podem começar em minutos e terminar em 3 a 5 horas. No Deep Archive, as primeiras conclusões ocorrem por volta de 9 horas, com janela típica de 9 a 12 horas.</p>
    </details>`;
  return `<div class="s3-lab">${s3Switch("access", "Como você precisa acessar o objeto?", [
    { label: "Abrir na hora", content: instant },
    { label: "O uso varia", content: variable },
    { label: "Posso esperar", content: archive },
  ])}
    <details class="aws-library-deepen"><summary>Ver as oito classes juntas</summary>${table}</details>
  </div>`;
}

function s3LifecycleExplorer() {
  const lane = (title, [resource, result, reason]) => `<div class="s3-lane">
    <dt>${e(title)}</dt>
    <dd>${resource ? awsIconTile("resources", resource, { size: 40 }) : pictogram("clock", 30)}
      <strong>${e(result)}</strong><p>${e(reason)}</p></dd>
  </div>`;
  return `<div class="s3-lab">
    <p>Compare dois destinos para um vídeo de 2 MB em um bucket de uso geral sem versões. Um aluno assiste ao vídeo apenas no dia 46. O que muda depois dessa leitura?</p>
    ${s3Switch("lifecycle", "Escolha um momento", s3Lifecycle.map(({ event, rule, usage }) => ({
      label: event,
      content: `<dl class="s3-lanes">
        ${lane("Lifecycle · regra por idade", rule)}
        ${lane("Intelligent-Tiering · uso real", usage)}
      </dl>`,
    })))}
    <p>No primeiro caso, a equipe programa a troca de Standard para Standard-IA aos 30 dias e a expiração aos 120. No segundo, o S3 só ajusta a camada pelo uso.</p>
    <details class="aws-library-deepen"><summary>Quais regras posso usar?</summary>
      <p>Lifecycle pode filtrar os objetos por prefixo. Confira se a origem e o destino admitem a transição. Para mover um objeto de Standard para Standard-IA ou One Zone-IA, você pode configurar a regra com zero dias. Nas duas classes de destino, a cobrança mínima é de 30 dias. Não há transição de Deep Archive para Standard via Lifecycle.</p>
      <p>Por padrão, novas regras não movem objetos menores que 128 KB. É possível definir filtros de tamanho. Cada transição pode gerar custos.</p>
      <p>Em buckets de diretório (Express One Zone), Lifecycle permite expirar objetos e cancelar envios em partes que ficaram incompletos. Não permite trocar a classe.</p>
      <p>O mínimo faturável é uma regra de preço. Excluir um objeto antes do mínimo pode gerar cobrança pelos dias restantes. Para impedir a exclusão, avalie uma política de retenção própria.</p>
    </details>
  </div>`;
}

function visualExample(topic) {
  const visual = topic.visual;
  const graph = foundationGraph(topic.id);
  const exhibit = graph ? diagramFigure(graph, `foundation-${topic.id}`) : conceptVisual(topic.id);
  if (visual.type === "table") {
    const rowIcons = (iconTableRows[topic.id] ?? []).map((reference) => Array.isArray(reference)
      ? awsIconTile(...reference, { size: 22 }) : awsIconTile("concept", reference, { size: 22, fallback: reference }));
    const table = comparisonTable({ ...visual, rowIcons });
    if (topic.id === "seguranca-de-redes") return networkControls(table);
    return topic.id === "classes-do-s3" ? s3Storage(topic, table) : exhibit + table;
  }
  const flow = `<figure class="aws-library-foundation-flow">
    <figcaption>${e(visual.caption)}</figcaption>
    <div class="aws-library-architecture-flow">${architectureFlow(visual.steps, visual.nodes, { nodes: foundationFlowVisuals[topic.id] })}</div>
  </figure>`;
  return exhibit + flow + (topic.id === "vpc-e-rotas" ? vpcArchitecture() : "");
}

// Rótulos das opções: nomes de serviço, de classe e de estratégia ficam em inglês. A prática de mensagens (#237)
// descreve desenhos em português e declara labelLang.
const optionLabel = (practice, id) => `<span lang="${e(practice.labelLang ?? "en")}">${e(practice.labels[id])}</span>`;

// #237 (O8): data-challenge-hints liga a ajuda das práticas guiadas à guarda dos desafios: oculta durante um exame
// ativo ou enquanto o histórico de tentativas carrega, já na renderização (hintsVisible) e depois pela sincronização
// e pela navegação (refreshChallengeLinks). Nas práticas guiadas a guarda cobre as pistas, o caso resolvido, o botão de
// verificação e o retorno já mostrado (#309, opção B da OWNER_DECISION de 21/12/2026).
const guard = (visible) => ` data-challenge-hints${visible ? "" : " hidden"}`;

// Pistas em níveis. Cada pista fica dentro da anterior, então a segunda só aparece depois que o aluno abre a primeira.
const hintLevels = (hints, visible) => hints.reduceRight((inner, hint, index) => `<details class="aws-library-deepen"${index ? "" :
  guard(visible)}><summary>Pista ${index + 1} de ${hints.length}</summary>${paragraph(hint)}${inner}</details>`, "");

// #237 (O8): o caso resolvido abre só por ação do aluno e usa outro cenário. Cada passo mostra como uma condição tira
// uma opção plausível da disputa. O parágrafo em cada passo mantém a medida de 72ch dos textos do fundamento.
const workedExample = ({ summary, situation, steps, reference }, visible) => `<details class="aws-library-deepen"${guard(visible)}>
    <summary>${e(summary)}</summary>${paragraph(situation)}
    <ol>${steps.map(([title, text]) => `<li><p><strong>${e(title)}.</strong> ${e(text)}</p></li>`).join("")}</ol>
    <p>${officialLink(reference)}</p>
  </details>`;

// Cenários de decisão: rádios nativos e um botão por cenário. A resposta não está no HTML inicial; ela é escrita
// na região de status do cenário somente depois que o aluno escolhe uma opção e pede a verificação.
// #96: o leitor de tela não anuncia uma região viva que aparece já com o texto (Orca com Firefox). Por isso cada
// cenário tem, desde o carregamento, uma região de anúncio vazia e fora da tela, que recebe só o veredito. A caixa
// visível mantém o papel status e as justificativas, com aria-live="off", para que cada verificação dê uma só mensagem.
function decisionPractice(topic, hintsVisible) {
  const practice = decisionScenarios[topic.id];
  const total = practice.items.length;
  // Prática guiada (com caso resolvido ou pistas): o botão com a região de anúncio e o retorno ficam em dois blocos sem
  // classe, porque .button e .aws-decision-feedback definem display e o atributo hidden não os ocultaria. Dois blocos
  // mantêm o espaço da grade entre o botão e o retorno. As outras práticas não mudam.
  const guided = Boolean(practice.example || practice.items.some(({ hints }) => hints));
  const guarded = (html) => (guided ? `<div${guard(hintsVisible)}>${html}</div>` : html);
  return `${paragraph(practice.intro)}${practice.example ? workedExample(practice.example, hintsVisible) : ""}<ol class="aws-decisions">${practice.items.map((item, index) => {
    const name = `aws-decision-${topic.id}-${item.id}`;
    const controls = `<fieldset>
        <legend><span class="aws-decision-count">Cenário ${index + 1} de ${total}${item.deepen ? " · Aprofundamento" : ""}</span> ${e(item.situation)}</legend>
        <div class="aws-decision-options">${item.options.map((option) => `<label><input type="radio" name="${e(name)}" value="${e(option)}">
          ${optionLabel(practice, option)}</label>`).join("")}</div>
      </fieldset>
      ${item.hints ? hintLevels(item.hints, hintsVisible) : ""}${guarded(`<button type="button" class="button secondary" data-aws-decision-check="${e(`${topic.id}/${item.id}`)}">Verificar resposta</button>
      <p class="sr-only" data-aws-decision-announce aria-live="polite" aria-atomic="true"></p>`)}
      ${guarded(`<div class="aws-decision-feedback" id="${e(name)}-feedback" role="status" aria-live="off"></div>`)}`;
    if (topic.id === "classes-do-s3") {
      return `<li class="s3-case"><details${index === 0 ? " open" : ""}>
        <summary>${e(item.title)}</summary>
        <div class="aws-decision" data-decision="${e(item.id)}">${controls}</div>
      </details></li>`;
    }
    return `<li class="aws-decision" data-decision="${e(item.id)}">${controls}</li>`;
  }).join("")}</ol>`;
}

// Nestas práticas, trocar a opção depois de verificar retira o retorno anterior (S3 e, pela #237, mensagens).
const clearOnChange = new Set(["classes-do-s3", "integracao-e-eventos", "identidades-e-permissoes"]);

export function checkDecision(button) {
  const [topicId, itemId] = button.dataset.awsDecisionCheck.split("/");
  if (!itemId) return checkLabDecision(button);
  const practice = decisionScenarios[topicId];
  const item = practice?.items.find((entry) => entry.id === itemId);
  const container = button.closest(".aws-decision");
  const feedback = container?.querySelector(".aws-decision-feedback");
  // Com exame ativo, a verificação da prática guiada fica oculta e não responde (#309).
  if (!item || !feedback || button.parentElement?.hidden) return;
  const region = container.querySelector("[data-aws-decision-announce]");
  // Só o veredito vai para a região de anúncio. Repetir o mesmo texto não gera anúncio: um espaço sem quebra no fim,
  // alternado, muda o texto a cada verificação.
  const announce = (text, html = e(text)) => {
    if (region) region.innerHTML = region.textContent === text ? `${html}&nbsp;` : html;
  };
  if (clearOnChange.has(topicId) && !feedback.dataset.result) {
    container.addEventListener("change", () => {
      feedback.replaceChildren();
      delete feedback.dataset.result;
      if (region) region.textContent = "";
    }, { once: true });
  }
  const chosen = container.querySelector("input[type=radio]:checked")?.value;
  const label = (id) => optionLabel(practice, id);
  if (!chosen) {
    const empty = practice.empty ?? "Escolha uma estratégia antes de verificar.";
    feedback.dataset.result = "empty";
    feedback.innerHTML = `<p>${e(empty)}</p>`;
    announce(empty);
    return;
  }
  const correct = chosen === item.answer;
  const verdict = correct ? "Correto." : "Ainda não.";
  feedback.dataset.result = correct ? "correct" : "incorrect";
  // #237: a fonte oficial para estudar entra só com o retorno, porque o título dela revelaria a resposta.
  feedback.innerHTML = `<p><strong>${verdict}</strong> A resposta é ${label(item.answer)}. ${e(item.explanation)}</p>
    <ul>${Object.entries(item.others).map(([id, text]) => `<li><strong>${id === chosen ? "Sua escolha, " : ""}${label(id)}:</strong> ${e(text)}</li>`).join("")}</ul>${
    item.reference ? `<p>${officialLink(item.reference)}</p>` : ""}`;
  announce(`${verdict} A resposta é ${practice.labels[item.answer]}.`, `${verdict} A resposta é ${label(item.answer)}.`);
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

// Usado só pela ficha de serviço, dentro do bloco recolhido "Serviços e fundamentos relacionados": a lista vem inteira,
// sem um segundo bloco recolhível para os excedentes.
export function renderRelatedFundamentals(certification, slug) {
  const topics = fundamentalsForService(slug).map((topic) => ({ title: topic.title, path: foundationPath(certification, topic.id) }));
  if (!topics.length) return "";
  return `<section aria-labelledby="aws-library-related-foundations"><h3 id="aws-library-related-foundations">Fundamentos relacionados</h3>${sectionLinks(topics)}</section>`;
}

function detail(certification, topic, comparator, startPathReading, hintsVisible) {
  const domain = domainById(topic.domain);
  const ref = `f:${topic.id}`;
  const services = topic.services.map((slug) => certification.services.find((service) => service.slug === slug)).filter(Boolean);
  const related = topic.related.map(getFundamental).filter(Boolean);
  const reviewDate = new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC" }).format(new Date(topic.reviewedAt));
  const index = [
    ["foundation-explanation", "Entenda o conceito"], ["foundation-exam", "Para a prova"],
    ["foundation-services", "Serviços relacionados"], ["foundation-sources", "Referências oficiais"],
  ];
  if (topic.visual) index.splice(1, 0, ["foundation-visual", "Veja o exemplo"]);
  const explorer = foundationExplorers(hintsVisible)[topic.id];
  if (explorer) index.splice(topic.visual ? 2 : 1, 0, ["foundation-explore", explorer.title]);
  const practice = Object.hasOwn(decisionScenarios, topic.id);
  const showScp = topic.id === "governanca-e-conformidade";
  let before = (topic.visual ? 2 : 1) + (explorer ? 1 : 0);
  if (showScp) index.splice(before++, 0, ["foundation-scp", scpCeilingTitle]);
  if (practice) index.splice(before, 0, ["foundation-practice", decisionScenarios[topic.id].title]);
  if (hasInteractiveAnimations(ref)) index.splice(before + (practice ? 1 : 0), 0, ["interactive", "Explore como funciona"]);
  // Como distinguir, palavras-chave e erros comuns respondem à mesma pergunta: como reconhecer o conceito na prova.
  // Os três ficam sob um título e mantêm os endereços diretos de antes.
  const exam = `<section class="aws-library-detail-section aws-library-foundation-exam" aria-labelledby="aws-library-foundation-exam">
    <h2 id="aws-library-foundation-exam">Para a prova</h2>
    <div><h3 id="aws-library-foundation-comparisons">Como distinguir</h3>${list(topic.comparisons)}</div>
    <div><h3 id="aws-library-foundation-keywords">Palavras-chave para ler a questão</h3>${paragraph(topic.keywords.join(" · "))}</div>
    <div><h3 id="aws-library-foundation-pitfalls">Erros comuns</h3>${list(topic.pitfalls)}</div>
  </section>`;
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
      </header>
      ${readingIndex(index)}${compactReadingIndex(index, "Neste fundamento")}
      ${section("foundation-explanation", "Entenda o conceito", layeredParagraphs(`f:${topic.id}`, "explanation", topic.explanation))}
      ${topic.visual ? section("foundation-visual", "Veja o exemplo", visualExample(topic) + networkAddressing(topic.id)) : ""}
      ${explorer ? section("foundation-explore", explorer.title, explorer.render()) : ""}
      ${showScp ? section("foundation-scp", scpCeilingTitle, scpCeilingExplorer({ rootTermIntroduced: true })) : ""}
      ${practice ? section("foundation-practice", decisionScenarios[topic.id].title, decisionPractice(topic, hintsVisible)) : ""}
      ${renderInteractiveSection(ref)}
      ${section("foundation-how", "Como funciona", `<ol>${topic.how.map((step) => `<li>${e(step)}</li>`).join("")}</ol>`)}
      ${topic.analogy ? section("foundation-analogy", "Analogia", paragraph(topic.analogy)) : ""}
      ${section("foundation-example", "Exemplo concreto", paragraph(topic.example))}
      ${exam}
      ${section("foundation-services", "Serviços relacionados", sectionLinks(services.map((service) => ({
        title: service.name, path: `${certification.id}/${service.slug}`,
      }))))}
      ${section("foundation-related", "Outros fundamentos", sectionLinks(related.map((item) => ({
        title: item.title, path: foundationPath(certification, item.id),
      }))))}
      ${relatedComparisonSlot(comparator, "fundamental", topic.id)}
      ${section("foundation-sources", "Referências oficiais", `<ul class="aws-library-source-links">${topic.references.map(officialLink).map((link) => `<li>${link}</li>`).join("")}</ul>
        <p class="aws-library-foundation-reviewed">Revisado em <time datetime="${e(topic.reviewedAt)}">${e(reviewDate)}</time></p>`)}
      ${readingProgress(ref, topic.studyVersion)}
      ${startPathReading ? startPathNavigation(certification, ref, getFundamental) : topicNavigation(certification, topic)}
    </article>`;
}

// hintsVisible: falso durante um exame ativo ou enquanto o histórico de tentativas carrega (app.js). Só as pistas da
// #237 e a verificação das práticas guiadas e do laboratório #327 dependem dele.
export function fundamentalsPage(certification, foundation, filters, comparator, startPathReading, hintsVisible = true) {
  if (!foundation) return catalog(certification, filters);
  const topic = getFundamental(foundation);
  if (topic) return detail(certification, topic, comparator, startPathReading, hintsVisible);
  return `${breadcrumbs(certification, "Fundamento indisponível")}
    <div class="aws-library-empty">
      <h1 tabindex="-1">Fundamento indisponível</h1>
      <a class="button secondary" ${routeAttrs(foundationPath(certification))}>Voltar a Fundamentos</a>
    </div>`;
}
