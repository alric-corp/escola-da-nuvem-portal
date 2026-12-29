import { state } from "../state.js";
import { demo, e, heading, icon, plural } from "../ui.js";
import { domainReport } from "../practice-domain-report.js";
import { practiceCertificationForExam, practiceExamById } from "../practice-content.js";
import { practiceBreadcrumbs, practiceCatalogPage, practiceLink, practicePreparationNote } from "../practice-catalog.js";
import { practiceExamPath, practiceModePath } from "../practice-navigation.js";
import { certGuidePage, mountCertGuide } from "../cert-guide-view.js";
import { guideModules } from "../data/cert-guide/index.js";
import { practiceModesPage } from "./practice-modes.js";
import { practiceAttemptKind } from "../practice-shortcuts.js";
import { formatRemaining, practiceOptions, practiceResult, practiceTimeLimits, questionById, remainingSeconds, sameAnswers } from "../practice.js";
import { isOfficialReference } from "../practice-exams/question.js";
import { questionContent } from "../practice-exams/localization.js";

const button = (action, label, kind = "secondary", value = "", extra = "") => `<button type="button" class="button ${kind}" data-practice-action="${action}" data-practice-value="${e(value)}" ${extra}>${label}</button>`;
const sourceLink = (question) => isOfficialReference({ title: "Complemento", url: question.source }) ? `<a class="text-link practice-complement" href="${e(question.source)}" target="_blank" rel="noopener noreferrer">Documentação complementar da questão (abre em nova aba)</a>` : "";
const date = (stamp) => new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo" }).format(stamp);
const clockTime = (stamp) => new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" }).format(stamp);
const hiddenTime = (stamp) => `Tempo oculto. A contagem continua. A tentativa termina às ${clockTime(stamp)} (Brasília).`;
const modeLabel = (attempt) => attempt.mode === "exam" ? "Modo de exame" : "Modo de prática";
const timeLabel = (minutes, standard) => minutes === null ? "Sem limite de tempo"
  : `${minutes.toLocaleString("pt-BR")} minutos${minutes === standard ? " (padrão)" : ""}`;
const examContext = (exam, certification) => [certification.code, exam.title].filter(Boolean).map(e).join(" · ");
const backToExam = () => button("home", "Voltar ao simulado");
const selectedLabel = (attempt, question) => (attempt.answers[question.id] || []).join(" + ") || "Nenhuma alternativa";
const languageLabel = (language) => language === "en" ? "Ver em português" : "Ver em inglês";
const storageWarning = "Seu progresso não pôde ser salvo neste navegador. Mantenha esta página aberta.";

function displayButton(action, label, symbol, attributes = "") {
  return `<button type="button" class="button secondary practice-display-button" id="practice-${action}" data-practice-display="${action}" ${attributes}>${icon(symbol, 17)}<span>${label}</span></button>`;
}

function languageButton(attempt, available) {
  return available || attempt.contentLanguage === "en" ? displayButton("language", languageLabel(attempt.contentLanguage), "globe") : "";
}

function promptText({ prompt, highlights }, showHint) {
  if (!showHint) return e(prompt);
  let cursor = 0, html = "";
  for (const { start, end } of highlights) {
    html += `${e(prompt.slice(cursor, start))}<mark>${e(prompt.slice(start, end))}</mark>`;
    cursor = end;
  }
  return html + e(prompt.slice(cursor));
}

function selectionInstruction(count, lang) {
  if (lang === "en") return count === 1 ? "Select one option." : `Select ${count} options. All must be correct to earn the point.`;
  return count === 1 ? "Selecione uma alternativa." : `Selecione ${count} alternativas. Todas devem estar corretas para pontuar.`;
}

const optionLegend = (id, lang) => lang === "en" ? `Options for question ${id}` : `Alternativas da questão ${id}`;
const unavailableTranslation = (question) => question.locales?.en ? "" :
  '<p class="practice-language-note">A versão em inglês ainda não está disponível para esta questão.</p>';
const questionNote = (content) => content.note ?
  `<p class="practice-content-note" data-practice-question-note lang="${content.lang}">${e(content.note)}</p>` : "";

function confirmation(ui, result) {
  if (!["discard", "finish"].includes(ui.confirm)) return "";
  const discard = ui.confirm === "discard";
  return `<section class="practice-confirm" aria-labelledby="practice-confirm-title"><h2 id="practice-confirm-title" tabindex="-1">${discard ? "Descartar esta tentativa?" : "Concluir a tentativa?"}</h2><p>${discard ? "As respostas desta tentativa serão descartadas. Seu histórico de tentativas concluídas será preservado." : `${result.unanswered} de ${result.total} questões estão sem uma resposta completa. Questões incompletas contam como erro; não há crédito parcial.`}</p><div class="practice-actions">${button(discard ? "discard" : "finish", discard ? "Descartar tentativa" : "Concluir e ver resultado", "primary")}${button("cancel", "Continuar respondendo")}</div></section>`;
}
function remaining(ui, attempt) {
  return formatRemaining(remainingSeconds(attempt, attempt.syncVersion ? ui.sync?.now() : Date.now()));
}

function resumeActions(ui, active) {
  const exam = ui.route.exam;
  if (active.length > 1) return `<section class="practice-section" aria-labelledby="practice-resume-title"><h2 id="practice-resume-title">Escolha uma tentativa para continuar</h2>
    <ol class="practice-history">${active.map((attempt, index) => `<li><div><strong>${attemptLabel(attempt, exam)}</strong><span>Questão ${attempt.index + 1} de ${attempt.questionIds.length}${attempt.deadline ? ` · até ${date(attempt.deadline)}` : ""}${attempt.localOnly ? " · Neste navegador" : ""}</span></div>
    ${button("resume", `Continuar tentativa ${index + 1}`, "primary", attempt.id)}</li>`).join("")}</ol></section>`;
  const attempt = active[0];
  if (!attempt) return `<div class="practice-launch">${button("setup", ui.model.history.length ? "Refazer simulado" : "Iniciar simulado", "primary")}</div>`;
  const time = attempt.deadline ? attempt.timerVisible === false ? hiddenTime(attempt.deadline) : `${remaining(ui, attempt)} restantes` : "";
  const resumeValue = ui.sync ? attempt.id : "";
  return `<section class="practice-resume" aria-labelledby="practice-resume-title"><div><h2 id="practice-resume-title">Você tem uma tentativa em andamento</h2><p>${attemptLabel(attempt, exam)} · ${practiceResult(attempt).answered} de ${attempt.questionIds.length} questões respondidas${time ? ` · ${time}` : ""}${attempt.localOnly ? " · Neste navegador" : ""}.</p></div>
    <div class="practice-actions">${button("resume", "Continuar simulado", "primary", resumeValue)}${!attempt.transitionPending ? button("request-discard", "Descartar tentativa", "secondary", resumeValue) : ""}</div></section>${confirmation(ui, practiceResult(attempt))}`;
}

