import { e, heading, plural } from "./ui.js";
import { practiceCategories, practiceCertifications,
  practiceContentCount, practiceExamsFor, practiceLevels } from "./practice-content.js";
import { practiceExamPath, practiceHref, practiceModePath } from "./practice-navigation.js";
import { practiceResult } from "./practice.js";

export function practiceLink(path, label, className = "text-link", attributes = "") {
  return `<a class="${className}" href="${e(practiceHref(path))}" data-practice-route="${e(path)}"${attributes}>${e(label)}</a>`;
}

export function practiceBreadcrumbs(route, step = "") {
  if (!route.certification) return "";
  const { certification, level, exam } = route;
  const items = [{ label: "Simulados AWS", path: "" }, { label: certification.shortTitle || certification.title, path: certification.id }];
  if (level) items.push({ label: level.title, path: `${certification.id}/${level.id}` });
  if (exam) items.push({ label: exam.title, path: route.path });
  if (step) items.push({ label: step });
  return `<nav class="practice-breadcrumbs" aria-label="Caminho dos simulados"><ol>${items.map(({ label, path }, index) =>
    `<li>${index < items.length - 1 ? practiceLink(path, label) : `<span aria-current="page">${e(label)}</span>`}</li>`).join("")}</ol></nav>`;
}

const contentSummary = ({ exams, questions }) => `${plural(exams, "simulado", "simulados")} · ${plural(questions, "questão única", "questões únicas")}`;
const message = (route) => route.message ? `<p class="practice-catalog-notice" role="status">${e(route.message)}</p>` : "";
const upcoming = '<span class="practice-catalog-status">Em breve</span>';

function certificationCard(certification, category) {
  const titleId = e(`practice-cert-${certification.id}`);
  const badge = certification.badge
    ? `<img class="practice-certification-badge" src="${e(new URL(certification.badge, import.meta.url).href)}"
        alt="Insígnia de ${e(certification.title)}" width="120" height="120" decoding="async">`
    : `<span class="practice-cert-symbol" aria-hidden="true">${e(certification.symbol)}</span>`;
  const availability = certification.available
    ? `<span id="${titleId}-status" class="practice-catalog-status is-available">Disponível</span>` : upcoming;
  const details = certification.available
    ? `<p id="${titleId}-totals" class="practice-card-totals">${contentSummary(practiceContentCount(practiceExamsFor(certification.id)))}</p>
      <span id="${titleId}-action" class="practice-certification-cta">Ver certificação <span aria-hidden="true">→</span></span>` : "";
  const content = `<div class="practice-certification-art">${badge}</div>
    <div class="practice-certification-summary">
      <div class="practice-certification-tags">
        <span class="practice-certification-tier">${e(category.title)}</span>${availability}
      </div>
      <h3 id="${titleId}">${e(certification.title)}</h3>
      ${certification.code ? `<p class="practice-exam-code">${e(certification.code)}</p>` : ""}
      ${details}
    </div>`;
  if (!certification.available) return `<article class="practice-catalog-card practice-certification-card is-upcoming">${content}</article>`;
  return `<a class="practice-catalog-card practice-certification-card is-available" href="${e(practiceHref(certification.id))}"
    data-practice-route="${e(certification.id)}" aria-labelledby="${titleId}-action ${titleId}"
    aria-describedby="${titleId}-status ${titleId}-totals">${content}</a>`;
}

function catalogPage(route) {
  const categories = practiceCategories.map((category) => ({
    ...category, items: practiceCertifications.filter((certification) => certification.categoryId === category.id),
  })).filter(({ items }) => items.length);
  return `${heading("", "Simulados AWS")}
    ${message(route)}${modeEntries()}${categories.map((category) =>
    `<section class="practice-catalog-section practice-certification-section is-${e(category.id)}" aria-labelledby="practice-category-${e(category.id)}">
      <h2 id="practice-category-${e(category.id)}">${e(category.title)}</h2>
      <p class="practice-certification-description">${e(category.description)}</p>
      <ul class="practice-catalog-grid">${category.items.map((certification) => `<li>${certificationCard(certification, category)}</li>`).join("")}</ul>
    </section>`).join("")}`;
}

function modeEntries() {
  const entries = [
    ["quick", "Treino rápido", "Escolha um assunto e pratique até 10 ou 20 questões sem prazo."],
    ["review", "Revisar meus erros", "Volte às respostas incorretas e incompletas, agrupadas por banco."],
    ["complete", "Simulado completo", "Faça 65 questões em 90 minutos, com correção ao final."],
  ];
  return `<section class="practice-mode-entries" aria-labelledby="practice-entries-title">
    <h2 id="practice-entries-title">Preparação CLF-C02</h2>
    <ul>${entries.map(([mode, label, description]) => {
      const route = practiceModePath("clf-c02", mode);
      return `<li class="practice-mode-tile"><h3><a href="${e(practiceHref(route))}" data-practice-route="${e(route)}"
        aria-describedby="practice-entrance-${mode}">${e(label)}</a></h3>
        <p id="practice-entrance-${mode}">${e(description)}</p></li>`;
    }).join("")}</ul></section>`;
}

