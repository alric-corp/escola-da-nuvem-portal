import { recallLabels } from "../aws-flashcards.js";
import { awsLibraryHref } from "../aws-library-navigation.js";
import { practiceHref } from "../practice-navigation.js";
import { studyGoalLimits } from "../study-journey-storage.js";
import { e, formatOperationalDate, icon, percentStudent, plural } from "../ui.js";

const modeLabels = { study: "Modo prática", exam: "Modo exame" };
const modes = Object.entries(modeLabels);
const contentLabels = { s: "Serviços estudados", f: "Fundamentos estudados", c: "Comparações estudadas" };
const goalFields = [
  ["flashcardsPerDay", "Flashcards por dia"],
  ["contentsPerWeek", "Conteúdos por semana"],
  ["examsPerWeek", "Simulados por semana"],
];

const nextReviewFormat = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" });

function actionAttrs({ area, path, entry, resultId }) {
  if (area === "practice") {
    const entryAttr = entry ? ` data-practice-entry="${e(entry)}"` : "";
    const resultAttr = resultId ? ` data-practice-result="${e(resultId)}"` : "";
    return `href="${e(practiceHref(path))}" data-practice-route="${e(path)}"${entryAttr}${resultAttr}`;
  }
  return `href="${e(awsLibraryHref(path))}" data-aws-library-path="${e(path)}"`;
}

function actionLink(action, label, className = "text-link", accessibleLabel = "") {
  return `<a class="${className}" ${actionAttrs(action)}${accessibleLabel ? ` aria-label="${e(accessibleLabel)}"` : ""}>${e(label)}</a>`;
}

const libraryLink = (path, label) => actionLink({ area: "library", path }, label);
const resultAction = ({ id, path }) => ({ area: "practice", path, entry: "open-result", resultId: id });
const attemptScore = ({ correct, total, percent }) => total
  ? `${correct} de ${plural(total, "questão", "questões")} com acerto (${percentStudent(percent)})`
  : "Sem questões neste resultado";

function statList(entries, className = "") {
  return `<dl class="study-journey-stats ${className}">${entries.map(([label, value]) =>
    `<div><dt>${e(label)}</dt><dd>${e(value)}</dd></div>`).join("")}</dl>`;
}

function nextActions(certification, actions) {
  const [first, ...other] = actions;
  return `<section class="study-journey-panel study-journey-plan" aria-labelledby="study-journey-plan-title">
    <h2 id="study-journey-plan-title">O que estudar hoje</h2>
    ${first ? `<div class="study-journey-next">
      <span class="study-journey-icon">${icon("arrow", 20)}</span>
      <div><h3>${e(first.title)}</h3><p>${e(first.reason)}</p>
        ${actionLink(first, first.entry === "resume" ? "Retomar simulado" : first.entry === "setup" ? "Configurar simulado" : "Abrir atividade", "button primary")}
      </div>
    </div>` : `<p>Explore os materiais da certificação e escolha por onde começar.</p>
      ${libraryLink(certification.id, "Explorar a Biblioteca AWS")}`}
    ${other.length ? `<ul class="study-journey-list study-journey-plan-list">${other.map((item) =>
      `<li>${actionLink(item, item.title)}<p>${e(item.reason)}</p></li>`).join("")}</ul>` : ""}
  </section>`;
}

function flashcardPanel(certification, flashcards) {
  const route = `${certification.id}/flashcards`;
  const next = flashcards?.next ? new Date(flashcards.next) : null;
  const hasRecall = flashcards && Object.values(flashcards.recall).some(Boolean);
  return `<section class="study-journey-panel" aria-labelledby="study-journey-flashcards-title">
    <h2 id="study-journey-flashcards-title">Flashcards</h2>
    ${flashcards ? `${statList([
      ["Revisões disponíveis", flashcards.due], ["Cartões novos", flashcards.newCards], ["Revisados hoje", flashcards.today],
    ], "study-journey-flash-stats")}
    <p>${next ? `Próxima revisão em <time datetime="${e(next.toISOString())}">${e(nextReviewFormat.format(next))}</time>.` :
      "As revisões são programadas conforme suas avaliações."}</p>`
      : "<p>Os dados dos Flashcards estão indisponíveis agora.</p>"}
    ${hasRecall ? `<details class="study-journey-disclosure"><summary>Avaliações de lembrança</summary>
      <p>Última avaliação registrada de cada cartão.</p>
      ${statList(Object.entries(recallLabels).map(([id, label]) => [label, flashcards.recall[id] ?? 0]))}
    </details>` : ""}
    <div class="study-journey-links">${libraryLink(route, "Abrir Flashcards")}
      ${flashcards?.mistakes ? libraryLink(`${route}/dificuldades`, "Revisar minhas dificuldades") : ""}</div>
  </section>`;
}