function attemptLabel(attempt, exam) {
  const { label, examConditions } = practiceAttemptKind(attempt, exam);
  return e(label) + (examConditions ? ' · <strong class="practice-exam-conditions">Condições de prova</strong>' : "");
}

function examPage(ui) {
  const active = ui.model.activeAttempts || (ui.model.current && !ui.model.current.completedAt ? [ui.model.current] : []);
  const { exam, certification, level } = ui.route, { domains } = certification, questions = exam.questions;
  const guide = certification.guideUrl && isOfficialReference({ title: certification.title, url: certification.guideUrl });
  return `${heading([certification.code, level.title].filter(Boolean).map(e).join(" · "), e(exam.title), e(exam.description))}
    <dl class="practice-facts"><div><dt>Questões neste simulado</dt><dd>${questions.length} <span>questões</span></dd></div><div><dt>Conteúdo</dt><dd>${new Set(questions.map(({ domain }) => domain)).size} <span>domínios</span></dd></div><div><dt>Tempo padrão</dt><dd>${exam.minutes} <span>minutos</span></dd></div></dl>
    ${resumeActions(ui, active)}
    ${ui.waitingStart?.map(({ command }) => `<p class="practice-content-note">Uma nova tentativa aguarda confirmação. ${button("wait-for-attempt", "Ver início pendente", "secondary", command.id)}</p>`).join("") || ""}
    <section class="practice-section" aria-labelledby="practice-domains-title"><h2 id="practice-domains-title">O que você vai praticar</h2><ul class="practice-domains">${domains.map((domain) => `<li><div><strong>${e(domain.title)}</strong><span>${questions.filter((question) => question.domain === domain.id).length} questões no banco</span></div>${Number.isFinite(domain.weight) ? `<span>${domain.weight}% <small>do exame oficial</small></span>` : ""}</li>`).join("")}</ul>${guide ? `<a class="text-link" href="${e(certification.guideUrl)}" target="_blank" rel="noopener noreferrer">Ver guia oficial ${e(certification.code)} (abre em nova aba)</a>` : ""}</section>
    <section class="practice-section" aria-labelledby="practice-history-title"><h2 id="practice-history-title">Suas tentativas</h2>${ui.model.history.length ? `<ol class="practice-history">${ui.model.history.map((attempt) => {
      const result = practiceResult(attempt);
      return `<li><div><strong>${attemptLabel(attempt, exam)}</strong><span>${result.correct}/${result.total} acertos (${result.percent}%) ·
        ${date(attempt.completedAt)} · Brasília${attempt.timedOut ? " · Tempo encerrado" : ""}</span></div>
        ${button("open-result", "Ver resultado", "secondary", attempt.id)}</li>`;
    }).join("")}</ol>` : `<p>Suas tentativas concluídas aparecerão aqui, com o resultado por domínio e as questões para revisar.</p>`}<p class="practice-storage">${demo ? "Na demonstração, o progresso fica apenas na memória desta página." : ui.sync ? "As tentativas confirmadas fazem parte do histórico desta conta." : "Até 20 tentativas são salvas neste navegador para esta conta."}</p></section>`;
}
function setupDetails(ui) {
  const { exam } = ui.route, { setup } = ui;
  const [standard, extended, doubled] = practiceTimeLimits(exam.id);
  const minutes = !setup.extended ? standard : setup.time === "none" ? null : Number(setup.time);
  const questionIds = setup.questionIds ?? exam.questions.map(({ id }) => id);
  const count = questionIds.length;
  const { examConditions } = practiceAttemptKind({ examId: exam.id, questionIds, mode: setup.mode, timeLimitMinutes: minutes }, exam);
  const timerVisible = minutes !== null && setup.timerVisible;
  const help = minutes === null ? "Sem limite de tempo. O cronômetro fica indisponível." :
    `Ocultar mantém a contagem e o prazo. Se começar agora, a previsão de término é às ${clockTime((ui.sync?.now() ?? Date.now()) + minutes * 60_000)} (Brasília). Você pode mostrar o relógio durante a tentativa.`;
  const summary = `${count} questões · ${modeLabel(setup)} · ${timeLabel(minutes, standard)}${examConditions ?
    " · Condições de prova" : setup.questionIds ? "" : " · Condições adaptadas"}`;
  return { setup, minutes, standard, extended, doubled, count, timerVisible, help, summary };
}

