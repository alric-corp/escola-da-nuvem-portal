// #106 Product UI: HTML do treino personalizado dentro da Jornada. Funções puras: recebem o estado da interface e devolvem texto.
import { awsLibraryHref } from "./aws-library-navigation.js";
import { practiceHref } from "./practice-navigation.js";
import { e, formatOperationalDate, percentStudent, plural } from "./ui.js";
import {
  blockedStatuses, clock, examMinutes, modeLabels, noPriorityCopy, previewOutcome, readinessCopy, remaining, sizes, slotAnswered,
  syncLabel, themeShare, unanswered,
} from "./adaptive-ui-model.js";

const stageTitleId = "adaptive-v2-stage-title";

function trainingLink(certificationId, label = "Abrir o treino existente") {
  return `<a class="text-link" href="${e(practiceHref(certificationId))}" data-practice-route="${e(certificationId)}">${e(label)}</a>`;
}

const action = (name, label, { id = "", primary = false, extra = "", disabled = false } = {}) =>
  `<button type="button"${id ? ` id="${e(id)}"` : ""} class="button ${primary ? "primary" : "secondary"}" data-adaptive-action="${e(name)}"${extra}${disabled ? " disabled" : ""}>${e(label)}</button>`;

function radio(group, value, checked, label, hint = "") {
  const id = `adaptive-v2-${group}-${value}`;
  return `<label class="adaptive-v2-choice" for="${id}"><input type="radio" id="${id}" name="adaptive-v2-${group}" value="${e(value)}" data-adaptive-field="${group}"${checked ? " checked" : ""}>
    <span><strong>${e(label)}</strong>${hint ? `<small>${e(hint)}</small>` : ""}</span></label>`;
}

function resumeList(readiness) {
  const sessions = readiness.sessions ?? [];
  const done = (readiness.completed ?? []).slice(0, 3);
  return `${sessions.length ? `<ul class="adaptive-v2-list" aria-label="Treinos em andamento">${sessions.map((s) => `<li>
    <span><strong>${e(modeLabels[s.mode])}</strong> · ${e(`${Math.min(s.index + 1, s.total)} de ${plural(s.total, "questão", "questões")}`)}</span>
    ${action("resume", "Retomar treino personalizado", { extra: ` data-adaptive-id="${e(s.id)}" aria-label="Retomar treino personalizado de ${e(modeLabels[s.mode].toLowerCase())}, questão ${Math.min(s.index + 1, s.total)} de ${s.total}"` })}
  </li>`).join("")}</ul>` : ""}
  ${done.length ? `<details class="adaptive-v2-past"><summary>Resultados anteriores do treino personalizado</summary>
    <ul class="adaptive-v2-list">${done.map((s) => `<li><span>${e(modeLabels[s.mode])} · ${e(plural(s.total, "questão", "questões"))}</span>
      ${action("result", "Ver resultado", { extra: ` data-adaptive-id="${e(s.id)}"` })}</li>`).join("")}</ul></details>` : ""}`;
}

