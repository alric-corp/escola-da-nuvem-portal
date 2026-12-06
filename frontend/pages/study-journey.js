import { recallLabels } from "../aws-flashcards.js";
import { awsLibraryHref } from "../aws-library-navigation.js";
import { practiceHref, practiceModePath } from "../practice-navigation.js";
import { studyGoalLimits } from "../study-journey-storage.js";
import { e, formatOperationalDate, icon, percentStudent, plural } from "../ui.js";
import { challengeForReference, challengePath } from "../aws-challenges-navigation.js";
import { studyStartProgressMessage } from "./aws-library.js";

const modeLabels = { study: "Modo prática", exam: "Modo exame" };
const modes = Object.entries(modeLabels);
const contentLabels = { s: "Serviços estudados", f: "Fundamentos estudados", c: "Comparações estudadas" };
const goalFields = [
  ["flashcardsPerDay", "Flashcards por dia"],
  ["contentsPerWeek", "Conteúdos por semana"],
  ["examsPerWeek", "Simulados completos por semana"],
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

function nextActions(certification, actions, { nextReading, library, challenge, readingLoaded, readingStatus }) {
  const [first, ...other] = actions;
  const readingListed = nextReading && actions.some(({ key }) => key === nextReading.key);
  const pathProgress = nextReading && `${nextReading.completed} de ${nextReading.total} leituras concluídas no percurso inicial.`;
  const additionalReading = nextReading && !readingListed && { ...nextReading, area: "library" };
  const caption = { resume: first?.entry === "resume" ? "Retomar simulado" : "Retomar Flashcards",
    review: "Revisar cartões", difficulty: "Ler conteúdo", reading: "Ler conteúdo", quick: "Configurar treino" };
  const kind = { resume: "Em andamento", review: "Revisão programada", difficulty: "Tema ligado a erros recentes", reading: "Leitura", quick: "Prática" };
  return `<section class="study-journey-plan" aria-labelledby="study-journey-plan-title">
    <h2 id="study-journey-plan-title">O que estudar hoje</h2>
    ${first ? `<div class="study-journey-next">
      <div><h3>${e(first.title)}</h3><p>${e(first.reason)}</p></div>
      ${actionLink(first, caption[first.kind], "button primary")}
    </div>` : `<p>Quando houver uma revisão ou atividade em andamento, ela aparece aqui. Você pode escolher um tema na Biblioteca.</p>
      ${actionLink({ area: "library", path: certification.id }, "Explorar a Biblioteca AWS", "button primary")}`}
    ${other.length || additionalReading ? `<div class="study-journey-following">
      <h3>Em seguida</h3>
      <ul class="study-journey-list study-journey-plan-list">${other.map((item) =>
        `<li data-study-recommendation><p class="study-journey-action-kind">${kind[item.kind]}</p>
          ${actionLink(item, item.title)}<p>${e(item.reason)}</p></li>`).join("")}
        ${additionalReading ? `<li><p class="study-journey-action-kind">Percurso inicial</p>
          ${actionLink(additionalReading, additionalReading.title)}
          <p>Leitura ${additionalReading.position} de ${additionalReading.total} em “Comece por aqui”.</p></li>` : ""}</ul>
    </div>` : ""}
    ${pathProgress ? `<p class="study-journey-note">${e(pathProgress)}</p>` : !readingLoaded ?
      `<p role="status">${e(studyStartProgressMessage(readingStatus))}</p>` :
      library ? '<p class="study-journey-note">Percurso inicial concluído.</p>' : ""}
    ${challenge ? `<p>Pratique este tema com o desafio de ${libraryLink(challengePath(challenge.id), challenge.title.toLocaleLowerCase("pt-BR"))}.</p>` : ""}
    ${actions.some(({ kind }) => kind === "difficulty") ?
      `<p class="study-journey-note">Acertar a mesma questão em uma nova tentativa concluída retira a questão de “Revisar meus erros”. O tema ainda pode aparecer aqui por causa dos erros recentes.</p>` : ""}
  </section>`;
}

function flashcardPanel(certification, flashcards) {
  const route = `${certification.id}/flashcards`;
  const agenda = flashcards?.agenda;
  const showCounts = flashcards?.due != null;
  const next = flashcards?.next ? new Date(flashcards.next) : null;
  const notices = agenda ? [
    agenda.loading && (showCounts ? "Carregando a agenda confirmada. Os totais podem mudar." : "Carregando a agenda confirmada…"),
    agenda.pending && `${plural(agenda.pending, "cartão com avaliação pendente", "cartões com avaliações pendentes")}.`,
    agenda.conflicts && `${plural(agenda.conflicts, "cartão com avaliação em conflito", "cartões com avaliações em conflito")}. Confira o painel de sincronização.`,
    agenda.localOnly && `${plural(agenda.localOnly, "cartão com avaliação salva", "cartões com avaliações salvas")} neste navegador, sem sincronização.`,
  ].filter(Boolean) : [];
  let empty = "As revisões são programadas conforme suas avaliações.";
  if (agenda) empty = flashcards.due ? "Nenhuma revisão futura confirmada." : "Nenhuma revisão confirmada ainda.";
  return `<section class="study-journey-section" aria-labelledby="study-journey-flashcards-title">
    <h2 id="study-journey-flashcards-title">Revisões de Flashcards</h2>
    ${agenda ? "<h3>Agenda confirmada</h3>" : ""}
    ${notices.length ? `<div role="status">${notices.map((message) => `<p>${e(message)}</p>`).join("")}</div>` : ""}
    ${showCounts ? statList([
      ["A revisar", flashcards.due], ["Amanhã", flashcards.tomorrow], ["Próximos 7 dias", flashcards.nextSeven],
    ], "study-journey-flash-stats") : ""}
    ${next ? `<p>Próxima revisão em <time datetime="${e(next.toISOString())}">${e(nextReviewFormat.format(next))}</time>.</p>` : ""}
    ${showCounts ? '<p class="study-journey-note">A agenda usa o horário local deste dispositivo.</p>' : ""}
    ${showCounts && !next && !agenda?.loading ? `<p>${e(empty)}</p>` : ""}
    ${!flashcards ? "<p>Os dados dos Flashcards estão indisponíveis agora.</p>" : ""}
    <div class="study-journey-links">${libraryLink(route, "Abrir Flashcards")}
      ${flashcards?.mistakes ? libraryLink(`${route}/dificuldades`, "Revisar minhas dificuldades") : ""}</div>
  </section>`;
}

function insights({ latest, best }, mode) {
  return `<div class="study-journey-mode" data-study-mode="${mode}">
    <h3>${e(modeLabels[mode])}</h3>
    ${latest ? `<dl class="study-journey-scores">
      <div><dt>Último simulado completo</dt><dd>${actionLink(resultAction(latest), attemptScore(latest), "text-link",
        `Último simulado completo de ${modeLabels[mode].toLowerCase()} em ${latest.title}, ${attemptScore(latest)}`)}
        <small>${e(latest.profile)}</small></dd></div>
      <div><dt>Melhor simulado completo</dt><dd>${best ? actionLink(resultAction(best), attemptScore(best), "text-link",
        `Melhor simulado completo de ${modeLabels[mode].toLowerCase()} em ${best.title}, ${attemptScore(best)}`) +
        `<small>${e(best.profile)}</small>` : "Sem questões avaliáveis"}</dd></div>
    </dl>` : "<p>Ainda sem simulados completos concluídos neste modo.</p>"}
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
    <span>${e(attempt.difficultyTitle)} · ${e(attempt.profile)}${date ? ` · ${e(date)}` : ""}</span></div>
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
  const { totals, difficulties, recent } = data;
  return `<section class="study-journey-history-mode" data-study-history-mode="${mode}" aria-labelledby="study-mode-${mode}">
    <header><h3 id="study-mode-${mode}">${e(modeLabels[mode])}</h3>
      <p>${e(plural(data.count, "tentativa", "tentativas"))} · ${resultCount(totals)}</p></header>
    ${breakdown("Por dificuldade", difficulties, "Sem tentativas neste recorte", true)}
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

function domainScore(label, entry) {
  if (!entry.total) return `<div><dt>${label}</dt><dd>Sem questões no período.</dd></div>`;
  const answered = entry.total - entry.incomplete;
  return `<div><dt>${label}</dt><dd>
    <strong>${entry.correct}/${entry.total} · ${percentStudent(entry.percent)} sobre o total</strong>
    <span>${e(plural(entry.count, "tentativa", "tentativas"))} · ${e(plural(entry.incomplete, "incompleta", "incompletas"))}</span>
    <span>${answered ? `${entry.correct}/${answered} · ${percentStudent(Math.round(100 * entry.correct / answered))} entre respostas completas` :
      "Sem respostas completas."}</span></dd></div>`;
}

const evidencePeriod = (days) => days ? `Últimos ${days} dias` : "Todo o histórico disponível";

function domainSummary(evidence, days, attemptHistoryReady) {
  const hasResults = evidence.some(({ study, exam, reading }) => study.total || exam.total || reading?.completed);
  const score = ({ correct, total }) => total ? `${correct} de ${total}` : attemptHistoryReady ? "Sem questões" : "Histórico indisponível";
  const empty = attemptHistoryReady ? "Os resultados aparecem conforme você responde questões e conclui leituras." :
    "O histórico de tentativas desta conta ainda está indisponível.";
  return `<section class="study-journey-domain-summary" aria-labelledby="study-journey-domain-summary-title">
    <h3 id="study-journey-domain-summary-title">Resultados por domínio</h3>
    ${hasResults ? `<p>${e(evidencePeriod(days))}. Acertos sobre o total de questões no recorte.</p>
      <ul class="study-journey-list">${evidence.map(({ title, study, exam, reading }) =>
        `<li><strong>${e(title)}</strong><dl class="study-journey-inline-stats">
          <div><dt>Prática</dt><dd>${score(study)}</dd></div>
          <div><dt>Exame</dt><dd>${score(exam)}</dd></div>
          ${reading ? `<div><dt>Leituras concluídas</dt><dd>${reading.completed} de ${reading.total}</dd></div>` : ""}
        </dl></li>`).join("")}</ul>` :
      `<p>${e(empty)}</p>`}
  </section>`;
}

function domainEvidence(evidence, days) {
  const observed = evidence.some(({ study, exam, reading, recall }) =>
    study.total || exam.total || reading?.completed || Object.values(recall || {}).some(Boolean));
  if (!observed) return "<p>As evidências deste período aparecem após responder questões, concluir leituras ou avaliar Flashcards.</p>";
  return `<div class="study-journey-domain-evidence">
    <p>${e(evidencePeriod(days))}. Questões incompletas fazem parte do total no exame. Poucas questões tornam a porcentagem mais sensível a cada resposta.</p>
    <ul class="study-journey-domain-grid">${evidence.map(({ title, study, exam, reading, recall }) => {
      const rated = Object.values(recall || {}).reduce((sum, count) => sum + count, 0);
      return `<li><h4>${e(title)}</h4><dl>
        ${domainScore("Prática", study)}${domainScore("Exame", exam)}
        <div><dt>Leituras concluídas</dt><dd>${reading ? `${reading.completed}/${reading.total} conteúdos do domínio` : "Dados indisponíveis."}</dd></div>
        <div><dt>Flashcards · autoavaliação</dt><dd>${rated ? `<strong>${e(plural(rated, "cartão avaliado", "cartões avaliados"))}</strong>
          <span>${Object.entries(recallLabels).map(([id, label]) => `${e(label)} ${recall[id]}`).join(" · ")}</span>` :
          recall ? "Sem avaliações no período." : "Dados indisponíveis."}</dd></div>
      </dl></li>`;
    }).join("")}</ul>
    <p>Uma leitura ligada a mais de um domínio entra em cada domínio correspondente. Em Flashcards, conta a última autoavaliação disponível de cada cartão dentro do período.</p>
  </div>`;
}

function performancePanel(certification, levels, exams, history, filters, evidence, expanded, historyExpanded) {
  return `<details class="study-journey-disclosure study-journey-secondary" id="study-journey-evidence"${expanded ? " open" : ""}>
    <summary>Histórico e análise por domínio</summary>
    <section class="study-journey-evidence-body" aria-labelledby="study-journey-performance-title">
    <div class="study-journey-section-head">
      <h3 id="study-journey-performance-title">Desempenho nos simulados</h3>
      <div class="study-journey-links">${actionLink({ area: "practice", path: certification.id }, "Explorar simulados")}
        ${exams.reviewAvailable ? actionLink({ area: "practice", path: practiceModePath(certification.id, "review") }, "Revisar meus erros") : ""}</div>
    </div>
    ${exams.available === false ? "<p>O progresso dos simulados está indisponível agora.</p>" : statList([
      ["Simulados completos (simulados distintos)", exams.distinct],
      ["Treinos concluídos", exams.trainings],
      ["Tentativas em andamento", exams.active.length],
    ])}
    ${exams.expired?.length ? `<details class="study-journey-disclosure">
      <summary>${e(plural(exams.expired.length, "tentativa com tempo encerrado", "tentativas com tempo encerrado"))}</summary>
      <p>Abra o simulado para verificar o encerramento da tentativa.</p>
      <ul class="study-journey-list">${exams.expired.map((attempt) => `<li>
        ${actionLink({ area: "practice", path: attempt.path }, attempt.title)}
        <span>${e(attempt.profile)} · ${e(attempt.difficultyTitle)}</span>
      </li>`).join("")}</ul></details>` : ""}
    ${exams.active.length ? `<details class="study-journey-disclosure"><summary>Tentativas em andamento</summary>
      <ul class="study-journey-list">${exams.active.map((attempt) => `<li>
        ${actionLink({ area: "practice", path: attempt.path, entry: "resume", resultId: attempt.id }, attempt.title)}
        <span>${e(attempt.profile)} · ${e(attempt.difficultyTitle)}</span>
      </li>`).join("")}</ul></details>` : ""}
    <div class="study-journey-charts">${modes.map(([mode]) => insights(exams.byMode[mode], mode)).join("")}</div>
    <div class="study-journey-history">
      <h3>Histórico disponível</h3>
      <div class="study-journey-controls" aria-label="Filtros do histórico" role="group">
        ${selectField("mode", "Modo", filters.mode, [["all", "Todos os modos"], ...modes])}
        ${selectField("difficulty", "Dificuldade", filters.difficulty, [["all", "Todas as dificuldades"], ...levels.map(({ id, title }) => [id, title])])}
        ${selectField("days", "Período", filters.days, [[0, "Todo o histórico"], [7, "Últimos 7 dias"], [30, "Últimos 30 dias"], [90, "Últimos 90 dias"]])}
        ${selectField("type", "Tipo", filters.type, [["all", "Todos os tipos"], ["complete", "Simulados completos"], ["training", "Treinos"]])}
      </div>
      ${domainEvidence(evidence, filters.days)}
      ${history.count ? `
        ${modes.map(([mode]) => modeHistory(history.byMode[mode], mode)).join("")}
        <details id="study-journey-attempt-history" class="study-journey-disclosure"${historyExpanded ? " open" : ""}><summary>${e(plural(history.count, "tentativa no recorte", "tentativas no recorte"))}</summary>
          <p>Datas e horários de Brasília.</p>
          <ol class="study-journey-list study-journey-history-list">${history.rows.map(attemptRow).join("")}</ol>
        </details>` : `<p class="study-journey-empty">${exams.completed ?
        "Nenhuma tentativa concluída nos filtros atuais." :
        "Suas tentativas concluídas aparecem aqui com acertos, erros e questões sem resposta completa."}</p>`}
      ${history.mistakes.length ? `<div class="study-journey-mistakes"><h3>Assuntos associados aos erros</h3>
        <p>Os erros pertencem às tentativas do período. Acertos posteriores aparecem nos resultados das novas tentativas.</p>
        <ul class="study-journey-list">${history.mistakes.map((item) =>
          `<li>${libraryLink(item.path, item.title)}<span>${e(plural(item.refCount, "erro relacionado", "erros relacionados"))}</span></li>`).join("")}</ul>
      </div>` : ""}
    </div>
    </section>
  </details>`;
}

function libraryPanel(certification, library, planned) {
  return `<section class="study-journey-section" aria-labelledby="study-journey-library-title">
    <h3 id="study-journey-library-title">Biblioteca AWS</h3>
    ${library ? `<dl class="study-journey-inline-stats">
      ${Object.entries(contentLabels).map(([type, label]) => `<div><dt>${e(label)}</dt>
        <dd>${e(library.studied[type])} de ${e(library.totals[type])}</dd></div>`).join("")}
    </dl>
    <p>Use “Marcar leitura como concluída” ao terminar um conteúdo. Abrir a página registra uma consulta.</p>
    ${library.lastViewed ? `<div class="study-journey-last">
      <h4>Último conteúdo consultado</h4>${planned.has(library.lastViewed.key) ? "" : `<p>${e(library.lastViewed.title)}</p>`}
      ${library.lastViewed.completed ? `<p>Leitura concluída · ${actionLink({ area: "library", path: library.lastViewed.path }, "Reler conteúdo", "text-link", `Reler conteúdo: ${library.lastViewed.title}`)}</p>` :
        actionLink({ area: "library", path: library.lastViewed.path }, "Retomar leitura", "text-link", `Retomar leitura: ${library.lastViewed.title}`)}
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

function goalField(name, label, goals) {
  const id = `study-goal-${name}`;
  return `<label class="study-journey-field" for="${id}"><span>${e(label)}</span>
    <input id="${id}" name="${name}" type="number" min="1" max="${studyGoalLimits[name]}" step="1" value="${e(goals[name])}">
  </label>`;
}

function goalsPanel(goals, progress, status, goalsRevision, expanded) {
  const tracked = goalFields.filter(([key]) => goals[key]);
  return `<section class="study-journey-section" aria-labelledby="study-journey-goals-title">
    <h3 id="study-journey-goals-title">Minhas metas</h3>
    ${tracked.length ? `<ul class="study-journey-goal-overview">${tracked.map(([key, label]) => {
      const target = goals[key], count = progress[key];
      return `<li id="study-goal-${key}-progress"><span>${e(label)}</span>${count == null ? "Dados indisponíveis." : `<strong>${count} de ${target}</strong>
        <progress aria-label="${e(label)}" value="${Math.min(count, target)}" max="${target}"></progress>`}</li>`;
    }).join("")}</ul>` : "<p>Escolha as metas que quer acompanhar.</p>"}
    ${goals.examsPerWeek ? "<p>A meta agora conta só simulados completos. Cada banco com uma conclusão na semana conta uma vez.</p>" : ""}
    ${goals.examDate ? `<p>Data pretendida da prova <time datetime="${e(goals.examDate)}">${e(goals.examDate.split("-").reverse().join("/"))}</time> · referência pessoal</p>` : ""}
    <details id="study-journey-edit-goals" class="study-journey-disclosure"${expanded ? " open" : ""}>
    <summary>Editar metas</summary>
    <form class="study-journey-goals" id="study-journey-goals" data-study-goals>
      <input type="hidden" name="goalsRevision" value="${e(goalsRevision)}">
      <div class="study-journey-controls">
        ${goalFields.map(([name, label]) => goalField(name, label, goals)).join("")}
        <label class="study-journey-field" for="study-goal-date"><span>Data pretendida da prova</span>
          <input id="study-goal-date" name="examDate" type="date" max="9999-12-31" value="${e(goals.examDate)}"
            aria-describedby="study-goal-date-help">
        </label>
      </div>
      <p id="study-goal-date-help" class="study-journey-note">A data serve como referência pessoal. As sugestões consideram suas atividades, revisões e leituras. A quantidade de estudo não muda automaticamente conforme os dias restantes.</p>
      <button type="submit" class="button secondary" id="study-journey-save-goals">Salvar metas</button>
    </form>
    </details>
    ${status ? `<p class="study-journey-status" role="status">${e(status)}</p>` : ""}
  </section>`;
}

export function readingActions({ ref, studied, favorite, available = true, status = "", storageWarning = false }) {
  if (!available) return "";
  return `<div class="study-reading">
    <div class="study-reading-controls" role="group" aria-label="Seu progresso neste conteúdo">
      <button id="study-reading-studied" type="button" class="button secondary" data-study-ref="${e(ref)}"
        data-study-reading="studied" aria-pressed="${Boolean(studied)}">${icon("check", 16)} Marcar leitura como concluída</button>
      <button id="study-reading-favorite" type="button" class="button secondary" data-study-ref="${e(ref)}"
        data-study-reading="favorite" aria-pressed="${Boolean(favorite)}">${icon("flag", 16)} Favoritar</button>
    </div>
    ${storageWarning ? '<p class="study-journey-note">As marcações ficam nesta aba durante a sessão.</p>' : ""}
    <p class="study-journey-status" role="status">${e(status)}</p>
  </div>`;
}

export function studyJourneyPage(model, { filters = model.filters, status = "", storageWarning = false, goalsRevision, syncing = false,
  attemptHistoryReady = !syncing, readingStatus, goalsExpanded = false, evidenceExpanded = false, historyExpanded = false } = {}) {
  const { certification, recommendations, nextReading, flashcards, exams, history, library, levels, goals, goalProgress, evidence, readingLoaded } = model;
  const challenge = attemptHistoryReady && exams.available && !exams.active?.some(({ mode }) => mode === "exam") &&
    [nextReading?.key, ...recommendations.map(({ key }) => key), library?.lastViewed?.key]
      .map(challengeForReference).find(Boolean);
  const planned = new Set([nextReading?.key, ...recommendations.map(({ key }) => key)]);
  return `<div class="study-journey">
    <header class="study-journey-header">
      <p class="study-journey-certification">${e(certification.shortTitle || certification.title || certification.name)} · ${e(certification.code)}</p>
      <h1 tabindex="-1">Minha jornada de estudos</h1>
    </header>
    ${nextActions(certification, recommendations, { nextReading, library, challenge, readingLoaded, readingStatus })}
    ${flashcardPanel(certification, flashcards)}
    <section class="study-journey-section" aria-labelledby="study-journey-progress-title">
      <h2 id="study-journey-progress-title">Progresso de estudos</h2>
      ${domainSummary(evidence, filters.days, attemptHistoryReady)}
      ${performancePanel(certification, levels, exams, history, filters, evidence, evidenceExpanded, historyExpanded)}
      <div class="study-journey-tracking">
        ${goalsPanel(goals, goalProgress, status, goalsRevision, goalsExpanded)}
        ${libraryPanel(certification, library, planned)}
      </div>
    </section>
    <p class="study-journey-note"${storageWarning ? ' role="status"' : ""}>${storageWarning ?
      "O armazenamento da jornada está indisponível. As marcações e metas desta conta ficam nesta aba durante a sessão." :
      syncing ? "O progresso confirmado fica disponível na sua conta. As alterações pendentes ficam neste navegador." :
        "O progresso de estudo fica neste navegador. Limpar os dados do site remove o histórico local."}</p>
  </div>`;
}