function setupPage(ui, history) {
  const { exam, certification, level } = ui.route;
  const { setup, minutes, standard, extended, doubled, count, timerVisible, help, summary } = setupDetails(ui);
  if (setup.preset) return `${heading(examContext(exam, certification), "Iniciar tentativa", "", backToExam())}
    <p class="practice-setup-summary">${count} questões · ${modeLabel(setup)} · ${timeLabel(minutes, standard)}</p>
    <div class="practice-actions">${button("start", "Tentar iniciar novamente", "primary")}
      ${button("start-local", "Iniciar neste navegador")}</div>`;
  return `${heading(examContext(exam, certification), "Escolha seu modo de teste", setup.questionIds ? `Repita as ${setup.questionIds.length} questões que precisam de revisão.` : e(level.description), backToExam())}
    <form id="practice-setup" class="practice-setup">
      ${practicePreparationNote(certification, history)}
      <fieldset class="practice-mode-picker"><legend>Modo de teste</legend><div class="practice-modes">${[
        ["study", "Modo de prática", "Responda às questões e consulte as explicações após confirmar cada resposta."],
        ["exam", "Modo de exame", "Responda às questões e consulte o resultado e as explicações ao finalizar."],
      ].map(([mode, title, description]) => `<label class="practice-mode-choice" for="practice-mode-${mode}"><input type="radio" id="practice-mode-${mode}" name="mode" value="${mode}" data-practice-setting="mode" aria-describedby="practice-mode-${mode}-description"${setup.mode === mode ? " checked" : ""}><span class="practice-mode-copy"><strong>${title}</strong><span id="practice-mode-${mode}-description">${description}</span></span></label>`).join("")}</div></fieldset>
      <fieldset class="practice-time-settings"><legend>Limite de tempo</legend><p class="practice-time-limit">${timeLabel(minutes, standard)}</p>
        <label class="practice-time-switch" for="practice-extend"><span>Estender tempo</span><input type="checkbox" role="switch" id="practice-extend" name="extended" data-practice-setting="extended" aria-controls="practice-time-options" aria-checked="${setup.extended}"${setup.extended ? " checked" : ""}></label>
        <div id="practice-time-options" class="practice-time-options"${setup.extended ? "" : " hidden"}>${[
          [String(extended), `1,5× o tempo (${extended.toLocaleString("pt-BR")} min)`],
          [String(doubled), `2× o tempo (${doubled.toLocaleString("pt-BR")} min)`], ["none", "Sem limite de tempo"],
        ].map(([time, label]) => `<label class="practice-time-option" for="practice-time-${time}"><input id="practice-time-${time}" type="radio" name="time" value="${time}" data-practice-setting="time"${setup.time === time ? " checked" : ""}${setup.extended ? "" : " disabled"}><span>${label}</span></label>`).join("")}</div>
        <label class="practice-time-switch" for="practice-setup-timer">
          <span>Mostrar o tempo restante</span>
          <input id="practice-setup-timer" type="checkbox" role="switch" data-practice-setting="setupTimer"
            aria-describedby="practice-setup-timer-help" aria-checked="${timerVisible}"${timerVisible ? " checked" : ""}${minutes === null ? " disabled" : ""}>
        </label>
        <p class="practice-time-help" id="practice-setup-timer-help">${e(help)}</p>
      </fieldset>
      <label id="practice-shuffle-setting" class="practice-checkbox"${setup.mode === "study" ? "" : " hidden"}>
        <input id="practice-shuffle" type="checkbox" data-practice-setting="shuffle"${setup.shuffle ? " checked" : ""}> Embaralhar questões
      </label>
      ${setup.questionIds ? "" : `<p>Para menos questões, use o ${practiceLink(practiceModePath(certification.id, "quick"), "Treino rápido")}.</p>`}
      <p class="practice-setup-summary" role="status">${e(summary)}</p>
      ${button("start", setup.mode === "exam" ? "Iniciar exame" : "Iniciar prática", "primary", "", `${count ? "" : "disabled "}${ui.sync ? "data-practice-sync-start" : ""}`)}
      ${ui.sync ? `<p>Você também pode começar uma tentativa local e sincronizá-la quando a conexão voltar.</p>
        ${button("start-local", "Iniciar neste navegador", "secondary", "", count ? "" : "disabled")}` : ""}
    </form>`;
}
export function updatePracticeSetup(page, ui) {
  const form = page?.querySelector("#practice-setup");
  if (!form) return false;
  const { setup, minutes, standard, timerVisible, help, summary } = setupDetails(ui);
  const extend = form.querySelector("#practice-extend");
  extend.checked = setup.extended;
  extend.setAttribute("aria-checked", setup.extended);
  form.querySelector("#practice-time-options").hidden = !setup.extended;
  for (const option of form.querySelectorAll('[name="time"]')) {
    option.disabled = !setup.extended;
    option.checked = option.value === setup.time;
  }
  for (const option of form.querySelectorAll('[name="mode"]')) option.checked = option.value === setup.mode;
  const timer = form.querySelector("#practice-setup-timer");
  timer.disabled = minutes === null;
  timer.checked = timerVisible;
  timer.setAttribute("aria-checked", timerVisible);
  form.querySelector("#practice-shuffle-setting").hidden = setup.mode !== "study";
  form.querySelector("#practice-shuffle").checked = setup.shuffle;
  form.querySelector(".practice-time-limit").textContent = timeLabel(minutes, standard);
  form.querySelector("#practice-setup-timer-help").textContent = help;
  form.querySelector(".practice-setup-summary").textContent = summary;
  form.querySelector('[data-practice-action="start"]').textContent = setup.mode === "exam" ? "Iniciar exame" : "Iniciar prática";
  return true;
}

function answerSummary(attempt, question) {
  return `<p class="practice-answer-summary">Sua resposta: <strong>${e(selectedLabel(attempt, question))}</strong> · Gabarito: <strong>${e(question.correct.join(" + "))}</strong></p>`;
}
const officialReferences = (option) => Array.isArray(option.references) ? option.references.filter(isOfficialReference) : [];
function referenceCaption(reference, lang) {
  return lang === "en" && typeof reference.titleEn === "string" && reference.titleEn.trim() ?
    { lang, text: reference.titleEn } : { lang: "pt-BR", text: reference.title };
}
function optionReferences(option, lang) {
  const references = officialReferences(option);
  return references.length ? `<ul class="practice-option-references">${references.map((reference) => {
    const caption = referenceCaption(reference, lang);
    return `<li><a class="text-link" href="${e(reference.url)}" target="_blank" rel="noopener noreferrer">Documentação: <span data-practice-reference-title lang="${caption.lang}">${e(caption.text)}</span><span class="sr-only"> (abre em nova aba)</span></a></li>`;
  }).join("")}</ul>` : `<p class="practice-reference-missing">Referência específica indisponível para esta alternativa.</p>`;
}
function optionContent(option, content) {
  const [text, explanation] = content.options?.[option.id] ?? [option.text, option.explanation];
  return { text, explanation: explanation || (content.lang === "en" ? "Explanation unavailable for this option." : "Explicação indisponível para esta alternativa.") };
}
export function alternativeCard(question, option, selected, { graded = false, interactive = false, disabled = false, content = questionContent(question) } = {}) {
  const chosen = selected.includes(option.id), correct = question.correct.includes(option.id);
  const stateClass = !graded ? "" : correct ? " is-correct" : chosen ? " is-incorrect" : "";
  const status = !graded ? "" : correct ? chosen ? "✓ Sua escolha · Correta" : "✓ Resposta correta · Não selecionada" : chosen ? "× Sua escolha · Incorreta" : "— Não selecionada";
  const words = optionContent(option, content);
  const text = `<span lang="${content.lang}" data-practice-option-label><strong>${e(option.id)}.</strong> <span data-practice-option-text>${e(words.text)}</span></span>`;
  return `<article class="practice-option${chosen ? " is-selected" : ""}${stateClass}" data-option-key="${e(option.key || option.id)}" data-practice-option-id="${e(option.id)}"${graded && interactive ? ` id="practice-option-reason-${e(option.id)}" aria-label="Explicação da alternativa ${e(option.id)}"` : ""}>${interactive ? `<label class="practice-option-label" for="practice-option-${e(option.id)}"><input id="practice-option-${e(option.id)}" type="${question.correct.length > 1 ? "checkbox" : "radio"}" name="practice-answer" value="${e(option.id)}" data-practice-option="${e(option.id)}"${chosen ? " checked" : ""}${disabled ? " disabled" : ""}>${text}</label>` : `<div class="practice-option-label">${text}</div>`}
    ${graded ? `<div class="practice-option-feedback"><p class="practice-option-status">${status}</p><p data-practice-option-explanation lang="${content.lang}">${e(words.explanation)}</p>${optionReferences(option, content.lang)}</div>` : ""}</article>`;
}
function explanations(attempt, question, content, nextError) {
  const selected = attempt.answers[question.id] || [];
  return `<dl class="practice-answer-summary">
    <div><dt>Sua resposta</dt><dd>${e(selectedLabel(attempt, question))}</dd></div>
    <div><dt>Resposta correta</dt><dd>${e(question.correct.join(" + "))}</dd></div>
  </dl>
  <div class="practice-review-heading">
    <h3>Explicação das alternativas</h3>
    ${nextError === undefined ? "" : resultLink(`practice-review-item-${nextError}`, "Próxima incorreta")}
  </div>
  ${practiceOptions(attempt, question).map((option) => alternativeCard(question, option, selected, { graded: true, content })).join("")}
  ${questionNote(content)}${sourceLink(question)}`;
}