function setup(ui) {
  const { form, readiness, expanded } = ui;
  const status = readiness?.status;
  if (!readiness || status === "loading") return `<p role="status">${e(readinessCopy.loading)}</p>`;
  const sessions = resumeList(readiness);
  if (status === "no-priority") {
    return `${sessions}<p class="adaptive-v2-empty">${e(noPriorityCopy[readiness.reason] ?? noPriorityCopy["small-sample"])}</p>
      <p>${trainingLink(ui.certificationId)}</p>`;
  }
  if (blockedStatuses.includes(status)) {
    return `${sessions}<p class="adaptive-v2-empty"${status === "unavailable" || status === "offline" ? ' role="status"' : ""}>${e(readinessCopy[status] ?? readinessCopy.unavailable)}</p>
      <p class="adaptive-v2-links">${status === "unavailable" || status === "offline" ? action("retry", "Tentar novamente") : ""}${trainingLink(ui.certificationId)}</p>`;
  }
  return `${sessions}
    <div><button type="button" id="adaptive-v2-open" class="button secondary" data-adaptive-action="toggle" aria-expanded="${Boolean(expanded)}" aria-controls="adaptive-v2-form">
      Montar treino personalizado</button></div>
    ${expanded ? `<form id="adaptive-v2-form" class="adaptive-v2-form" data-adaptive-form>
      <fieldset><legend>Quantidade de questões</legend>${sizes.map((n) => radio("count", n, form.count === n, `${n} questões`)).join("")}</fieldset>
      <fieldset><legend>Modo</legend>
        ${radio("mode", "study", form.mode === "study", "Prática", "Sem cronômetro. Você pode verificar cada resposta.")}
        ${radio("mode", "exam", form.mode === "exam", "Exame", "Com tempo definido. Correção e explicações só no fim.")}
      </fieldset>
      ${form.mode === "exam" ? `<div class="study-journey-field"><label for="adaptive-v2-minutes">Duração do exame</label>
        <select id="adaptive-v2-minutes" data-adaptive-field="minutes">${examMinutes.map((m) =>
          `<option value="${m}"${form.minutes === m ? " selected" : ""}>${m} minutos${m === 90 ? " (padrão)" : ""}</option>`).join("")}</select></div>` : ""}
      <div>${action("preview", ui.busy === "preview" ? "Montando a prévia…" : "Ver prévia", { id: "adaptive-v2-preview", primary: true, disabled: ui.busy === "preview" })}</div>
      <p class="study-journey-note">A prévia não inicia o treino nem o relógio.</p>
    </form>` : ""}`;
}

function previewStage(ui) {
  const { preview, form } = ui;
  const outcome = previewOutcome(preview);
  const back = action("edit", "Alterar escolha", { id: "adaptive-v2-edit" });
  if (outcome === "existing-training") {
    const why = preview.banks < 2 && preview.eligible >= 10
      ? "Todas as questões disponíveis vêm de um só banco editorial."
      : `Há ${plural(preview.eligible, "questão elegível", "questões elegíveis")}, menos que o mínimo de 10 para uma sessão válida.`;
    return `<h3 id="${stageTitleId}" tabindex="-1">Ainda não há questões suficientes</h3>
      <p>${e(why)} Um treino personalizado precisa de pelo menos 10 questões de pelo menos 2 bancos editoriais.</p>
      <p class="adaptive-v2-links">${trainingLink(ui.certificationId)}${back}</p>`;
  }
  if (outcome === "preview-10") {
    return `<h3 id="${stageTitleId}" tabindex="-1">Há questões para 10, não para 20</h3>
      <p>${e(`Encontramos ${plural(preview.eligible, "questão elegível", "questões elegíveis")}. A prévia de 20 não é possível.`)}
        Você pode ver uma nova prévia de 10 questões, com as cotas recalculadas. Nada foi iniciado.</p>
      <p class="adaptive-v2-links">${action("preview-10", "Ver prévia de 10 questões", { id: "adaptive-v2-preview-10", primary: true })}${back}</p>`;
  }
  const share = themeShare(preview);
  const timed = form.mode === "exam";
  const { quotas } = preview;
  return `<h3 id="${stageTitleId}" tabindex="-1">Prévia do treino de ${e(plural(preview.effectiveCount, "questão", "questões"))}</h3>
    <dl class="study-journey-stats adaptive-v2-facts">
      <div><dt>Modo</dt><dd>${e(modeLabels[form.mode])}${timed ? ` · ${e(String(form.minutes))} minutos` : " · sem cronômetro"}</dd></div>
      <div><dt>Quantidade</dt><dd>${e(String(preview.effectiveCount))}</dd></div>
      <div><dt>Origem</dt><dd>Análise dos seus simulados · ${e(preview.period?.label ?? "")}</dd></div>
      <div><dt>Cobertura</dt><dd>${e(preview.coverage?.text ?? "")}</dd></div>
    </dl>
    <h4>Temas</h4>
    <ul class="adaptive-v2-list">${preview.themes.map(({ title, count }) => `<li><span>${e(title)}</span><strong>${e(plural(count, "questão", "questões"))}</strong></li>`).join("")}</ul>
    ${quotas ? `<p class="study-journey-note">Composição: ${e(plural(quotas.priority, "questão prioritária", "questões prioritárias"))}, até ${e(plural(quotas.review, "revisão de erro", "revisões de erros"))} e ${e(String(quotas.consolidation))} de consolidação ou contraste. “Sem evidência de exposição no histórico disponível” não garante que a questão seja inédita.</p>` : ""}
    ${preview.themeCapRelaxed && share ? `<p class="adaptive-v2-warning" role="note">Para completar o treino, o limite de 70% por tema foi relaxado. ${e(share.title)} concentra ${e(plural(share.count, "questão", "questões"))} (${e(percentStudent(share.percent))}).</p>` : ""}
    ${(preview.notes ?? []).map((note) => `<p class="study-journey-note">${e(note)}</p>`).join("")}
    ${timed ? `<p class="study-journey-note">O tempo começa quando você iniciar e não é estendido ao retomar. A correção e o prazo são definidos pelo servidor.</p>` : ""}
    <p class="adaptive-v2-links">${action("start", ui.busy === "start" ? "Iniciando…" : "Iniciar treino", { id: "adaptive-v2-start", primary: true, disabled: ui.busy === "start" })}${back}</p>`;
}