function insights({ latest, best }, mode) {
  return `<div class="study-journey-mode" data-study-mode="${mode}">
    <h3>${e(modeLabels[mode])}</h3>
    ${latest ? `<dl class="study-journey-scores">
      <div><dt>Último resultado</dt><dd>${actionLink(resultAction(latest), attemptScore(latest), "text-link",
        `Último resultado de ${modeLabels[mode].toLowerCase()} em ${latest.title}, ${attemptScore(latest)}`)}</dd></div>
      <div><dt>Melhor resultado</dt><dd>${best ? actionLink(resultAction(best), attemptScore(best), "text-link",
        `Melhor resultado de ${modeLabels[mode].toLowerCase()} em ${best.title}, ${attemptScore(best)}`) : "Sem questões avaliáveis"}</dd></div>
    </dl>` : "<p>Ainda sem tentativas concluídas neste modo.</p>"}
  </div>`;
}

function selectField(key, label, selected, options) {
  const id = `study-journey-filter-${key}`;
  return `<div class="study-journey-field"><label for="${id}">${e(label)}</label>
    <select id="${id}" data-study-filter="${key}">${options.map(([value, title]) =>
      `<option value="${e(value)}"${String(selected) === String(value) ? " selected" : ""}>${e(title)}</option>`).join("")}
    </select></div>`;
}

function resultCount({ total, correct, wrong, incomplete, percent }) {
  return `<span class="study-journey-result-value">${e(percentStudent(percent))} · ${e(`${correct} de ${plural(total, "questão", "questões")}`)}</span>
    <span class="study-journey-result-detail">${e(plural(wrong, "erro", "erros"))} · ${e(plural(incomplete, "incompleta", "incompletas"))}</span>`;
}

function scoreBar(percent) {
  const width = Number.isFinite(percent) ? Math.min(100, Math.max(0, percent)) : 0;
  return `<span class="study-journey-score-bar" aria-hidden="true"><span style="inline-size:${width}%"></span></span>`;
}

function attemptRow(attempt) {
  const date = formatOperationalDate(new Date(attempt.completedAt), "dateTime", "");
  const score = `${attemptScore(attempt)} · ${plural(attempt.wrong, "erro", "erros")} · ${plural(attempt.incomplete, "incompleta", "incompletas")}`;
  return `<li><div><strong>${e(attempt.title)}</strong>
    <span>${e(attempt.difficultyTitle)} · ${e(modeLabels[attempt.mode])}${date ? ` · ${e(date)}` : ""}</span></div>
    <p>${e(score)}</p>
    ${actionLink(resultAction(attempt), "Ver resultado", "text-link", `Ver resultado de ${attempt.title}, ${date || attemptScore(attempt)}`)}
  </li>`;
}

function breakdown(title, items, emptyLabel, countAttempts = false) {
  return `<div class="study-journey-breakdown">
    <h4>${e(title)}</h4>
    <ul class="study-journey-list">${items.map((item) => `<li>
      <strong>${e(item.title)}</strong>
      ${item.total ? `${resultCount(item)}${countAttempts ? `<span>${e(plural(item.count, "tentativa", "tentativas"))}</span>` : ""}
        ${scoreBar(item.percent)}` : `<span>${emptyLabel}</span>`}
    </li>`).join("")}</ul>
  </div>`;
}

function modeHistory(data, mode) {
  if (!data.count) return "";
  const { totals, domains, difficulties, recent } = data;
  return `<section class="study-journey-history-mode" data-study-history-mode="${mode}" aria-labelledby="study-mode-${mode}">
    <header><h3 id="study-mode-${mode}">${e(modeLabels[mode])}</h3>
      <p>${e(plural(data.count, "tentativa", "tentativas"))} · ${resultCount(totals)}</p></header>
    <div class="study-journey-charts">
      ${breakdown("Por domínio", domains, "Sem questões neste recorte")}
      ${breakdown("Por dificuldade", difficulties, "Sem tentativas neste recorte", true)}
    </div>
    <details class="study-journey-disclosure">
      <summary>Desempenho recente neste modo</summary>
      <ol class="study-journey-history-list">${recent.map((attempt) => `<li class="study-journey-recent">
        <strong>${e(attempt.title)}</strong>
        <span>${e(formatOperationalDate(new Date(attempt.completedAt), "dayShort", ""))} · ${e(attemptScore(attempt))}</span>
        ${attempt.total ? scoreBar(attempt.percent) : ""}
      </li>`).join("")}</ol>
    </details>
  </section>`;
}