function setLocalizedText(node, text, lang) {
  if (!node) return;
  node.textContent = text;
  node.lang = lang;
}

function updateQuestionLanguage(root, question, content, showHint) {
  const prompt = root.querySelector("[data-practice-prompt]");
  prompt.lang = content.lang;
  prompt.innerHTML = promptText(content, showHint);
  setLocalizedText(root.querySelector("#practice-selection-hint"), selectionInstruction(question.correct.length, content.lang), content.lang);
  setLocalizedText(root.querySelector("[data-practice-option-legend]"), optionLegend(question.id, content.lang), content.lang);
  setLocalizedText(root.querySelector("[data-practice-question-note]"), content.note, content.lang);
  for (const card of root.querySelectorAll("[data-practice-option-id]")) {
    const option = question.options.find(({ id }) => id === card.dataset.practiceOptionId);
    const words = optionContent(option, content);
    card.querySelector("[data-practice-option-label]").lang = content.lang;
    card.querySelector("[data-practice-option-text]").textContent = words.text;
    setLocalizedText(card.querySelector("[data-practice-option-explanation]"), words.explanation, content.lang);
    const references = officialReferences(option);
    card.querySelectorAll("[data-practice-reference-title]").forEach((node, index) => {
      const caption = referenceCaption(references[index], content.lang);
      setLocalizedText(node, caption.text, caption.lang);
    });
  }
}

// Atualiza o texto mantendo os controles, os detalhes abertos e o foco na mesma página.
export function updatePracticeContent(button, { attempt, question, showHint, storageError }) {
  const root = button.closest("[data-practice-item]");
  if (button.dataset.practiceDisplay === "hint") {
    root.querySelector("[data-practice-prompt]").innerHTML = promptText(questionContent(question, attempt.contentLanguage), showHint);
    button.setAttribute("aria-pressed", String(showHint));
    return;
  }
  button.querySelector("span").textContent = languageLabel(attempt.contentLanguage);
  button.closest(".practice-page").querySelector("[data-practice-storage-warning]").hidden = !storageError;
  if (question) {
    updateQuestionLanguage(root, question, questionContent(question, attempt.contentLanguage), showHint);
  } else {
    for (const detail of button.closest(".practice-section").querySelectorAll("[data-practice-item]")) {
      const item = questionById(Number(detail.dataset.practiceItem), attempt.examId);
      updateQuestionLanguage(detail, item, questionContent(item, attempt.contentLanguage), false);
    }
  }
}
function attemptHeader(ui, attempt, result) {
  const { exam, certification } = ui.route;
  return `<header class="practice-attempt-header">
    <div class="practice-attempt-heading">
      <div><p class="practice-attempt-context">${examContext(exam, certification)} · ${attemptLabel(attempt, exam)}</p>
        <h1 tabindex="-1">Questão ${attempt.index + 1} de ${result.total}</h1></div>
      ${attempt.deadline ? `<div class="practice-time-display">
        <p class="practice-timer" id="practice-clock-region"${attempt.timerVisible === false ? " hidden" : ""}>
          <span class="sr-only">Tempo restante</span>${icon("clock", 16)}<strong id="practice-clock" role="timer" aria-live="off">${remaining(ui, attempt)}</strong>
        </p>
        <label class="practice-time-switch" for="practice-show-time"><span>Mostrar tempo</span><input id="practice-show-time" type="checkbox" role="switch" data-practice-setting="timerVisible" aria-controls="practice-clock-region" aria-checked="${attempt.timerVisible !== false}"${attempt.timerVisible !== false ? " checked" : ""}></label>
        <p id="practice-time-hidden" role="status"${attempt.timerVisible !== false ? " hidden" : ""}>${e(hiddenTime(attempt.deadline))}</p>
      </div>` : '<p class="practice-attempt-context">Sem limite de tempo</p>'}
    </div>
    <progress class="practice-progress" max="${result.total}" value="${result.answered}" aria-label="Questões com resposta completa">${result.answered} de ${result.total}</progress>
    <div class="practice-attempt-actions">
      ${backToExam()}${button("request-finish", "Revisar e concluir tentativa")}
    </div>
  </header>`;
}

function questionActions(index, total, confirm, complete) {
  const forwardKind = confirm ? "secondary" : "primary";
  return `<div class="practice-navigation${confirm ? " practice-navigation-with-confirm" : ""}">
    ${confirm ? button("check", "Confirmar resposta", "primary", "", `id="practice-check-answer"${complete ? "" : " disabled"}`) : ""}
    ${button("jump", "Questão anterior", "secondary", index - 1, index ? "" : "disabled")}
    ${index + 1 < total ? button("jump", "Próxima questão", forwardKind, index + 1, "data-practice-forward") :
      button("request-finish", "Revisar e concluir", forwardKind, "", "data-practice-forward")}
  </div>`;
}

