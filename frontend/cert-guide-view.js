// Guia da certificação CLF-C02 (#168): renderizador dos módulos validados pelo contrato (data/cert-guide/contract.js).
// Recebe dados puros e devolve HTML; mountCertGuide liga as interações (quiz e checklist) sem gravar nada.
// A página é um roteiro de etapas (guideStages): cada etapa é um cartão recolhível que reúne seções dos módulos, com as
// dúvidas frequentes como atalhos no topo. Revelação progressiva: as seções "collapsed" abrem sob demanda e cada seção
// tem no máximo uma ação principal. Módulo inválido ou ausente não aparece.
import { pictogram } from "./aws-visual-pictograms.js";
import { guideDestinations, guideModuleRegistry, guideQuickAnswers, guideStages, resolveFacts, validateGuideModule } from "./data/cert-guide/contract.js";
import { guideDomains, guideFactById, guideIndicators } from "./data/cert-guide/facts.js";
import { guideSourceById } from "./data/cert-guide/sources.js";
import { e, icon } from "./ui.js";

// Selo oficial só com origem e permissão verificadas (#168); até lá, um ícone genérico de certificado, que não imita
// uma credencial conquistada. certGuidePage(modules, { officialBadge: true }) usa o selo dos Simulados.
const officialBadge = new URL("./assets/practitioner.png", import.meta.url).href;
const genericBadge = `<svg class="cert-guide-badge cert-guide-badge-generic" viewBox="0 0 96 96" width="96" height="96" aria-hidden="true" focusable="false">
  <path d="M30 62 22 88l14-6 8 12 8-26M66 62l8 26-14-6-8 12-8-26" fill="var(--color-surface-selected)" stroke="var(--color-action)" stroke-width="2.5" stroke-linejoin="round"/>
  <circle cx="48" cy="40" r="30" fill="var(--color-surface)" stroke="var(--color-action)" stroke-width="3"/>
  <circle cx="48" cy="40" r="22" fill="none" stroke="var(--color-action)" stroke-width="1.5" stroke-dasharray="3 3"/>
  <path d="M37 41l8 8 15-17" fill="none" stroke="var(--color-action)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;
const moments = { antes: "Antes da prova", durante: "No dia", depois: "Depois da prova" };
const indicatorLabels = { level: "Nível", duration: "Duração", questions: "Questões", price: "Preço de referência", passing: "Aprovação", "validity-years": "Validade" };
const indicatorValues = {
  level: (fact) => fact.value,
  duration: (fact) => `${fact.value} min`,
  questions: (fact) => String(fact.value),
  price: (fact) => `${fact.value.currency} ${fact.value.amount}`,
  passing: (fact) => `${fact.value} de ${guideFactById("scale").value[1].toLocaleString("pt-BR")}`,
  "validity-years": (fact) => `${fact.value} anos`,
};
const dateText = (value) => new Date(`${value}T12:00:00Z`).toLocaleDateString("pt-BR", { timeZone: "UTC" });
const text = (value) => e(resolveFacts(value));
const sectionId = (moduleId, id) => `guia-${moduleId}-${id}`;

function glyph(reference, size = 20) {
  const [family, name] = reference.split(":");
  return `<span class="cert-guide-icon" aria-hidden="true">${family === "ui" ? icon(name, size) : pictogram(name, size)}</span>`;
}

const sourceOf = (module, id) => module.sources.map((source) => (typeof source === "string" ? guideSourceById(source) : source)).find((source) => source.id === id);

/** URL relativa de um destino do portal; o Guia do curso abre pela tela do portal (data-view), sem URL própria. */
export function destinationHref(destination) {
  const target = guideDestinations[destination];
  return target?.query ? `./?${new URLSearchParams(target.query)}` : null;
}

// Atributos que o portal já trata como navegação interna (sem recarregar): Biblioteca e Tarefas pela rota da Biblioteca,
// Simulados pela rota dos simulados; Jornada e Guia do curso são telas do menu (data-view).
function destinationLink(destination, label, anchor) {
  const target = guideDestinations[destination];
  const arrow = icon("arrow", 14);
  if (target.query?.biblioteca) return `<a href="${e(destinationHref(destination))}" data-aws-library-path="${e(target.query.biblioteca)}" data-guide-destination="${e(destination)}">${e(label)}${arrow}</a>`;
  if (target.query?.simulados) return `<a href="${e(destinationHref(destination))}" data-practice-route="${e(target.query.simulados)}" data-guide-destination="${e(destination)}">${e(label)}${arrow}</a>`;
  const view = target.view ?? (destination === "journey" ? "study-journey" : destination);
  return `<button type="button" class="text-link" data-view="${e(view)}" data-guide-destination="${e(destination)}"${anchor ? ` data-guide-anchor="${e(anchor)}"` : ""}>${e(label)}${arrow}</button>`;
}

function link(block, module, present) {
  if (block.source) {
    const source = sourceOf(module, block.source);
    return `<p class="cert-guide-link"><a href="${e(source.url)}" target="_blank" rel="noopener noreferrer">${e(block.label)}${icon("external", 14)}<span class="sr-only"> (site oficial, abre em nova aba)</span></a></p>`;
  }
  if (block.section) {
    // Sem link vazio: a seção de um módulo que não está na página não vira link.
    const [target, id] = block.section.split("/");
    if (!present.has(block.section)) return "";
    return `<p class="cert-guide-link"><a href="#${sectionId(target, id)}" data-guide-section="${e(block.section)}">${e(block.label)}</a></p>`;
  }
  return `<p class="cert-guide-link">${destinationLink(block.destination, block.label, block.anchor)}</p>`;
}

// Ícone de cada domínio (#169: nuvem, segurança, serviços, cobrança), do catálogo de pictogramas, decorativo.
const domainIcons = { 1: "pictogram:globe", 2: "pictogram:lock", 3: "pictogram:server", 4: "pictogram:billing" };

// Lista só de domínios ({domain:1}…{domain:4}) vira barras proporcionais aos pesos, com o valor escrito ao lado.
function domainBars(items) {
  const domains = items.map((item) => guideDomains.find(({ id }) => `{domain:${id}}` === item));
  return `<ul class="cert-guide-domains">${domains.map(({ id, title, weight }) => `<li>
    <span class="cert-guide-domain-name">${domainIcons[id] ? glyph(domainIcons[id], 20) : ""}<span>${e(title)}</span></span><span class="cert-guide-domain-weight">${weight}%</span>
    <span class="cert-guide-domain-bar" aria-hidden="true"><i data-domain="${e(id)}" style="inline-size:${weight}%"></i></span>
  </li>`).join("")}</ul>`;
}

// O título opcional (ex.: "Centro de testes ou online", #170) aparece antes da tabela e dá nome a ela; sem título, o nome é
// genérico. O id vem das colunas, únicas por comparação na página.
function comparison(block) {
  const titleId = `cert-guide-compare-${block.columns.map(({ id }) => id).join("-")}`;
  const name = block.title ? `aria-labelledby="${e(titleId)}"` : 'aria-label="Comparação"';
  return `${block.title ? `<p class="cert-guide-compare-title" id="${e(titleId)}"><strong>${text(block.title)}</strong></p>` : ""}
  <div class="cert-guide-compare" role="table" ${name} style="--columns:${block.columns.length}">
    <div class="cert-guide-compare-head" role="row"><span role="columnheader"><span class="sr-only">Critério</span></span>${block.columns.map((column) =>
      `<span role="columnheader">${column.icon ? glyph(column.icon, 18) : ""}${e(column.title)}</span>`).join("")}</div>
    ${block.rows.map((row) => `<div class="cert-guide-compare-row" role="row"><span role="rowheader">${text(row.label)}</span>${block.columns.map((column) =>
      `<span role="cell" data-column="${e(column.title)}">${text(row.values[column.id])}</span>`).join("")}</div>`).join("")}
  </div>`;
}

function quiz(item, moduleId) {
  const id = `${moduleId}-${item.id}`;
  const type = item.cardinality === "single" ? "radio" : "checkbox";
  // Sem <form>: o portal trata todo envio de formulário pelo id; o quiz usa botões próprios e não envia nada.
  return `<div class="cert-guide-quiz" role="group" aria-labelledby="${e(id)}-prompt" data-guide-quiz="${e(id)}" data-correct="${e(item.correct.join(","))}">
    <fieldset>
      <legend id="${e(id)}-prompt">${text(item.prompt)} <span class="cert-guide-quiz-instruction">${e(item.instruction)}</span></legend>
      ${item.options.map((option) => `<label class="cert-guide-option" data-option="${e(option.id)}">
        <input type="${type}" name="${e(id)}" value="${e(option.id)}"><span><strong>${e(option.id)}.</strong> ${text(option.text)}</span>
        <span class="cert-guide-feedback" data-feedback hidden>${text(option.feedback)}</span>
      </label>`).join("")}
    </fieldset>
    <p class="cert-guide-quiz-result" role="status" aria-live="polite"></p>
    <div class="cert-guide-quiz-actions">
      <button type="button" class="button" data-guide-confirm>Confirmar</button>
      <button type="button" class="button secondary" data-guide-restart hidden>Recomeçar</button>
    </div>
  </div>`;
}

const levels = { required: "Obrigatório", recommended: "Recomendado", confirm: "Confirme na fonte oficial" };
function checklist(item, moduleId) {
  const id = `${moduleId}-${item.id}`;
  return `<fieldset class="cert-guide-checklist" data-guide-checklist="${e(id)}">
    <legend>${text(item.title)}</legend>
    <p class="cert-guide-checklist-note">${text(item.disclaimer)} Nada é salvo: ao sair da página, a lista recomeça.</p>
    <ul>${item.items.map((entry) => `<li><label><input type="checkbox" value="${e(entry.id)}">
      <span>${text(entry.text)}</span><span class="cert-guide-level" data-level="${e(entry.level)}">${levels[entry.level]}</span></label></li>`).join("")}</ul>
    <p class="cert-guide-checklist-count" role="status" aria-live="polite">0 de ${item.items.length} itens conferidos</p>
  </fieldset>`;
}

function block(item, module, present) {
  switch (item.type) {
    case "text": return `<p>${text(item.text)}</p>`;
    case "list":
      return item.items.every((entry) => /^\{domain:[^}]+\}$/.test(entry)) ? domainBars(item.items)
        : `<ul class="cert-guide-list">${item.items.map((entry) => `<li>${text(entry)}</li>`).join("")}</ul>`;
    case "steps":
      return `<ol class="cert-guide-steps">${item.items.map((step) => `<li>${step.icon ? glyph(step.icon, 18) : ""}<span><strong>${text(step.title)}</strong> ${text(step.text)}</span></li>`).join("")}</ol>`;
    case "comparison": return comparison(item);
    case "callout": return `<p class="cert-guide-callout" data-tone="${e(item.tone)}">${item.title ? `<strong class="cert-guide-callout-title">${text(item.title)}</strong> ` : ""}${text(item.text)}</p>`;
    case "link": return link(item, module, present);
    case "interaction": {
      const interaction = module.interactions.find(({ id }) => id === item.id);
      return interaction.type === "quiz" ? quiz(interaction, module.id) : checklist(interaction, module.id);
    }
    default: return "";
  }
}

// Uma ação principal por seção: a primeira que leva a uma área do portal ou, sem ela, a primeira fonte oficial. Atalhos
// entre seções do próprio guia ficam como texto.
function primaryLink(blocks) {
  return blocks.find((entry) => entry.type === "link" && entry.destination) ?? blocks.find((entry) => entry.type === "link" && entry.source);
}

function section(item, module, present) {
  const primary = primaryLink(item.blocks);
  const body = item.blocks.map((entry) => {
    const html = block(entry, module, present);
    return entry === primary ? html.replace('class="cert-guide-link"', 'class="cert-guide-link" data-primary') : html;
  }).join("");
  const title = `${glyph(item.icon)}<span>${e(item.title)}</span>`;
  return `<section class="cert-guide-section" id="${sectionId(module.id, item.id)}" aria-labelledby="${sectionId(module.id, item.id)}-title">
    ${item.disclosure === "collapsed"
    ? `<details><summary><h4 id="${sectionId(module.id, item.id)}-title">${title}</h4></summary><div class="cert-guide-section-body">${body}</div></details>`
    : `<h4 id="${sectionId(module.id, item.id)}-title">${title}</h4><div class="cert-guide-section-body">${body}</div>`}
  </section>`;
}

// Seções de cada etapa na ordem do roteiro. Uma seção que o roteiro não lista entra no fim da etapa padrão do módulo.
function stagePlan(valid) {
  const sections = new Map(valid.flatMap(([, module]) => module.sections.map((item) => [`${module.id}/${item.id}`, { item, module }])));
  const listed = new Set(guideStages.flatMap((stage) => stage.sections));
  return guideStages.map((stage) => ({ stage, entries: [
    ...stage.sections.map((reference) => sections.get(reference)).filter(Boolean),
    ...valid.filter(([entry]) => entry.stage === stage.id).flatMap(([, module]) =>
      module.sections.filter((item) => !listed.has(`${module.id}/${item.id}`)).map((item) => ({ item, module }))),
  ] })).filter(({ entries }) => entries.length);
}

function stageCard({ stage, entries }, number, present, open) {
  const reviewed = entries.map(({ module }) => module.lastReviewed).sort()[0];
  return `<details class="cert-guide-stage" id="guia-${e(stage.id)}" data-when="${e(stage.when)}"${open ? " open" : ""}>
    <summary><span class="cert-guide-stage-number" aria-hidden="true">${number}</span><span class="cert-guide-stage-text">
      <span class="cert-guide-stage-when">Etapa ${number} · ${e(moments[stage.when])}</span><h3>${e(stage.title)}</h3><span>${e(stage.summary)}</span></span></summary>
    <div class="cert-guide-stage-body">${entries.map(({ item, module }) => section(item, module, present)).join("")}
      <p class="cert-guide-reviewed">Revisado em ${dateText(reviewed)}</p></div>
  </details>`;
}

// Atalhos só para seções presentes (sem link vazio). Usam o mesmo mecanismo dos links internos: abrem, focam e voltam.
function quickAnswers(present) {
  const items = guideQuickAnswers.filter((answer) => present.has(answer.section));
  if (!items.length) return "";
  return `<nav class="cert-guide-answers" aria-labelledby="cert-guide-answers-title">
    <h3 id="cert-guide-answers-title">Vá direto à sua dúvida</h3>
    <ul>${items.map((answer) => `<li><a href="#${sectionId(...answer.section.split("/"))}" data-guide-answer="${e(answer.section)}">${e(answer.label)}</a></li>`).join("")}</ul>
  </nav>`;
}

/**
 * Página do guia. modules: módulos do contrato, em qualquer ordem; só entram os válidos e registrados, na ordem de
 * guideModuleRegistry. Devolve "" se nenhum módulo for válido (a rota não deve oferecer uma página vazia).
 */
export function certGuidePage(modules, { officialBadge: useOfficialBadge = false } = {}) {
  const valid = guideModuleRegistry.map((entry) => [entry, modules.find((module) => module?.id === entry.id)])
    .filter(([, module]) => module && validateGuideModule(module).length === 0);
  if (!valid.length) return "";
  const present = new Set(valid.flatMap(([, module]) => module.sections.map(({ id }) => `${module.id}/${id}`)));
  const reviewed = valid.map(([, module]) => module.lastReviewed).sort()[0];
  const plan = stagePlan(valid);
  return `<article class="cert-guide" aria-labelledby="cert-guide-title">
    <header class="cert-guide-hero">
      ${useOfficialBadge ? `<img class="cert-guide-badge" src="${e(officialBadge)}" alt="" width="96" height="96">` : genericBadge}
      <div><p class="cert-guide-eyebrow">Certificação AWS · Foundational</p>
        <h2 id="cert-guide-title">AWS Certified Cloud Practitioner</h2>
        <p>Sua preparação em etapas, do formato da prova ao resultado. Informações oficiais revisadas em ${dateText(reviewed)}. Se algo mudar, vale o que a AWS e a Pearson VUE publicarem.</p></div>
    </header>
    ${quickAnswers(present)}
    <dl class="cert-guide-indicators">${guideIndicators.map((id) => `<div><dt>${e(indicatorLabels[id])}</dt><dd>${e(indicatorValues[id](guideFactById(id)))}</dd></div>`).join("")}</dl>
    ${plan.length > 1 ? `<nav class="cert-guide-trail" aria-label="Etapas do guia"><ol>${plan.map(({ stage }) =>
      `<li><a href="#guia-${e(stage.id)}">${e(stage.short)}</a></li>`).join("")}</ol></nav>` : ""}
    <div class="cert-guide-stages">${plan.map((entry, index) => stageCard(entry, index + 1, present, index === 0)).join("")}</div>
    <footer class="cert-guide-footer"><p>O portal não agenda provas, não recebe pagamentos nem dados de voucher. Os links oficiais abrem fora do portal.</p></footer>
  </article>`;
}

// Interações: quiz mostra o feedback só depois de Confirmar; Recomeçar limpa. Checklist só conta. Nada é gravado.
function confirmQuiz(quiz) {
  const chosen = [...quiz.querySelectorAll("input:checked")].map((input) => input.value);
  const result = quiz.querySelector(".cert-guide-quiz-result");
  if (!chosen.length) { result.textContent = "Escolha uma opção antes de confirmar."; return; }
  const correct = quiz.dataset.correct.split(",");
  // Múltipla resposta com quantidade diferente da pedida: avisa sem revelar a resposta, e a seleção continua.
  if (correct.length > 1 && chosen.length !== correct.length) {
    result.textContent = `Esta questão pede ${correct.length} respostas e você escolheu ${chosen.length}. Ajuste a seleção e confirme.`;
    return;
  }
  const right = chosen.length === correct.length && chosen.every((id) => correct.includes(id));
  for (const label of quiz.querySelectorAll("[data-option]")) {
    const id = label.dataset.option;
    label.dataset.state = correct.includes(id) ? "correct" : chosen.includes(id) ? "incorrect" : "neutral";
    label.querySelector("[data-feedback]").hidden = false;
    label.querySelector("input").disabled = true;
  }
  result.textContent = right ? "Resposta correta. Leia a explicação de cada opção." : `Resposta incorreta. ${correct.length === 1 ? "A correta é" : "As corretas são"} ${correct.join(" e ")}. Leia a explicação de cada opção.`;
  quiz.querySelector("[data-guide-confirm]").hidden = true;
  const restart = quiz.querySelector("[data-guide-restart]");
  restart.hidden = false;
  restart.focus();
}

function restartQuiz(quiz) {
  for (const label of quiz.querySelectorAll("[data-option]")) {
    delete label.dataset.state;
    label.querySelector("[data-feedback]").hidden = true;
    const input = label.querySelector("input");
    input.disabled = false;
    input.checked = false;
  }
  quiz.querySelector(".cert-guide-quiz-result").textContent = "";
  quiz.querySelector("[data-guide-restart]").hidden = true;
  quiz.querySelector("[data-guide-confirm]").hidden = false;
  quiz.querySelector("input")?.focus();
}

// Âncora no Guia do curso: depois que o portal abre a tela, seleciona a aba que contém a âncora, dá foco ao título e o
// centraliza (sem isso, o título fica fora da tela no celular).
function revealAnchor(anchor, attempts = 20) {
  const heading = document.getElementById(anchor);
  const panel = heading?.closest('[role="tabpanel"]');
  if (panel?.hidden) document.getElementById(panel.getAttribute("aria-labelledby"))?.click();
  const visible = document.getElementById(anchor);
  if (!visible || visible.closest('[role="tabpanel"]')?.hidden) {
    if (attempts > 0) requestAnimationFrame(() => revealAnchor(anchor, attempts - 1));
    return;
  }
  visible.tabIndex = -1;
  visible.focus({ preventScroll: true });
  visible.scrollIntoView({ block: "center" });
}

// Link interno do guia (dúvidas, etapas e "Consultar …"): abre a etapa e o detalhe de destino, dá foco ao sumário visível e registra
// no histórico o ponto de partida, para que Voltar reabra o caminho até o link acionado e devolva o foco a ele. Sem isso,
// o navegador só abria os <details> ancestrais do alvo: o detalhe interno ficava fechado e o foco, no corpo da página.
const openAncestors = (element) => {
  for (let details = element.parentElement?.closest("details"); details; details = details.parentElement?.closest("details")) details.open = true;
};

function revealGuideTarget(target) {
  openAncestors(target);
  const details = target.matches("details") ? target : target.querySelector(":scope > details");
  if (details) details.open = true;
  const focusable = details?.querySelector(":scope > summary") ?? target.querySelector("h4") ?? target;
  if (!focusable.matches("summary")) focusable.tabIndex = -1;
  focusable.focus({ preventScroll: true });
  target.scrollIntoView({ block: "start" });
}

function revealGuideOrigin({ container, href, destination }) {
  const origin = container ? document.getElementById(container) : document.querySelector(".cert-guide");
  if (!origin?.closest(".cert-guide")) return false;
  const trigger = destination
    ? [...origin.querySelectorAll("[data-guide-destination]")].find((control) => control.dataset.guideDestination === destination)
    : [...origin.querySelectorAll("a[href]")].find((link) => link.getAttribute("href") === href);
  if (!trigger) return false;
  openAncestors(trigger);
  trigger.focus({ preventScroll: true });
  trigger.scrollIntoView({ block: "center" });
  return true;
}

// Uma entrada intermediária pode ter um destino no endereço e um atalho de retorno.
// O portal substitui history.state ao sair para outras áreas. O índice do navegador
// sobrevive à troca. Sem Navigation API, usamos a posição das entradas criadas pelo Guia.
const guidePosition = (view) => view?.navigation?.currentEntry?.index ?? view?.history.state?.guideStep;
let previousPosition;

// O portal muda de área no clique. Antes disso, guarde na entrada atual apenas a
// seção e o controle de saída. Se o fragmento já aponta para a seção, vale seu resumo.
function rememberGuideExit(event) {
  if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const control = event.target.closest?.(".cert-guide [data-guide-destination]");
  const section = control?.closest(".cert-guide-section");
  if (!section) return;
  const guideReturn = location.hash === "#" + section.id ? null
    : { container: section.id, destination: control.dataset.guideDestination };
  history.replaceState({ ...history.state, guideReturn }, "", location.href);
}

function followGuideLink(event, link) {
  const target = document.getElementById(link.hash.slice(1));
  if (!target || !target.closest(".cert-guide")) return false;
  event.preventDefault();
  // Dúvidas e etapas do topo não têm contêiner com id: a origem é procurada no guia inteiro.
  const container = link.parentElement?.closest(".cert-guide-section[id], .cert-guide-stage[id]");
  const { guideTarget, guideReturn, ...rest } = history.state ?? {};
  rest.guideStep ??= history.length;
  history.replaceState({ ...rest, guideReturn: { container: container?.id ?? null, href: link.getAttribute("href") } }, "", location.href);
  history.pushState({ ...rest, guideStep: rest.guideStep + 1, guideTarget: target.id }, "", `${location.pathname}${location.search}#${target.id}`);
  previousPosition = guidePosition(window);
  revealGuideTarget(target);
  return true;
}