function performancePanel(certification, levels, exams, history, filters) {
  return `<section class="study-journey-panel" aria-labelledby="study-journey-performance-title">
    <div class="study-journey-section-head">
      <h2 id="study-journey-performance-title">Desempenho nos simulados</h2>
      ${actionLink({ area: "practice", path: certification.id }, "Explorar simulados")}
    </div>
    ${exams.available === false ? "<p>O progresso dos simulados está indisponível agora.</p>" : statList([
      ["Simulados distintos concluídos", exams.distinct],
      ["Tentativas concluídas", exams.completed],
      ["Tentativas em andamento", exams.active.length],
    ])}
    ${exams.expired?.length ? `<details class="study-journey-disclosure">
      <summary>${e(plural(exams.expired.length, "tentativa com tempo encerrado", "tentativas com tempo encerrado"))}</summary>
      <p>Abra o simulado para verificar o encerramento da tentativa.</p>
      <ul class="study-journey-list">${exams.expired.map((attempt) => `<li>
        ${actionLink({ area: "practice", path: attempt.path }, attempt.title)}
        <span>${e(modeLabels[attempt.mode])} · ${e(attempt.difficultyTitle)}</span>
      </li>`).join("")}</ul></details>` : ""}
    ${exams.active.length ? `<details class="study-journey-disclosure"><summary>Tentativas em andamento</summary>
      <ul class="study-journey-list">${exams.active.map((attempt) => `<li>
        ${actionLink({ area: "practice", path: attempt.path, entry: "resume", resultId: attempt.id }, attempt.title)}
        <span>${e(modeLabels[attempt.mode])} · ${e(attempt.difficultyTitle)}</span>
      </li>`).join("")}</ul></details>` : ""}
    <div class="study-journey-charts">${modes.map(([mode]) => insights(exams.byMode[mode], mode)).join("")}</div>
    <div class="study-journey-history">
      <h3>Histórico disponível</h3>
      <div class="study-journey-controls" aria-label="Filtros do histórico" role="group">
        ${selectField("mode", "Modo", filters.mode, [["all", "Todos os modos"], ...modes])}
        ${selectField("difficulty", "Dificuldade", filters.difficulty, [["all", "Todas as dificuldades"], ...levels.map(({ id, title }) => [id, title])])}
        ${selectField("days", "Período", filters.days, [[0, "Todo o histórico"], [7, "Últimos 7 dias"], [30, "Últimos 30 dias"], [90, "Últimos 90 dias"]])}
      </div>
      <p>Os percentuais mostram seus resultados nos simulados. Cada recorte usa os acertos sobre o total de questões do modo.</p>
      ${history.count ? `
        ${modes.map(([mode]) => modeHistory(history.byMode[mode], mode)).join("")}
        <details class="study-journey-disclosure"><summary>${e(plural(history.count, "tentativa no recorte", "tentativas no recorte"))}</summary>
          <p>Datas e horários de Brasília.</p>
          <ol class="study-journey-list study-journey-history-list">${history.rows.map(attemptRow).join("")}</ol>
        </details>` : `<p class="study-journey-empty">${exams.completed ?
        "Nenhuma tentativa concluída nos filtros atuais." :
        "Suas tentativas concluídas aparecem aqui com acertos, erros e questões sem resposta completa."}</p>`}
      ${history.mistakes.length ? `<div class="study-journey-mistakes"><h3>Assuntos associados aos erros</h3>
        <ul class="study-journey-list">${history.mistakes.map((item) =>
          `<li>${libraryLink(item.path, item.title)}<span>${e(plural(item.refCount, "erro relacionado", "erros relacionados"))}</span></li>`).join("")}</ul>
      </div>` : ""}
    </div>
  </section>`;
}

function libraryPanel(certification, library) {
  return `<section class="study-journey-panel" aria-labelledby="study-journey-library-title">
    <h2 id="study-journey-library-title">Biblioteca AWS</h2>
    ${library ? `<dl class="study-journey-stats">
      ${Object.entries(contentLabels).map(([type, label]) => `<div><dt>${e(label)}</dt>
        <dd>${e(library.studied[type])} de ${e(library.totals[type])}</dd></div>`).join("")}
    </dl>
    <p>Use «Marcar como estudado» para registrar uma leitura concluída.</p>
    ${library.lastViewed ? `<div class="study-journey-last">
      <h3>Último conteúdo consultado</h3>${libraryLink(library.lastViewed.path, library.lastViewed.title)}
    </div>` : ""}
    <details class="study-journey-disclosure">
      <summary>Favoritos (${library.favorites.length})</summary>
      ${library.favorites.length ? `<ul class="study-journey-list">${library.favorites.map((item) =>
        `<li>${libraryLink(item.path, item.title)}</li>`).join("")}</ul>` :
        "<p>Favorite um conteúdo da Biblioteca para voltar a ele por aqui.</p>"}
    </details>` : "<p>Os dados de leitura da Biblioteca estão indisponíveis agora.</p>"}
    ${libraryLink(certification.id, "Abrir Biblioteca AWS")}
  </section>`;
}

