// Guia da certificação CLF-C02 (#168): renderizador dos módulos validados pelo contrato (data/cert-guide/contract.js).
// Recebe dados puros e devolve HTML; mountCertGuide liga as interações (quiz e checklist) sem gravar nada.
// Revelação progressiva: identidade, indicadores e domínios ficam abertos; cada módulo é um cartão recolhível com uma
// ação principal, e as seções "collapsed" do módulo abrem sob demanda. Módulo inválido ou ausente não aparece.
import { pictogram } from "./aws-visual-pictograms.js";
import { guideDestinations, guideModuleRegistry, resolveFacts, validateGuideModule } from "./data/cert-guide/contract.js";
import { guideDomains, guideFactById, guideIndicators } from "./data/cert-guide/facts.js";
import { guideSourceById } from "./data/cert-guide/sources.js";
import { e, icon } from "./ui.js";

const badge = new URL("./assets/practitioner.png", import.meta.url).href;
const steps = { antes: "Antes da prova", durante: "No dia", depois: "Depois da prova" };
// Ícone do cartão de cada módulo, do catálogo do contrato (o da primeira seção é específico demais para o cartão).
const moduleIcons = { exam: "pictogram:document", scheduling: "ui:clock", policies: "ui:flag" };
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
  const href = destinationHref(block.destination);
  if (href) return `<p class="cert-guide-link"><a href="${e(href)}" data-guide-destination="${e(block.destination)}">${e(block.label)}${icon("arrow", 14)}</a></p>`;
  return `<p class="cert-guide-link"><button type="button" class="text-link" data-view="${e(guideDestinations[block.destination].view)}"${
    block.anchor ? ` data-guide-anchor="${e(block.anchor)}"` : ""}>${e(block.label)}${icon("arrow", 14)}</button></p>`;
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

function comparison(block) {
  return `<div class="cert-guide-compare" role="table" aria-label="Comparação" style="--columns:${block.columns.length}">
    <div class="cert-guide-compare-head" role="row"><span role="columnheader"><span class="sr-only">Critério</span></span>${block.columns.map((column) =>
      `<span role="columnheader">${column.icon ? glyph(column.icon, 18) : ""}${e(column.title)}</span>`).join("")}</div>
    ${block.rows.map((row) => `<div class="cert-guide-compare-row" role="row"><span role="rowheader">${text(row.label)}</span>${block.columns.map((column) =>
      `<span role="cell" data-column="${e(column.title)}">${text(row.values[column.id])}</span>`).join("")}</div>`).join("")}
  </div>`;
}

function quiz(item, moduleId) {
  const id = `${moduleId}-${item.id}`;
  const type = item.cardinality === "single" ? "radio" : "checkbox";
  return `<form class="cert-guide-quiz" data-guide-quiz="${e(id)}" data-correct="${e(item.correct.join(","))}" novalidate>
    <fieldset>
      <legend>${text(item.prompt)} <span class="cert-guide-quiz-instruction">${e(item.instruction)}</span></legend>
      ${item.options.map((option) => `<label class="cert-guide-option" data-option="${e(option.id)}">
        <input type="${type}" name="${e(id)}" value="${e(option.id)}"><span><strong>${e(option.id)}.</strong> ${text(option.text)}</span>
        <span class="cert-guide-feedback" data-feedback hidden>${text(option.feedback)}</span>
      </label>`).join("")}
    </fieldset>
    <p class="cert-guide-quiz-result" role="status" aria-live="polite"></p>
    <div class="cert-guide-quiz-actions">
      <button type="submit" class="button">Confirmar</button>
      <button type="reset" class="button secondary" hidden>Recomeçar</button>
    </div>
  </form>`;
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
    case "callout": return `<p class="cert-guide-callout" data-tone="${e(item.tone)}">${text(item.text)}</p>`;
    case "link": return link(item, module, present);
    case "interaction": {
      const interaction = module.interactions.find(({ id }) => id === item.id);
      return interaction.type === "quiz" ? quiz(interaction, module.id) : checklist(interaction, module.id);
    }
    default: return "";
  }
}

function section(item, module, present) {
  const body = item.blocks.map((entry) => block(entry, module, present)).join("");
  const title = `${glyph(item.icon)}<span>${e(item.title)}</span>`;
  return `<section class="cert-guide-section" id="${sectionId(module.id, item.id)}" aria-labelledby="${sectionId(module.id, item.id)}-title">
    ${item.disclosure === "collapsed"
    ? `<details><summary><h4 id="${sectionId(module.id, item.id)}-title">${title}</h4></summary><div class="cert-guide-section-body">${body}</div></details>`
    : `<h4 id="${sectionId(module.id, item.id)}-title">${title}</h4><div class="cert-guide-section-body">${body}</div>`}
  </section>`;
}

function moduleCard(module, entry, present, open) {
  return `<details class="cert-guide-module" id="guia-${e(module.id)}" data-step="${e(entry.step)}"${open ? " open" : ""}>
    <summary><span class="cert-guide-module-icon">${glyph(moduleIcons[module.id] ?? module.sections[0].icon, 24)}</span><span class="cert-guide-module-text">
      <h3>${e(module.title)}</h3><span>${text(module.summary)}</span></span></summary>
    <div class="cert-guide-module-body">${module.sections.map((item) => section(item, module, present)).join("")}
      <p class="cert-guide-reviewed">Revisado em ${dateText(module.lastReviewed)}</p></div>
  </details>`;
}