function levelCard(certification, level) {
  const exams = practiceExamsFor(certification.id, level.id);
  const recommended = !!(level.recommendation && exams.length && exams.every((exam) => exam.alignedWithExam === true));
  const indicator = Array.from({ length: practiceLevels.length }, (_, index) => `<i${index < level.order ? ' class="is-filled"' : ""}></i>`).join("");
  return `<article class="practice-catalog-card practice-level-card is-${e(level.id)}${recommended ? " is-recommended" : ""}">
    <div class="practice-card-top"><span class="practice-level-meter" aria-hidden="true">${indicator}</span>
      ${recommended ? `<span class="practice-catalog-status is-available">${e(level.recommendation)}</span>` : exams.length ? "" : upcoming}</div>
    <h3>${e(level.title)}</h3><p>${e(level.description)}</p><p class="practice-level-focus">${e(level.focus)}</p>
    ${exams.length ? `<p class="practice-card-totals">${contentSummary(practiceContentCount(exams))}</p>
      ${practiceLink(`${certification.id}/${level.id}`, "Ver simulados", "text-link practice-card-link",
        ` aria-label="Ver simulados de dificuldade ${e(level.title)}"`)}` : ""}
  </article>`;
}

function certificationPage(route) {
  const { certification } = route;
  const category = practiceCategories.find(({ id }) => id === certification.categoryId);
  const totals = practiceContentCount(practiceExamsFor(certification.id));
  return `${heading([category.title, certification.code].filter(Boolean).map(e).join(" · "), e(certification.title), e(certification.description))}
    ${message(route)}
    <p class="practice-cert-totals">${contentSummary(totals)}</p>
    <section class="practice-catalog-section" aria-labelledby="practice-levels-title">
      <h2 id="practice-levels-title">Escolha a dificuldade</h2>
      <ul class="practice-catalog-grid">${practiceLevels.map((level) => `<li>${levelCard(certification, level)}</li>`).join("")}</ul>
    </section>`;
}

function examCard(exam, level, model) {
  const path = practiceExamPath(exam), hist = model?.history || [];
  const active = model?.activeAttempts ? model.activeAttempts.length > 0 : model?.current && !model.current.completedAt;
  const scores = hist.map((attempt) => practiceResult(attempt).percent);
  const action = active ? ["resume", "Continuar simulado"] : ["setup", hist.length ? "Refazer simulado" : "Iniciar simulado"];
  return `<article class="practice-catalog-card practice-exam-card">
    <div class="practice-card-top"><span class="practice-exam-level">${e(level.title)}</span>
      <span class="practice-catalog-status${active ? " is-available" : ""}">${active ? "Em andamento" : hist.length ? "Concluído" : "Disponível"}</span></div>
    <h2>${practiceLink(path, exam.title)}</h2><p>${e(exam.description)}</p>
    <p class="practice-card-totals">${plural(exam.questions.length, "questão", "questões")} · ${exam.minutes} min</p>
    <dl class="practice-exam-stats">
      <div><dt>Tentativas concluídas</dt><dd>${hist.length}</dd></div>
      ${scores.length ? `<div><dt>Último resultado</dt><dd>${scores[0]}%</dd></div>
        <div><dt>Melhor resultado</dt><dd>${Math.max(...scores)}%</dd></div>` : ""}
    </dl>
    <div class="practice-actions">${practiceLink(path, action[1], "button primary",
      ` data-practice-entry="${action[0]}" aria-label="${action[1]} — ${e(exam.title)}"`)}
      ${hist.length ? practiceLink(path, "Consultar resultado", "button secondary",
        ` data-practice-entry="open-result" data-practice-result="${e(hist[0].id)}" aria-label="Consultar resultado — ${e(exam.title)}"`) : ""}
    </div>
  </article>`;
}

function levelPage(route, models) {
  const { certification, level, exams } = route;
  return `${heading(e(certification.code), e(level.title), e(level.description))}
    ${message(route)}${exams.length
      ? `<ul class="practice-catalog-grid">${exams.map((exam) => `<li>${examCard(exam, level, models.get(exam.id))}</li>`).join("")}</ul>`
      : `<section class="practice-catalog-notice"><h2>Em breve</h2><p>Novos simulados serão disponibilizados para esta dificuldade.</p></section>`}`;
}

export function practiceCatalogPage(ui) {
  const { route } = ui;
  return practiceBreadcrumbs(route) + (route.screen === "certification" ? certificationPage(route)
    : route.screen === "level" ? levelPage(route, ui.models) : catalogPage(route));
}
