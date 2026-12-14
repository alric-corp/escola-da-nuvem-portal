import { e, heading, plural } from "./ui.js";
import { practiceCategories, practiceCertifications,
  practiceContentCount, practiceExamById, practiceExamsFor, practiceLevels } from "./practice-content.js";
import { practiceExamPath, practiceGuideCertifications, practiceGuidePath, practiceHref, practiceModePath } from "./practice-navigation.js";
import { completedBankResults, practiceAttemptKind } from "./practice-shortcuts.js";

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

const contentSummary = ({ exams, questions }) => `${plural(exams, "simulado", "simulados")} · ${plural(questions, "questão cadastrada", "questões cadastradas")}`;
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
    ${message(route)}${categories.map((category) =>
    `<section class="practice-catalog-section practice-certification-section is-${e(category.id)}" aria-labelledby="practice-category-${e(category.id)}">
      <h2 id="practice-category-${e(category.id)}">${e(category.title)}</h2>
      <p class="practice-certification-description">${e(category.description)}</p>
      <ul class="practice-catalog-grid">${category.items.map((certification) => `<li>${certificationCard(certification, category)}</li>`).join("")}</ul>
    </section>`).join("")}`;
}

export function reviewStatus({ history, groups }) {
  if (groups.length) return plural(groups.reduce((total, group) => total + group.questionIds.length, 0),
    "questão pendente", "questões pendentes") + " em " + plural(groups.length, "simulado", "simulados") + ".";
  if (!history.known) return history.unavailable ? "Histórico indisponível agora." : "Carregando as questões para revisão.";
  return "Nenhum erro pendente. Os erros aparecem aqui quando você conclui um treino ou simulado.";
}

function activeAttempts(certification, model) {
  const active = model?.history.active ?? [];
  if (!active.length) return "";
  return `<section class="practice-section" aria-labelledby="practice-active-title">
    <h2 id="practice-active-title">Em andamento</h2>
    <ul class="practice-history">${active.map((attempt) => {
      const exam = practiceExamById(attempt.examId);
      const level = practiceLevels.find(({ id }) => id === exam.difficultyId);
      const { label, examConditions } = practiceAttemptKind(attempt, exam);
      const attrs = ` data-practice-entry="resume" data-practice-result="${e(attempt.id)}"
        aria-label="Continuar ${e(level.title)} · ${e(exam.title)}"`;
      return `<li><div><strong>${e(level.title)} · ${e(exam.title)}</strong><span>${e(label)}${examConditions ?
        " · Condições de prova" : ""}</span><span>Questão ${attempt.index + 1} de ${attempt.questionIds.length}</span></div>
        ${practiceLink(practiceExamPath(exam), "Continuar", "button secondary", attrs)}</li>`;
    }).join("")}</ul></section>`;
}

function modeEntries(certification, model) {
  if (!model) return "";
  const entries = [
    ["quick", "Treino rápido", "Até 10 ou 20 questões de um simulado, sem limite de tempo."],
    ["review", "Revisar meus erros", reviewStatus(model)],
    ["complete", "Simulado completo", "As 65 questões de um banco. No modo de exame, pratique com o tempo padrão de 90 minutos."],
  ];
  return `<section class="practice-mode-entries" aria-labelledby="practice-entries-title">
    <h2 id="practice-entries-title">Preparação CLF-C02</h2>
    <ul>${entries.map(([mode, label, description]) => {
      const route = mode === "complete" ? null : practiceModePath(certification.id, mode);
      const destination = route ? `href="${e(practiceHref(route))}" data-practice-route="${e(route)}"`
        : 'href="#practice-levels-title" data-practice-levels-link';
      return `<li class="practice-mode-tile"><h3><a ${destination}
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
    <h3>${e(level.title)}</h3><p>${e(level.description)}</p>
    ${exams.length ? `<p class="practice-card-totals">${contentSummary(practiceContentCount(exams))}</p>
      ${practiceLink(`${certification.id}/${level.id}`, "Ver simulados", "text-link practice-card-link",
        ` aria-label="Ver simulados de dificuldade ${e(level.title)}"`)}` : ""}
  </article>`;
}

const showGuidance = (history) => history?.known && !history.active.some(({ mode }) => mode === "exam");

export function practicePreparationNote(certification, history) {
  return certification.preparationNote && showGuidance(history)
    ? `<p data-practice-preparation>${e(certification.preparationNote)}</p>` : "";
}

function examGuide(certification, history) {
  return `<section class="practice-section" aria-labelledby="practice-exam-guide-title">
    <h2 id="practice-exam-guide-title">Como funciona o exame CLF-C02</h2>
    <p>Das 65 questões da prova oficial, 50 contam para a nota. A AWS usa as outras 15 para avaliar seu possível uso futuro. Elas não pontuam e o candidato não recebe indicação de quais são.</p>
    <p>No portal, todas as questões da tentativa entram no percentual de acertos. ${e(certification.scoreNote)}</p>
    <p><a class="text-link" href="${e(certification.guideUrl)}" target="_blank" rel="noopener noreferrer">Consultar o guia oficial do CLF-C02 (abre em nova aba)</a></p>
    ${showGuidance(history) ? `<details class="practice-study-guide">
      <summary>Como resolver questões por eliminação</summary>
      <ol>
        <li>Resuma o objetivo do cenário em uma frase.</li>
        <li>Identifique as condições que o enunciado pede explicitamente.</li>
        <li>Separe os requisitos obrigatórios das preferências descritas.</li>
        <li>Elimine cada alternativa que viole um requisito obrigatório.</li>
        <li>Compare como as opções restantes atendem ao objetivo e às preferências.</li>
        <li>Escolha a opção que atende ao cenário. Se a questão pedir mais de uma, confira também a quantidade solicitada.</li>
      </ol>
    </details>` : ""}
  </section>`;
}

// #168: entrada do guia da certificação na página da certificação (sem menu global novo).
function guideEntry(certification) {
  if (!practiceGuideCertifications.includes(certification.id)) return "";
  return `<section class="practice-guide-entry" aria-labelledby="practice-guide-title">
    <h2 id="practice-guide-title">Guia da certificação</h2>
    <p>Como funciona a prova, como agendar, o que levar no dia e o que vem depois, com links oficiais.</p>
    ${practiceLink(practiceGuidePath(certification.id), "Abrir o guia da certificação", "button secondary")}
  </section>`;
}

function certificationPage(route, modes) {
  const { certification } = route;
  const category = practiceCategories.find(({ id }) => id === certification.categoryId);
  const totals = practiceContentCount(practiceExamsFor(certification.id));
  return `${heading([category.title, certification.code].filter(Boolean).map(e).join(" · "), e(certification.title), e(certification.description))}
    ${message(route)}
    <p class="practice-cert-totals">${contentSummary(totals)}</p>
    <p>A contagem é por banco. Um enunciado pode aparecer em mais de um simulado.</p>
    ${practicePreparationNote(certification, modes?.history)}
    ${activeAttempts(certification, modes)}${modeEntries(certification, modes)}
    <section class="practice-catalog-section" aria-labelledby="practice-levels-title">
      <h2 id="practice-levels-title" tabindex="-1">Escolha a dificuldade</h2>
      <ul class="practice-catalog-grid">${practiceLevels.map((level) => `<li>${levelCard(certification, level)}</li>`).join("")}</ul>
    </section>
    ${guideEntry(certification)}
    ${certification.id === "clf-c02" ? examGuide(certification, modes?.history) : ""}`;
}

function examCard(exam, level, model) {
  const path = practiceExamPath(exam), hist = model?.history || [];
  const active = model?.activeAttempts ? model.activeAttempts.length > 0 : model?.current && !model.current.completedAt;
  const { latest, best, trainings } = completedBankResults(exam, hist);
  const action = active ? ["resume", "Continuar simulado"] : ["setup", hist.length ? "Refazer simulado" : "Iniciar simulado"];
  return `<article class="practice-catalog-card practice-exam-card">
    <div class="practice-card-top"><span class="practice-exam-level">${e(level.title)}</span>
      <span class="practice-catalog-status${active ? " is-available" : ""}">${active ? "Em andamento" : latest ? "Concluído" : "Disponível"}</span></div>
    <h2>${practiceLink(path, exam.title)}</h2><p>${e(exam.description)}</p>
    <p class="practice-card-totals">${plural(exam.questions.length, "questão", "questões")} · ${exam.minutes} min</p>
    <dl class="practice-exam-stats">
      <div><dt>Treinos concluídos</dt><dd>${trainings}</dd></div>
      ${latest ? `<div><dt>Último simulado completo</dt><dd>${latest.result.percent}%</dd></div>
        <div><dt>Melhor simulado completo</dt><dd>${best.result.percent}%</dd></div>` : ""}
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

export function practiceCatalogPage(ui, modes) {
  const { route } = ui;
  return practiceBreadcrumbs(route) + (route.screen === "certification" ? certificationPage(route, modes)
    : route.screen === "level" ? levelPage(route, ui.models) : catalogPage(route));
}