/**
 * Página do guia. modules: módulos do contrato, em qualquer ordem; só entram os válidos e registrados, na ordem de
 * guideModuleRegistry. Devolve "" se nenhum módulo for válido (a rota não deve oferecer uma página vazia).
 */
export function certGuidePage(modules) {
  const valid = guideModuleRegistry.map((entry) => [entry, modules.find((module) => module?.id === entry.id)])
    .filter(([, module]) => module && validateGuideModule(module).length === 0);
  if (!valid.length) return "";
  const present = new Set(valid.flatMap(([, module]) => module.sections.map(({ id }) => `${module.id}/${id}`)));
  const reviewed = valid.map(([, module]) => module.lastReviewed).sort()[0];
  const trail = [...new Set(valid.map(([entry]) => entry.step))];
  return `<article class="cert-guide" aria-labelledby="cert-guide-title">
    <header class="cert-guide-hero">
      <img class="cert-guide-badge" src="${e(badge)}" alt="" width="96" height="96">
      <div><p class="cert-guide-eyebrow">Guia da certificação · CLF-C02</p>
        <h2 id="cert-guide-title">AWS Certified Cloud Practitioner</h2>
        <p>Como funciona a prova, como agendar, o que levar no dia e o que vem depois. Informações oficiais revisadas em ${dateText(reviewed)}.</p></div>
    </header>
    <dl class="cert-guide-indicators">${guideIndicators.map((id) => `<div><dt>${e(indicatorLabels[id])}</dt><dd>${e(indicatorValues[id](guideFactById(id)))}</dd></div>`).join("")}</dl>
    ${trail.length > 1 ? `<nav class="cert-guide-trail" aria-label="Etapas do guia"><ol>${trail.map((step) =>
      `<li><a href="#guia-${e(valid.find(([entry]) => entry.step === step)[0].id)}">${e(steps[step])}</a></li>`).join("")}</ol></nav>` : ""}
    <div class="cert-guide-modules">${valid.map(([entry, module], index) => moduleCard(module, entry, present, index === 0)).join("")}</div>
    <footer class="cert-guide-footer"><p>O portal não agenda provas, não recebe pagamentos nem dados de voucher. Os links oficiais abrem fora do portal.</p></footer>
  </article>`;
}

// Interações: quiz mostra o feedback só depois de Confirmar; Recomeçar limpa. Checklist só conta. Nada é gravado.
export function mountCertGuide(root) {
  if (!root || root.dataset.certGuideMounted) return;
  root.dataset.certGuideMounted = "true";
  root.addEventListener("submit", (event) => {
    const form = event.target.closest("[data-guide-quiz]");
    if (!form) return;
    event.preventDefault();
    const chosen = [...form.querySelectorAll("input:checked")].map((input) => input.value);
    const result = form.querySelector(".cert-guide-quiz-result");
    if (!chosen.length) { result.textContent = "Escolha uma opção antes de confirmar."; return; }
    const correct = form.dataset.correct.split(",");
    // Múltipla resposta com quantidade diferente da pedida: avisa sem revelar a resposta, e a seleção continua.
    if (correct.length > 1 && chosen.length !== correct.length) {
      result.textContent = `Esta questão pede ${correct.length} respostas e você escolheu ${chosen.length}. Ajuste a seleção e confirme.`;
      return;
    }
    const right = chosen.length === correct.length && chosen.every((id) => correct.includes(id));
    for (const label of form.querySelectorAll("[data-option]")) {
      const id = label.dataset.option;
      label.dataset.state = correct.includes(id) ? "correct" : chosen.includes(id) ? "incorrect" : "neutral";
      label.querySelector("[data-feedback]").hidden = false;
      label.querySelector("input").disabled = true;
    }
    result.textContent = right ? "Resposta correta. Leia a explicação de cada opção." : `Resposta incorreta. ${correct.length === 1 ? "A correta é" : "As corretas são"} ${correct.join(" e ")}. Leia a explicação de cada opção.`;
    form.querySelector('[type="submit"]').hidden = true;
    const reset = form.querySelector('[type="reset"]');
    reset.hidden = false;
    reset.focus();
  });
  root.addEventListener("reset", (event) => {
    const form = event.target.closest("[data-guide-quiz]");
    if (!form) return;
    for (const label of form.querySelectorAll("[data-option]")) {
      delete label.dataset.state;
      label.querySelector("[data-feedback]").hidden = true;
      label.querySelector("input").disabled = false;
    }
    form.querySelector(".cert-guide-quiz-result").textContent = "";
    form.querySelector('[type="reset"]').hidden = true;
    form.querySelector('[type="submit"]').hidden = false;
    queueMicrotask(() => form.querySelector("input")?.focus());
  });
  root.addEventListener("change", (event) => {
    const list = event.target.closest("[data-guide-checklist]");
    if (!list) return;
    const boxes = list.querySelectorAll('input[type="checkbox"]');
    const done = [...boxes].filter((box) => box.checked).length;
    list.querySelector(".cert-guide-checklist-count").textContent = `${done} de ${boxes.length} itens conferidos`;
  });
}