function slotButtons(session, changed = []) {
  return `<ol class="adaptive-v2-slots" aria-label="Questões do treino">${session.slots.map(({ slot }, index) => {
    const state = [index === session.index ? "atual" : "", slotAnswered(session, slot) ? "respondida" : "sem resposta", session.flagged.includes(slot) ? "marcada" : "",
      changed.includes(slot) ? "alterada em outra sessão, revisar" : ""].filter(Boolean).join(", ");
    return `<li><button type="button" class="adaptive-v2-slot" data-adaptive-action="goto" data-adaptive-slot-index="${index}"
      id="adaptive-v2-slot-${slot}"${index === session.index ? ' aria-current="step"' : ""} aria-label="Questão ${slot}, ${e(state)}"
      data-state="${slotAnswered(session, slot) ? "answered" : "empty"}${session.flagged.includes(slot) ? " flagged" : ""}${changed.includes(slot) ? " changed" : ""}">${slot}</button></li>`;
  }).join("")}</ol>`;
}

function question(ui) {
  const { session } = ui;
  const item = session.slots[session.index];
  const lang = session.lang === "en" ? "en" : "pt";
  // Questão já verificada na prática fica fechada: o feedback vale para a alternativa confirmada.
  const blocked = session.assetState === "unavailable" || session.terminal || ui.checking === item.slot ||
    (session.mode === "study" && session.checked.includes(item.slot));
  if (session.assetState === "unavailable") {
    return `<div class="adaptive-v2-empty" role="alert"><p>O conteúdo exato desta questão não está disponível nesta versão do portal. A edição visual está bloqueada.</p>
      <p>Suas respostas confirmadas foram mantidas. Você pode concluir o treino com elas. O prazo original continua valendo.</p></div>`;
  }
  const picked = session.answers[item.slot] ?? [];
  const type = item.multi ? "checkbox" : "radio";
  const feedback = ui.checks?.[item.slot];
  // O tema (e o serviço que ele pode revelar) só aparece na prática ou depois do exame; durante o exame ativo fica oculto.
  const showTheme = session.mode !== "exam" || Boolean(session.terminal);
  return `<fieldset class="adaptive-v2-question"${blocked ? " disabled" : ""}>
    <legend id="adaptive-v2-question-title" tabindex="-1" lang="${lang === "en" ? "en" : "pt-BR"}">${showTheme ? `<span class="adaptive-v2-theme">${e(item.theme)}</span> ` : ""}${e(item.stem[lang])}</legend>
    ${item.options.map((option) => `<label class="adaptive-v2-choice" for="adaptive-v2-opt-${option.id}"><input type="${type}" id="adaptive-v2-opt-${option.id}"
      name="adaptive-v2-answer" value="${e(option.id)}" data-adaptive-field="answer"${picked.includes(option.id) ? " checked" : ""}>
      <span lang="${lang === "en" ? "en" : "pt-BR"}">${e(option[lang])}</span></label>`).join("")}
  </fieldset>
  ${feedback ? `<p class="adaptive-v2-feedback" role="status" data-correct="${feedback.correct}">${feedback.correct === null ? "Sem resposta para verificar." :
    feedback.correct ? "Resposta correta." : "Resposta incorreta."} ${e(feedback.explanation ?? "")}</p>` : ""}`;
}