// A mesma montagem atende a URL direta, recarga e popstate, após as guardas de histórico e prova.
// O portal ainda vai inserir o HTML e focar o título. Só então o destino pode receber o foco.
function restoreGuidePosition(doc, guideReturn) {
  const view = doc.defaultView;
  const hash = view.location.hash;
  if (!guideReturn && !hash.startsWith("#guia-")) return;
  view.requestAnimationFrame(() => {
    if (view.location.hash !== hash || !doc.querySelector(".cert-guide")) return;
    if (guideReturn && revealGuideOrigin(guideReturn)) return;
    const target = doc.getElementById(hash.slice(1));
    if (target?.matches(".cert-guide .cert-guide-section, .cert-guide .cert-guide-stage")) revealGuideTarget(target);
  });
}

function onClick(event) {
  const internal = event.target.closest?.('.cert-guide a[href^="#guia-"]');
  if (internal && event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey &&
      followGuideLink(event, internal)) return;
  const confirm = event.target.closest?.("[data-guide-confirm]");
  if (confirm) return confirmQuiz(confirm.closest("[data-guide-quiz]"));
  const restart = event.target.closest?.("[data-guide-restart]");
  if (restart) return restartQuiz(restart.closest("[data-guide-quiz]"));
  const anchor = event.target.closest?.("[data-guide-anchor]");
  if (anchor) requestAnimationFrame(() => revealAnchor(anchor.dataset.guideAnchor));
}