function attemptPage(ui, learning, review) {
  const attempt = ui.model.current;
  const breadcrumbs = practiceBreadcrumbs(ui.route, "Tentativa");
  if (!attempt) return breadcrumbs + examPage(ui);
  if (attempt.completedAt) return breadcrumbs + resultPage(ui, attempt, learning, review);
  if (attempt.transitionPending) {
    const message = { import: "Aguardando a confirmação da importação.", finalize: "Aguardando o resultado do servidor.",
      expire: "O tempo terminou. Aguardando o resultado do servidor.", discard: "Aguardando a confirmação do descarte." };
    return `${breadcrumbs}${heading(examContext(ui.route.exam, ui.route.certification), "Tentativa pendente", "", backToExam())}
      <p role="status" data-practice-sync-wait>${message[attempt.transitionPending]}</p>`;
  }
  if (!attempt.localOnly && ui.conflicts?.some(({ command }) => command.id === attempt.id))
    return `${breadcrumbs}${heading(examContext(ui.route.exam, ui.route.certification), "Tentativa com alterações divergentes", "", backToExam())}`;
  const { certification } = ui.route;
  const question = questionById(attempt.questionIds[attempt.index], attempt.examId), selected = attempt.answers[question.id] || [];
  const content = questionContent(question, attempt.contentLanguage);
  const domain = certification.domains.find(({ id }) => id === question.domain);
  const checked = attempt.checked.includes(question.id), flagged = attempt.flagged.includes(question.id);
  const canHint = attempt.mode === "study" && content.highlights.length > 0;
  const showHint = canHint && ui.showHint;
  const result = practiceResult(attempt), index = attempt.index;
  const correct = checked && sameAnswers(question, selected);
  const explanationOption = selected.find((id) => !question.correct.includes(id)) ?? question.correct[0];
  const navigation = questionActions(index, result.total, attempt.mode === "study" && !checked, selected.length === question.correct.length);
  return `${attemptHeader(ui, attempt, result)}
    ${attempt.localOnly ? `<div class="practice-content-note"><p>Tentativa neste navegador.</p>
      ${button("sync-local-attempt", "Sincronizar esta tentativa")}</div>` : ""}
    ${confirmation(ui, result)}
    <section class="practice-question" aria-labelledby="practice-question-title" data-practice-item="${question.id}">
      <div class="practice-question-controls">
        ${canHint ? displayButton("hint", "Dica", "bulb", `aria-pressed="${showHint}" aria-controls="practice-question-title"`) : ""}
        ${languageButton(attempt, !!question.locales?.en)}
        ${button("flag", `${icon("flag", 17)}<span>${flagged ? "Marcada" : "Marcar"}</span>`, "secondary", "",
          `aria-pressed="${flagged}" aria-label="${flagged ? "Marcada para revisar" : "Marcar para revisar"}"`)}
      </div>
      ${attempt.mode === "study" && domain ? `<p class="practice-question-context">${e(domain.title)}</p>` : ""}
      <h2 id="practice-question-title" tabindex="-1" data-practice-prompt lang="${content.lang}">${promptText(content, showHint)}</h2>
      ${unavailableTranslation(question)}
      ${checked ? `<section id="practice-explanation" class="practice-feedback ${correct ? "is-correct" : "is-incorrect"}" tabindex="-1" aria-labelledby="practice-feedback-title">
        <h3 id="practice-feedback-title"><span aria-hidden="true">${correct ? "✓" : "×"}</span> ${correct ? "Resposta correta" : "Resposta incorreta"}</h3>
        ${answerSummary(attempt, question)}
        <a class="text-link practice-feedback-link" href="#practice-option-reason-${e(explanationOption)}" data-practice-review-section>${correct ? "Ler a explicação" : "Entender o erro"}</a>
        ${navigation}</section>` : ""}
      <fieldset class="practice-options"${checked ? "" : ' aria-describedby="practice-selection-hint"'}>
        <legend class="sr-only" data-practice-option-legend lang="${content.lang}">${optionLegend(question.id, content.lang)}</legend>
        ${checked ? "" : `<p id="practice-selection-hint" lang="${content.lang}">${selectionInstruction(question.correct.length, content.lang)}</p>`}
        ${practiceOptions(attempt, question).map((option) => alternativeCard(question, option, selected, { content, graded: checked, interactive: true,
          disabled: checked || (question.correct.length > 1 && selected.length === question.correct.length && !selected.includes(option.id)) })).join("")}
      </fieldset>
      ${checked ? questionNote(content) + sourceLink(question) : navigation}
      ${checked ? `<div class="practice-after-explanation">${index + 1 < result.total ?
        button("jump", "Ir para a próxima questão", "secondary", index + 1) : button("request-finish", "Ir para a conclusão")}</div>
        ${questionLearning(attempt, question.id, learning)}` : ""}
    </section>
    <section class="practice-section" aria-labelledby="practice-map-title"><h2 id="practice-map-title">Navegar pelas questões</h2><p>Respondida · Marcada para revisar · Sem resposta completa</p><div class="practice-map">${attempt.questionIds.map((id, itemIndex) => { const item = questionById(id, attempt.examId), answered = (attempt.answers[id] || []).length === item.correct.length, marked = attempt.flagged.includes(id); return `<button type="button" class="practice-map-item${answered ? " is-answered" : ""}${marked ? " is-flagged" : ""}" data-practice-action="jump" data-practice-value="${itemIndex}"${itemIndex === index ? ' aria-current="step"' : ""} aria-label="Questão ${itemIndex + 1}, ${answered ? "respondida" : "sem resposta completa"}${marked ? ", marcada para revisar" : ""}">${itemIndex + 1}<span aria-hidden="true">${marked ? "★" : answered ? "✓" : "·"}</span></button>`; }).join("")}</div></section>
    <div class="practice-attempt-path">${breadcrumbs}</div>`;
}
function questionLearning(attempt, id, learning) {
  return `<div data-learning-question="${id}">${learning?.renderQuestionLearning(attempt, id) || ""}</div>`;
}

function resultSummary(attempt, result, certification) {
  const { correct, total, answered, unanswered } = result;
  // O total de incorretas inclui as incompletas. Só separe os grupos quando os totais permitirem.
  const errors = answered - correct;
  const answeredPercent = answered && errors >= 0 ? Math.round(correct / answered * 100) : null;
  const counts = [
    ["Total de questões", total], ["Respostas completas", answered],
    ["Respostas corretas", correct], ["Respostas completas incorretas", errors >= 0 ? errors : "Indisponível"],
    ["Questões sem resposta completa", unanswered],
  ];
  return `<section class="practice-result" aria-labelledby="practice-result-title">
    <h2 id="practice-result-title" tabindex="-1">${correct} de ${total} questões corretas</h2>
    ${attempt.timedOut ? "<p>O tempo do simulado terminou e a tentativa foi concluída automaticamente.</p>" : ""}
    <dl class="practice-result-rates practice-result-total">
      <dt>Resultado sobre o total</dt><dd class="practice-score">${result.percent}%</dd>
    </dl>
    <progress class="practice-progress" max="${total}" value="${correct}" aria-label="Acertos sobre o total" aria-valuetext="${correct} de ${total}"></progress>
    <p class="practice-result-overview">
      <span><strong>${answered}</strong> ${answered === 1 ? "respondida" : "respondidas"}</span>
      <span><strong>${errors >= 0 ? errors : "—"}</strong> ${errors === 1 ? "erro" : "erros"}</span>
      <span><strong>${unanswered}</strong> ${unanswered === 1 ? "incompleta" : "incompletas"}</span>
    </p>
    <dl class="practice-result-rates">
      <dt>Entre as respondidas${answeredPercent === null ? "" : ` (${correct} de ${answered})`}</dt>
      <dd>${errors < 0 ? "Dados inconsistentes." : answeredPercent === null ? "Sem respostas completas para calcular." : `${answeredPercent}%`}</dd>
    </dl>
    <details class="practice-result-details"><summary>Contagem de respostas</summary>
      <dl class="practice-result-counts">${counts.map(([label, count]) => `<div><dt>${label}</dt><dd>${count}</dd></div>`).join("")}</dl>
      <p class="practice-score-note">Questões incompletas não pontuam. O aproveitamento entre as respondidas considera só respostas completas.${certification.scoreNote ? ` ${e(certification.scoreNote)}` : ""}</p>
    </details>
  </section>`;
}