function sessionStage(ui) {
  const { session } = ui;
  const exam = session.mode === "exam";
  const left = remaining(session, ui.now);
  const item = session.slots[session.index];
  const flagged = session.flagged.includes(item.slot);
  const missing = unanswered(session);
  return `<header class="adaptive-v2-session-head">
      <h3 id="${stageTitleId}" tabindex="-1">Treino personalizado · ${e(modeLabels[session.mode])}</h3>
      <p>Questão ${session.index + 1} de ${session.total}${exam && left !== null ? ` · Tempo restante: <time data-adaptive-timer role="timer" aria-live="off">${clock(left)}</time>` : ""}</p>
    </header>
    ${slotButtons(session, ui.changed ?? [])}
    <div class="study-journey-field adaptive-v2-lang"><label for="adaptive-v2-lang">Idioma do conteúdo</label>
      <select id="adaptive-v2-lang" data-adaptive-field="lang"><option value="pt"${session.lang !== "en" ? " selected" : ""}>Português</option><option value="en"${session.lang === "en" ? " selected" : ""}>English</option></select></div>
    ${question(ui)}
    <div class="adaptive-v2-links">
      ${action("prev", "Anterior", { id: "adaptive-v2-prev", disabled: session.index === 0 })}
      ${action("next", "Próxima", { id: "adaptive-v2-next", disabled: session.index === session.total - 1 })}
      ${session.assetState === "unavailable" ? "" : action("flag", flagged ? "Remover marcação" : "Marcar para revisão", { id: "adaptive-v2-flag", extra: ` aria-pressed="${flagged}"` })}
      ${!exam && session.assetState !== "unavailable" ? action("check", ui.checking ? "Verificando…" : "Verificar resposta", { id: "adaptive-v2-check", disabled: Boolean(ui.checking) }) : ""}
      ${action("finish", "Concluir treino", { id: "adaptive-v2-finish", primary: true })}
    </div>
    ${ui.confirmFinish ? `<div class="adaptive-v2-confirm" role="group" aria-labelledby="adaptive-v2-confirm-title">
      <p id="adaptive-v2-confirm-title" tabindex="-1">${missing ? `${e(plural(missing, "questão está sem resposta", "questões estão sem resposta"))}. Concluir mesmo assim?` : "Concluir o treino agora?"}
        ${exam ? " Depois de concluir, não é possível alterar as respostas." : ""}
        ${ui.changed?.length ? ` ${e(plural(ui.changed.length, "questão foi alterada", "questões foram alteradas"))} em outra sessão desde que você a viu: ${e(ui.changed.map((slot) => `questão ${slot}`).join(", "))}.` : ""}</p>
      ${action("finish-confirm", "Confirmar e concluir", { id: "adaptive-v2-finish-confirm", primary: true })}${action("finish-cancel", "Voltar ao treino")}</div>` : ""}
    <p class="study-journey-note" role="status" data-adaptive-sync="${e(session.sync.status)}">${e(syncLabel(session.sync.status))}</p>
    ${ui.notice ? `<p class="adaptive-v2-warning" role="status">${e(ui.notice)}</p>` : ""}`;
}