function onChange(event) {
  const list = event.target.closest?.("[data-guide-checklist]");
  if (!list) return;
  const boxes = list.querySelectorAll('input[type="checkbox"]');
  const done = [...boxes].filter((box) => box.checked).length;
  list.querySelector(".cert-guide-checklist-count").textContent = `${done} de ${boxes.length} itens conferidos`;
}

/** Liga as interações uma vez por documento (delegação): o portal redesenha a página sem precisar remontar o guia. */
export function mountCertGuide(root = globalThis.document) {
  const doc = root?.ownerDocument ?? root;
  if (!doc?.addEventListener) return;
  // O navegador preserva history.state ao recarregar. Só Voltar usa o atalho de origem.
  if (doc.defaultView && !doc.querySelector(".cert-guide")) restoreGuidePosition(doc);
  if (doc.certGuideMounted) return;
  doc.certGuideMounted = true;
  doc.addEventListener("click", rememberGuideExit, true);
  doc.addEventListener("click", onClick);
  doc.addEventListener("change", onChange);
  previousPosition = guidePosition(doc.defaultView);
  doc.defaultView?.addEventListener("popstate", ({ state }) => {
    const position = guidePosition(doc.defaultView);
    // Se a saída apagou a posição, preserve o retorno ao atalho de origem.
    const forward = previousPosition != null && position != null && position > previousPosition;
    restoreGuidePosition(doc, forward ? null : state?.guideReturn);
    previousPosition = position;
  });
}