const resultLink = (id, label, style = "text-link") =>
  `<a class="${style}" href="#${id}" data-practice-review-section>${label}</a>`;

function reviewQuestion(attempt, result, id, neighboring, learning, review) {
  const question = questionById(id, attempt.examId), content = questionContent(question, attempt.contentLanguage);
  const correct = !result.wrongIds.includes(id);
  const complete = (attempt.answers[id] || []).length === question.correct.length;
  const position = attempt.questionIds.indexOf(id);
  const nextError = attempt.questionIds.slice(position + 1).find((other) => result.wrongIds.includes(other) &&
    attempt.answers[other]?.length === questionById(other, attempt.examId).correct.length);
  const mismatch = attempt.remoteResult && correct !== sameAnswers(question, attempt.answers[id]);
  const extraOpen = review?.openSupports?.has(id);
  const study = !review.showStudy ? "" : correct || !complete ? questionLearning(attempt, id, learning)
    : review.guidance !== "ready" ? ""
    : `<div data-learning-question="${id}" data-learning-recovery="${extraOpen ? "open" : "closed"}">${learning?.renderQuestionRecovery(attempt, id, extraOpen) || ""}</div>`;
  const nextLink = (target, label) => target === undefined ? "" : resultLink(`practice-review-item-${target}`, label, "button secondary");
  const [previous, next] = neighboring;
  return `<details data-practice-item="${id}"${review?.openQuestions?.has(id) ? " open" : ""}>
    <summary id="practice-review-item-${id}">
      <span><span class="practice-review-caption">Questão ${position + 1} · ${correct ? "Correta" : complete ? "Incorreta" : "Sem resposta completa"}</span>
        <span class="practice-review-prompt" data-practice-prompt lang="${content.lang}">${e(content.prompt)}</span></span>
    </summary>
    <div class="practice-review-body">
      ${mismatch ? '<p class="practice-content-note">O resultado salvo desta questão difere da resposta neste navegador. A explicação abaixo usa a seleção local.</p>' : ""}
      ${unavailableTranslation(question)}${explanations(attempt, question, content, nextError)}${study}
      <nav class="practice-review-neighbors" aria-label="Navegação da revisão">
        ${nextLink(previous, "Revisar questão anterior")}
        ${resultLink("practice-review-title", "Voltar aos filtros")}
        ${nextLink(next, "Revisar próxima questão")}
      </nav>
    </div>
  </details>`;
}

const domainStates = {
  not_evaluated: "Não avaliado. Nenhuma questão deste domínio entrou nesta tentativa.",
  insufficient_evidence: "Evidência insuficiente. Este domínio teve poucas questões para aplicar o critério do portal.",
  meets: "Atende ao critério do portal.",
  needs_improvement: "Precisa melhorar.",
};
// Seção «Desempenho por domínio»: peso oficial, distribuição real das questões e aproveitamento ficam em campos separados.
export function domainReportSection(report, attempt, learning, showStudy = true) {
  const { overall } = report;
  const classificationNotice = {
    unconfirmed: "A classificação aguarda a confirmação do resultado.",
    unavailable: "Classificação indisponível. Não foi possível confirmar a associação das questões aos domínios.",
  }[report.classification];
  // Erros e «sem resposta completa» só se separam quando a divisão local fecha com os totais do resultado (que pode ser o do servidor).
  // Sem fechar, o domínio mostra só o total de erros e sem resposta completa, nunca um número negativo.
  const known = report.domains.reduce((sum, { unanswered }) => sum + (unanswered ?? 0), 0);
  const closes = report.domains.some(({ unanswered }) => unanswered === null) ? known <= overall.unanswered : known === overall.unanswered;
  const highlights = (state, label) => {
    const domains = report.domains.filter((domain) => domain.state === state);
    return domains.length ? `<div><strong>${label}</strong>
      ${domains.map((domain) => resultLink(`practice-domain-${e(domain.id)}`, e(domain.title))).join("")}</div>` : "";
  };
  const rows = report.domains.map((domain) => {
    const evaluated = domain.total > 0;
    const split = closes && domain.unanswered !== null && domain.unanswered <= domain.incorrect;
    const wrong = split ? domain.incorrect - domain.unanswered : domain.incorrect;
    const facts = [
      ["Peso oficial no exame", `${domain.weight}%`],
      ["Questões nesta tentativa", evaluated ? `${domain.total}${domain.share === null ? "" : ` (${domain.share}% da tentativa)`}` : "0"],
      ...(evaluated ? [["Acertos", `${domain.correct} de ${domain.total}`], [split ? "Erros" : "Erros e sem resposta completa", wrong],
        ...(!split ? [] : [["Sem resposta completa", domain.unanswered]]), ["Aproveitamento no domínio", `${domain.percent}%`]] : []),
    ];
    const status = domainStates[domain.state];
    return `<li class="practice-domain-report-item" data-domain-id="${e(domain.id)}" data-domain-state="${e(domain.state)}">
      <h3 id="practice-domain-${e(domain.id)}">${e(domain.title)}</h3>
      ${status ? `<p class="practice-domain-report-state">${status}</p>` : ""}
      ${evaluated ? `<progress class="practice-progress" max="${domain.total}" value="${domain.correct}" aria-label="Acertos em ${e(domain.title)}" aria-valuetext="${domain.correct} de ${domain.total}"></progress>` : ""}
      <dl class="practice-domain-report-facts">${facts.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join("")}</dl>
      ${showStudy && report.classification !== "unavailable" && wrong > 0 && split ?
        `<div class="practice-domain-report-study-mount" data-learning-domain="${e(domain.id)}">${learning?.renderDomainRecommendations(attempt, domain.id) || ""}</div>` : ""}
    </li>`;
  }).join("");
  return `<section class="practice-section practice-domain-report" aria-labelledby="practice-breakdown-title">
    <h2 id="practice-breakdown-title">Desempenho por domínio</h2>
    <p class="practice-domain-report-overall">Aproveitamento geral: <strong>${overall.percent}%</strong> · ${e(plural(overall.correct, "acerto", "acertos"))} · ${e(plural(overall.incorrect, "erro ou questão sem resposta completa", "erros ou questões sem resposta completa"))}.</p>
    <div class="practice-domain-highlights">${highlights("meets", "Pontos fortes")}${highlights("needs_improvement", "Para reforçar")}</div>
    <p class="practice-domain-report-note">${classificationNotice || (report.criteria.classified ?
      `O critério do portal exige ${report.criteria.meetsPercent}% de aproveitamento e pelo menos ${report.criteria.minEvaluated} questões avaliadas no domínio. Vale a proporção exata de acertos.` : "")}
      O peso oficial não altera seu resultado. Este resumo não é um relatório oficial da AWS e não indica aprovação.</p>
    <ul class="practice-breakdown practice-domain-report-list">${rows}</ul>
  </section>`;
}