const outcomeLabels = { correct: "Correta", incorrect: "Incorreta", partial: "Parcial", omitted: "Em branco" };
const editorialText = ({ text, lang }) => `<span lang="${e(lang)}">${e(text)}</span>`;

function reviewItem({ slot, outcome, stem, explanation, answers, links }) {
  const detail = stem ? `<p>${editorialText(stem)}</p>
    ${answers.length ? `<p><strong>Sua resposta</strong> ${answers.map(editorialText).join(", ")}</p>` : ""}
    ${explanation ? `<p>${editorialText(explanation)}</p>` : "<p>Justificativa editorial indisponível.</p>"}
    ${links.length ? `<ul aria-label="Conteúdos para estudar">${links.map(({ path, title }) =>
      `<li><a class="text-link" href="${e(awsLibraryHref(path))}" data-aws-library-path="${e(path)}">${e(title)}</a></li>`).join("")}</ul>`
      : "<p>Conteúdo de estudo indisponível para esta questão.</p>"}` : "<p>Conteúdo editorial indisponível para esta questão.</p>";
  return `<details class="adaptive-v2-past">
    <summary>Questão ${e(slot)} · ${e(outcomeLabels[outcome] ?? "Resultado indisponível")}</summary>
    ${detail}
  </details>`;
}

function commentedReview(review) {
  if (!review) return "";
  const items = review.length ? review.map(reviewItem).join("") : "<p>Revisão por questão indisponível.</p>";
  return `<section aria-labelledby="adaptive-v2-review-title">
    <h4 id="adaptive-v2-review-title">Revisão comentada</h4>
    ${items}
  </section>`;
}

function resultStage(ui) {
  const { result } = ui;
  const date = formatOperationalDate(new Date(result.practicedAt), "dateTime", "");
  const answered = result.correct + result.incorrect;
  return `<h3 id="${stageTitleId}" tabindex="-1">Resultado do treino personalizado</h3>
    <p>Este resultado fica separado dos simulados completos. Ele não altera a contagem de simulados, as metas semanais nem as notas.</p>
    <dl class="study-journey-stats adaptive-v2-facts">
      <div><dt>Acertos</dt><dd>${result.correct} de ${plural(result.total, "questão", "questões")} (${e(percentStudent(result.percent))})</dd></div>
      <div><dt>Erros completos</dt><dd>${result.incorrect}</dd></div>
      <div><dt>Parciais</dt><dd>${result.partial}</dd></div>
      <div><dt>Em branco</dt><dd>${result.omitted}</dd></div>
    </dl>
    <p class="study-journey-note">${answered} ${answered === 1 ? "resposta completa" : "respostas completas"} · ${e(modeLabels[result.mode])}.
      Origem da análise: ${e(result.origin?.label ?? "")}${date ? `. Praticado em ${e(date)}` : ""}.</p>
    ${commentedReview(result.review)}
    <p class="adaptive-v2-links">${action("close-result", "Fechar resultado", { id: "adaptive-v2-close", primary: true })}${trainingLink(ui.certificationId, "Ir aos simulados")}</p>`;
}

export function adaptivePanel(ui) {
  const body = { idle: setup, preview: previewStage, session: sessionStage, result: resultStage }[ui.stage] ?? setup;
  return `<section class="study-journey-section adaptive-v2" aria-labelledby="adaptive-v2-title" data-adaptive-stage="${e(ui.stage)}" data-adaptive-status="${e(ui.readiness?.status ?? "loading")}">
    <h2 id="adaptive-v2-title">Treino personalizado</h2>
    ${ui.stage === "idle" ? "<p>Questões escolhidas a partir dos temas que mais pedem atenção na sua análise. Você escolhe a quantidade e confirma antes de começar.</p>" : ""}
    ${ui.stage !== "session" && ui.notice ? `<p class="adaptive-v2-warning" role="status">${e(ui.notice)}</p>` : ""}
    ${body(ui)}
  </section>`;
}
