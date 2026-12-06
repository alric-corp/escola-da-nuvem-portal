import { practiceLevels } from "../practice-content.js";
import { practiceLink, practicePreparationNote, reviewStatus } from "../practice-catalog.js";
import { practiceModePath } from "../practice-navigation.js";
import { e, formatOperationalDate, heading, plural } from "../ui.js";

const levels = practiceLevels.map(({ id, title }) => [id, title]);
const limits = [[10, "Até 10"], [20, "Até 20"]];
const bankName = (exam) => levels.find(([id]) => id === exam.difficultyId)[1] + " · " + exam.title;
const domains = (certification) => [["all", "Todos os domínios"], ...certification.domains.map(({ id, title }) => [id, title])];

function field(name, label, options, selected) {
  const id = "practice-shortcut-" + name;
  const control = `<select id="${e(id)}" data-practice-setting="${e(name)}">${options.map(([value, title]) =>
    `<option value="${e(value)}"${String(value) === String(selected) ? " selected" : ""}>${e(title)}</option>`).join("")}</select>`;
  if (name !== "domain") return `<label for="${e(id)}">${e(label)}${control}</label>`;
  const value = options.find(([id]) => id === selected)?.[1] ?? options[0][1];
  // O select continua sendo o único controle. O texto visível pode quebrar linha.
  return `<label for="${e(id)}">${e(label)}<span class="practice-domain-select">${control}
    <span class="practice-domain-value" aria-hidden="true">${e(value)}</span></span></label>`;
}

function historyStatus(history, review = false) {
  const source = history.synced ? "Histórico confirmado desta conta." : "Histórico deste navegador, até 20 tentativas por simulado.";
  const notices = [
    history.known ? source : history.unavailable ? "Não foi possível carregar seu histórico agora." : "Carregando o histórico confirmado da conta.",
    history.pending && plural(history.pending, "alteração pendente", "alterações pendentes") + " de sincronização.",
    history.conflicts && plural(history.conflicts, "alteração em conflito", "alterações em conflito") + ". Consulte o painel de sincronização.",
    history.local && plural(history.local, "tentativa concluída só neste navegador", "tentativas concluídas só neste navegador") + ".",
    review && history.missingVersions &&
      plural(history.missingVersions, "tentativa de versão indisponível neste catálogo", "tentativas de versões indisponíveis neste catálogo") + ".",
  ].filter(Boolean);
  return notices.map((notice) => '<p>' + e(notice) + '</p>').join("") +
    (history.unavailable && history.synced ? '<button type="button" class="button secondary" data-action="refresh-learning-sync">Tentar novamente</button>' : "");
}

function bankChoices({ banks, settings, history }) {
  return '<option value="">Automático</option>' + banks.map(({ exam, unseen, total, busy }) => {
    const details = [exam.title, plural(total, "questão", "questões")];
    if (history.known) details.push(plural(unseen.length, "inédita", "inéditas"));
    if (busy) details.push("tentativa em andamento");
    return '<option value="' + e(exam.id) + '"' + (settings.bank === exam.id ? " selected" : "") +
      (busy || !total ? " disabled" : "") + ">" + e(details.join(" · ")) + "</option>";
  }).join("");
}

function quickSummary(certification, { history, settings, banks, bank }) {
  if (!bank) {
    if (banks.every(({ busy }) => busy)) return "<p>Nenhum simulado livre neste nível. Continue uma tentativa em andamento ou escolha outro nível.</p>";
    if (banks.some(({ busy, exam }) => busy && exam.id === settings.bank))
      return "<p>Este simulado tem uma tentativa em andamento. Continue-a ou escolha outro banco.</p>";
    if (!banks.some(({ total }) => total)) return "<p>Nenhum simulado deste nível tem questões deste domínio.</p>";
    return "<p>Nenhum simulado disponível para esta configuração. Escolha outro banco, domínio ou nível.</p>";
  }
  const topic = domains(certification).find(([id]) => id === settings.domain)[1];
  const count = Math.min(settings.limit, bank.total), newCount = Math.min(count, bank.unseen.length);
  const mode = settings.mode === "exam" ? "Modo de exame" : "Modo de prática";
  const facts = [bankName(bank.exam), plural(count, "questão", "questões") + " · " + topic, mode, "Sem limite de tempo"];
  const { description } = practiceLevels.find(({ id }) => id === settings.difficulty);
  const novelty = !history.known ? "" : newCount === count ? "Todas inéditas no histórico disponível."
    : plural(newCount, "inédita", "inéditas") + " e " + plural(count - newCount, "respondida anteriormente", "respondidas anteriormente") + ".";
  return '<p>' + e(facts.join(" · ")) + '</p><p>' + e(description) + '</p>' + (novelty ? '<p>' + e(novelty) + '</p>' : "") +
    (count < settings.limit ? "<p>Este banco tem " + e(plural(count, "questão elegível", "questões elegíveis")) + " para este domínio.</p>" : "");
}

function launch({ key }, label, disabled = false, description = "") {
  return '<button type="button" class="button primary" data-practice-action="launch-mode" data-practice-value="' + e(key || "") +
    '"' + (disabled ? " disabled" : "") + (description ? ' aria-describedby="' + description + '"' : "") + ">" + e(label) + "</button>";
}