function goalField(name, label, goals, progress) {
  const id = `study-goal-${name}`;
  const target = goals[name];
  const count = progress[name];
  return `<div class="study-journey-goal-field">
    <label class="study-journey-field" for="${id}"><span>${e(label)}</span>
      <input id="${id}" name="${name}" type="number" min="1" max="${studyGoalLimits[name]}" step="1" value="${e(target)}">
    </label>
    ${target && count != null ? `<div class="study-journey-goal-progress">
      <span id="${id}-progress">${e(`${count} de ${target}`)} · ${count >= target ? "Meta atingida" : "Em andamento"}</span>
      <progress aria-labelledby="${id}-progress" value="${Math.min(count, target)}" max="${target}"></progress>
    </div>` : ""}
  </div>`;
}

function goalsPanel(goals, progress, status, goalsRevision) {
  return `<section class="study-journey-panel" aria-labelledby="study-journey-goals-title">
    <h2 id="study-journey-goals-title">Minhas metas</h2>
    <p>Preencha apenas as metas que quiser acompanhar.</p>
    <form class="study-journey-goals" id="study-journey-goals" data-study-goals>
      <input type="hidden" name="goalsRevision" value="${e(goalsRevision)}">
      <div class="study-journey-controls">
        ${goalFields.map(([name, label]) => goalField(name, label, goals, progress)).join("")}
        <label class="study-journey-field" for="study-goal-date"><span>Data pretendida da prova</span>
          <input id="study-goal-date" name="examDate" type="date" max="9999-12-31" value="${e(goals.examDate)}">
        </label>
      </div>
      <button type="submit" class="button secondary" id="study-journey-save-goals">Salvar metas</button>
      <p class="study-journey-status" role="status">${e(status)}</p>
    </form>
  </section>`;
}

export function readingActions({ ref, studied, favorite, available = true, status = "", storageWarning = false }) {
  if (!available) return "";
  return `<div class="study-reading">
    <div class="study-reading-controls" role="group" aria-label="Seu progresso neste conteúdo">
      <button id="study-reading-studied" type="button" class="button secondary" data-study-ref="${e(ref)}"
        data-study-reading="studied" aria-pressed="${Boolean(studied)}">${icon("check", 16)} Marcar como estudado</button>
      <button id="study-reading-favorite" type="button" class="button secondary" data-study-ref="${e(ref)}"
        data-study-reading="favorite" aria-pressed="${Boolean(favorite)}">${icon("flag", 16)} Favoritar</button>
    </div>
    ${storageWarning ? '<p class="study-journey-note">As marcações ficam nesta aba durante a sessão.</p>' : ""}
    <p class="study-journey-status" role="status">${e(status)}</p>
  </div>`;
}

export function studyJourneyPage(model, { filters = model.filters, status = "", storageWarning = false, goalsRevision, syncing = false } = {}) {
  const { certification, recommendations, flashcards, exams, history, library, levels, goals, goalProgress } = model;
  return `<div class="study-journey">
    <header class="study-journey-header">
      <p class="study-journey-certification">${e(certification.shortTitle || certification.title || certification.name)} · ${e(certification.code)}</p>
      <h1 tabindex="-1">Minha jornada de estudos</h1>
    </header>
    <div class="study-journey-columns">
      ${nextActions(certification, recommendations)}
      ${flashcardPanel(certification, flashcards)}
    </div>
    ${performancePanel(certification, levels, exams, history, filters)}
    <div class="study-journey-columns">
      ${libraryPanel(certification, library)}
      ${goalsPanel(goals, goalProgress, status, goalsRevision)}
    </div>
    <p class="study-journey-note"${storageWarning ? ' role="status"' : ""}>${storageWarning ?
      "O armazenamento da jornada está indisponível. As marcações e metas desta conta ficam nesta aba durante a sessão." :
      syncing ? "O progresso confirmado fica disponível na sua conta. As alterações pendentes ficam neste navegador." :
        "O progresso de estudo fica neste navegador. Limpar os dados do site remove o histórico local."}</p>
  </div>`;
}