// Os vínculos editoriais partem das escolhas locais. O motor pode usar o resultado
// remoto ou recorrer ao local se ele for inválido, por isso conferimos o registro bruto.
function matchesSavedResult(attempt, exam) {
  if (attempt.bankVersion != null && attempt.bankVersion !== exam.bankId) return false;
  const saved = attempt.remoteResult;
  if (saved == null) return true;
  const local = practiceResult({ ...attempt, remoteResult: null });
  return ["total", "answered", "unanswered", "correct", "incorrect", "percent"].every((key) => saved[key] === local[key]) &&
    Array.isArray(saved.wrongIds) && saved.wrongIds.length === local.wrongIds.length &&
    local.wrongIds.every((id) => saved.wrongIds.includes(id)) &&
    Array.isArray(saved.domains) && saved.domains.length === local.domains.length &&
    local.domains.every(({ id, total, correct, percent }) => {
      const domain = saved.domains.find((row) => row?.id === id);
      return domain?.total === total && domain.correct === correct && domain.percent === percent;
    });
}

function resultPage(ui, supplied, learning, review, returnToJourney = false) {
  const attempt = supplied || ui.model.history.find(({ id }) => id === ui.reviewId) || ui.model.current;
  if (!attempt?.completedAt) return examPage(ui);
  const exam = practiceExamById(attempt.examId), certification = practiceCertificationForExam(attempt.examId);
  const result = practiceResult(attempt), ids = ui.filter === "all" ? attempt.questionIds : result.wrongIds;
  const confirmedRecord = ui.sync?.record("attempt", attempt.id);
  // A proteção da revisão durante um exame não confirma a lista do histórico.
  const confirmed = !ui.sync || Boolean(ui.sync.hasLoaded("attempt") && confirmedRecord?.data?.result &&
    confirmedRecord.version === attempt.syncVersion &&
    confirmedRecord.data.completedAt === attempt.completedAt && ["completed", "expired"].includes(confirmedRecord.data.status));
  const { complete, type } = practiceAttemptKind(attempt, exam);
  const headingTitle = complete ? "Resultado do simulado completo" : type === "training" ? "Resultado do treino" : "Resultado da tentativa";
  const activeExam = review?.guidance === "exam";
  const showStudy = !activeExam && matchesSavedResult(attempt, exam);
  const notice = activeExam ? "A revisão e os apoios ficam disponíveis após o término do exame em andamento." :
    !showStudy ? "As respostas disponíveis não coincidem com o resultado. Consulte a revisão comentada." :
    review?.guidance === "history" && result.answered > result.correct ?
      "Os apoios individuais para respostas incorretas aparecem quando o histórico de simulados for confirmado." : "";
  const report = domainReport(result, certification, attempt, { confirmed: confirmed && review?.guidance !== "history" });
  return `${heading(examContext(exam, certification), headingTitle, `${attemptLabel(attempt, exam)} · ${date(attempt.completedAt)} (Brasília)`)}
    <div class="practice-result-header">
      ${resultSummary(attempt, result, certification)}
      <section class="practice-section practice-result-next" aria-labelledby="practice-result-next-title">
        <h2 id="practice-result-next-title">O que fazer agora</h2>
        <div class="practice-actions">
          ${activeExam ? "" : resultLink("practice-review-title", "Abrir revisão comentada", "button primary")}
          ${returnToJourney ? button("return-to-study-journey", "Voltar à Jornada") : backToExam()}
        </div>
        ${showStudy ? `<div data-learning-plan>${learning?.renderReviewPlan(attempt) || ""}</div>` : ""}
        ${notice ? `<p class="practice-content-note" role="status" data-learning-recovery-notice${activeExam ? ' id="practice-exam-notice" tabindex="-1"' : ""}>${notice}</p>` : ""}
        ${type === "training" ? `<p>Treino com ${attempt.questionIds.length} das ${exam.questions.length} questões deste simulado.</p>` : ""}
      </section>
    </div>
    ${domainReportSection(report, attempt, learning, showStudy)}
    ${activeExam ? "" : reviewSection(ui, attempt, result, ids, learning, { ...review, showStudy })}`;
}

function reviewSection(ui, attempt, result, ids, learning, review) {
  return `
    <section class="practice-section" aria-labelledby="practice-review-title"><div class="practice-review-heading">
      <h2 id="practice-review-title">Revisão comentada</h2>
      ${resultLink("practice-result-title", "Voltar ao resultado")}
    </div>
    <div class="practice-actions practice-review-actions">${button("filter", `Erros e incompletas (${result.incorrect})`, "secondary", "wrong", `aria-pressed="${ui.filter !== "all"}"`)}${button("filter", `Todas (${result.total})`, "secondary", "all", `aria-pressed="${ui.filter === "all"}"`)}${result.wrongIds.length ? button("retry-wrong", "Repetir estas questões", "secondary", "", ui.model.current && !ui.model.current.completedAt ? "disabled" : "") : ""}
      ${ids.length ? languageButton(attempt, ids.some((id) => questionById(id, attempt.examId).locales?.en)) : ""}
    </div>
    ${ids.length ? `<div class="practice-review">${ids.map((id, index) => reviewQuestion(attempt, result, id, [ids[index - 1], ids[index + 1]], learning, review)).join("")}</div>` :
      `<p>Você acertou todas as questões desta tentativa. Use “Todas” para consultar as explicações.</p>`}</section>`;
}
function legacyImport(ui) {
  if (!ui.canImportLegacy) return "";
  if (ui.confirm !== "legacy") return `<p class="practice-content-note">${button("request-legacy-import", "Importar histórico deste navegador")}</p>`;
  return `<section class="practice-confirm" aria-labelledby="practice-confirm-title"><h2 id="practice-confirm-title" tabindex="-1">Este histórico é seu?</h2>
    <p>Confirme apenas se você reconhece que fez estas tentativas neste navegador com a sua conta. Se o navegador for compartilhado ou você tiver dúvida, deixe o histórico no aparelho.</p>
    <div class="practice-actions">${button("confirm-legacy-import", "Confirmar e importar", "primary")}${button("dismiss-legacy-import", "Deixar no navegador")}</div></section>`;
}

function attemptConflictMessage({ action, data }, reason, latest) {
  if (action === "patch" && reason === "attempt_expired") {
    return Object.keys(data.answers || {}).length
      ? "O prazo terminou antes da confirmação da resposta deste navegador. A resposta ficou para conferência."
      : "O prazo terminou antes da confirmação da alteração deste navegador. A alteração ficou para conferência.";
  }
  if (action === "expire" && latest?.timedOut) return "O servidor já confirmou o encerramento por tempo.";
  if (latest?.completedAt) return "A versão sincronizada já foi concluída.";
  if (action === "expire") return "O encerramento por tempo está em conferência.";
  return "O servidor e o navegador têm estados diferentes para esta tentativa.";
}