function quickPage(certification, model) {
  const { settings, history } = model;
  return `${heading(e(certification.code), "Treino rápido", "Escolha até 10 ou 20 questões de um banco.")}
    <section class="practice-mode-panel" aria-labelledby="practice-quick-settings">
      <h2 id="practice-quick-settings">Configure o treino</h2>
      <fieldset class="practice-mode-fields"><legend>Questões e modo</legend>
        ${field("difficulty", "Dificuldade", levels, settings.difficulty)}
        ${field("domain", "Domínio", domains(certification), settings.domain)}
        ${field("limit", "Limite de questões", limits, settings.limit)}
        ${field("mode", "Modo", [["study", "Prática"], ["exam", "Exame"]], settings.mode)}
      </fieldset>
      <details><summary>Escolher banco</summary><label for="practice-shortcut-bank">Simulado
        <select id="practice-shortcut-bank" data-practice-setting="bank">${bankChoices(model)}</select></label></details>
      <p>O treino tem duração livre. Os limites de 90, 135 e 180 minutos estão na configuração do simulado completo.</p>
      <div id="practice-quick-history" class="practice-mode-status" role="status">${historyStatus(history)}</div>
    </section>
    <section class="practice-mode-panel" aria-labelledby="practice-quick-preview">
      <h2 id="practice-quick-preview">Sua tentativa</h2>
      <div id="practice-quick-summary" role="status" aria-atomic="true">${quickSummary(certification, model)}</div>
      <div id="practice-quick-preparation">${practicePreparationNote(certification, history)}</div>
      ${launch(model, "Iniciar treino", !model.bank, "practice-quick-summary")}
      <div id="practice-quick-alternative"${model.bank ? " hidden" : ""}>${practiceLink(certification.id, "Ver bancos e tentativas em andamento")}</div>
    </section>`;
}

export function updateQuickPractice(page, certification, model) {
  const bank = page?.querySelector("#practice-shortcut-bank");
  if (!bank) return false;
  const choices = bankChoices(model);
  if (bank.innerHTML !== choices) bank.innerHTML = choices;
  bank.value = model.settings.bank;
  const domain = page.querySelector("#practice-shortcut-domain");
  const domainValue = domain.nextElementSibling;
  const selectedDomain = domain.selectedOptions[0].textContent;
  if (domainValue.textContent !== selectedDomain) domainValue.textContent = selectedDomain;
  const summary = page.querySelector("#practice-quick-summary");
  const nextSummary = quickSummary(certification, model);
  if (summary.innerHTML !== nextSummary) summary.innerHTML = nextSummary;
  const preparation = page.querySelector("#practice-quick-preparation");
  const nextPreparation = practicePreparationNote(certification, model.history);
  if (preparation.innerHTML !== nextPreparation) preparation.innerHTML = nextPreparation;
  const status = page.querySelector("#practice-quick-history");
  const nextStatus = historyStatus(model.history);
  if (status.innerHTML !== nextStatus) status.innerHTML = nextStatus;
  const button = page.querySelector('[data-practice-action="launch-mode"]');
  button.disabled = !model.bank;
  button.dataset.practiceValue = model.key || "";
  page.querySelector("#practice-quick-alternative").hidden = !!model.bank;
  return true;
}

function reviewPage(certification, model) {
  const { history, groups, resolved } = model;
  return `${heading(e(certification.code), "Revisar meus erros", "Faça uma prática sem limite de tempo com as questões pendentes de cada banco.")}
    ${practicePreparationNote(certification, history)}
    <section class="practice-mode-panel" aria-labelledby="practice-review-groups">
      <h2 id="practice-review-groups">Questões para revisar</h2><div class="practice-mode-status" role="status">${historyStatus(history, true)}</div>
      ${resolved ? '<p>' + e(plural(resolved, "questão saiu", "questões saíram")) + " da lista porque você acertou depois.</p>" : ""}
      ${groups.length ? '<ul class="practice-review-groups">' + groups.map((group) => {
        const name = bankName(group.exam), count = group.plan.questionIds.length;
        const id = "practice-review-note-" + group.exam.id;
        return `<li data-practice-review-bank="${e(group.exam.id)}"><h3>${e(name)}</h3><p>${e(plural(group.incorrect, "resposta incorreta completa", "respostas incorretas completas"))}
          · ${e(plural(group.incomplete, "questão sem resposta completa", "questões sem resposta completa"))}.</p>
          <p>Mais recente em ${e(formatOperationalDate(new Date(group.at), "dateTime"))}.</p>
          ${group.questionIds.length > 10 ? field("review-limit:" + group.exam.id, "Questões para revisar", limits, group.limit) : ""}
          ${group.blocked ? '<p id="' + e(id) + '">Conclua a tentativa em andamento neste simulado para revisar.</p>' : ""}
          <span class="sr-only" data-practice-review-count role="status">${e(plural(count, "questão selecionada", "questões selecionadas"))}</span>
          ${launch(group.plan, "Revisar " + plural(count, "questão", "questões") + " de " + name, group.blocked, group.blocked ? id : "")}</li>`;
      }).join("") + "</ul>" : '<p>' + e(reviewStatus(model)) + '</p>' +
        practiceLink(practiceModePath(certification.id, "quick"), "Começar um treino rápido")}
    </section>`;
}

export function updateReviewLimit(page, model, examId) {
  const group = model.groups.find(({ exam }) => exam.id === examId);
  const element = page?.querySelector('[data-practice-review-bank="' + CSS.escape(examId) + '"]');
  if (!group || !element) return false;
  const count = group.plan.questionIds.length;
  const button = element.querySelector('[data-practice-action="launch-mode"]');
  button.dataset.practiceValue = group.plan.key;
  button.textContent = "Revisar " + plural(count, "questão", "questões") + " de " + bankName(group.exam);
  element.querySelector("[data-practice-review-count]").textContent = plural(count, "questão selecionada", "questões selecionadas");
  return true;
}

export function practiceModesPage(route, model) {
  if (route.screen === "quick") return quickPage(route.certification, model);
  return reviewPage(route.certification, model);
}