function attemptConflicts(ui) {
  if (!ui.conflicts?.length) return "";
  return `<section class="practice-section" aria-labelledby="practice-conflict-title" data-practice-attempt-conflict>
    <h2 id="practice-conflict-title">Alterações de tentativa para conferir</h2><p>A versão sincronizada continua disponível. As alterações locais são mantidas até você decidir.</p>
    ${ui.conflicts.map(({ command, optimistic, reason }) => {
      const latest = ui.sync.record("attempt", command.id)?.data;
      const local = optimistic?.base || command.data;
      const answers = command.action === "patch" ? command.data.answers : command.action === "import" ? local.answers : null;
      const label = local.startedAt ? `${modeLabel(local)} · ${date(local.startedAt)} (Brasília)` : "Nova tentativa";
      const display = (items) => items?.length ? items.join(" + ") : "Sem resposta";
      const differences = Object.entries(answers || {}).filter(([id, choices]) =>
        JSON.stringify(choices) !== JSON.stringify(latest?.answers?.[id] || []));
      return `<details><summary>${e(label)}</summary><p>${e(attemptConflictMessage(command, reason, latest))}</p>
        ${differences.length ? `<ul>${differences.map(([id, choices]) => `<li>Questão ${e(id)} · Neste navegador: ${e(display(choices))} · Sincronizada: ${e(display(latest?.answers?.[id]))}.</li>`).join("")}</ul>` : ""}
        <p>${latest ? "Usar a versão sincronizada descarta esta alteração pendente." : "Você pode manter o registro no navegador para revisar mais tarde."}</p>
        ${latest ? button("keep-remote-attempt", "Usar versão sincronizada", "secondary", command.operationId) : ""}</details>`;
    }).join("")}</section>`;
}

function waitingPage(ui) {
  return `${heading(examContext(ui.route.exam, ui.route.certification), "Início pendente", "", backToExam())}
    <p role="status" data-practice-sync-wait>Aguardando o servidor confirmar o início e o prazo da tentativa.</p>`;
}

function resumeExamLink(attempt, exam) {
  return practiceLink(practiceExamPath(exam), "Continuar simulado", "button primary",
    ` data-practice-entry="resume" data-practice-result="${e(attempt.id)}"`);
}

function guardedQuickPage(certification, { quickGuard, history }) {
  const title = heading(e(certification.code), "Treino rápido", "");
  const exam = practiceExamById(quickGuard.activeExam?.examId);
  if (exam) return `${title}
    <section class="practice-catalog-notice" role="status"><h2>Simulado em andamento</h2>
      <p>Continue a tentativa em modo de exame. O treino por domínio fica disponível quando ela terminar.</p>
      <p>${resumeExamLink(quickGuard.activeExam, exam)}</p>
    </section>`;
  return `${title}
    <div class="practice-catalog-notice" role="status" data-practice-quick-wait="${history.unavailable ? "unavailable" : "loading"}">
      <p>${history.unavailable ? "Não foi possível confirmar seu histórico agora. O treino por domínio abre quando o histórico for confirmado."
        : "Confirmando se há um simulado em andamento antes de abrir o treino por domínio…"}</p>
    </div>
    ${history.unavailable && history.synced ? '<button type="button" class="button secondary" data-action="refresh-learning-sync">Tentar novamente</button>' : ""}`;
}

// #168: guia da certificação. Com um simulado em condições de prova em andamento, o guia não aparece: a página só
// oferece continuar a tentativa (nada de ajuda durante a avaliação, nem pela URL direta). QA-168-01: sem o histórico
// de tentativas confirmado, o guia também não monta; a página aguarda a leitura ou informa que ela está indisponível.
function guidePage(ui, modes) {
  const { certification } = ui.route;
  const history = modes?.history;
  const exam = (history?.active ?? []).map((attempt) => [attempt, practiceExamById(attempt.examId)])
    .find(([attempt, item]) => item && practiceAttemptKind(attempt, item).examConditions);
  if (!exam && !history?.known) {
    return `${heading(e(certification.code), "Guia da certificação", "")}
      <p class="practice-catalog-notice" role="status" data-practice-guide-wait="${history?.unavailable ? "unavailable" : "loading"}">${history?.unavailable
    ? "Não foi possível confirmar se há um simulado em andamento. O guia abre quando o histórico de tentativas for confirmado."
    : "Confirmando se há um simulado em andamento antes de abrir o guia…"}</p>`;
  }
  if (exam) {
    const [attempt, item] = exam;
    return `${heading(e(certification.code), "Guia da certificação", "")}
      <section class="practice-catalog-notice" role="status"><h2>Simulado em andamento</h2>
        <p>Você tem um simulado em condições de prova em andamento. O guia fica disponível quando a tentativa terminar.</p>
        <p>${resumeExamLink(attempt, item)}</p>
      </section>`;
  }
  const page = certGuidePage(guideModules);
  if (!page) return `${heading(e(certification.code), "Guia da certificação", "")}<p class="practice-catalog-notice" role="status">O guia não está disponível no momento.</p>`;
  mountCertGuide();
  return `${heading(e(certification.code), "Guia da certificação", "")}${page}`;
}

export function practicePage(ui, learning, modes, returnToJourney = false) {
  if (!ui || !state.me || state.studentView) return "";
  const step = { setup: "Configuração", attempt: "Tentativa", result: "Resultado", waiting: "Início" }[ui.screen];
  const content = ui.screen === "guide" ? practiceBreadcrumbs(ui.route, "Guia da certificação") + guidePage(ui, modes) :
    ui.screen === "quick" || ui.screen === "review" ? practiceBreadcrumbs(ui.route, ui.screen === "quick" ? "Treino rápido" : "Revisar meus erros") +
    (modes?.quickGuard ? guardedQuickPage(ui.route.certification, modes) : practiceModesPage(ui.route, modes)) :
    !ui.route.exam ? practiceCatalogPage(ui, modes) :
    ui.screen === "attempt" ? attemptPage(ui, learning, modes?.errorReview) : practiceBreadcrumbs(ui.route, step) +
    (ui.screen === "setup" ? setupPage(ui, modes?.history) :
      ui.screen === "result" ? resultPage(ui, undefined, learning, modes?.errorReview, returnToJourney) :
        ui.screen === "waiting" ? waitingPage(ui) : examPage(ui));
  return `<div class="practice-page"><p class="practice-content-note" role="status" data-practice-storage-warning${ui.storageError ? "" : " hidden"}>${storageWarning}</p>${content}
    ${ui.syncMessage ? `<p role="status">${e(ui.syncMessage)}</p>` : ""}${legacyImport(ui)}${attemptConflicts(ui)}</div>`;
}
