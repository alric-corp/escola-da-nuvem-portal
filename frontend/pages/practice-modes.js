import { practiceLevels } from "../practice-content.js";
import { practiceLink } from "../practice-catalog.js";
import { practiceModePath } from "../practice-navigation.js";
import { practiceTimeLimits } from "../practice.js";
import { practiceTopics } from "../practice-shortcuts.js";
import { e, heading, plural } from "../ui.js";

const levels = practiceLevels.map(({ id, title }) => [id, title]);
const time = (minutes) => minutes === null ? "Sem prazo" : `${minutes} minutos`;
const bankName = (exam) => `${practiceLevels.find(({ id }) => id === exam.difficultyId).title} · ${exam.title}`;

function field(name, label, options, selected) {
  return `<label for="practice-shortcut-${name}">${label}
    <select id="practice-shortcut-${name}" data-practice-setting="${name}">
      ${options.map(([value, title]) => `<option value="${e(value)}"${String(value) === String(selected) ? " selected" : ""}>${e(title)}</option>`).join("")}
    </select></label>`;
}

function startButton(plan, label, description = "") {
  return `<button type="button" class="button primary" data-practice-action="launch-mode" data-practice-value="${e(plan.key)}"
    ${description ? `aria-describedby="${description}"` : ""}>${label}</button>`;
}

function historyStatus(history, forReview = false) {
  if (!history?.synced)
    return `<p>${forReview ? "As recomendações refletem o histórico disponível neste navegador." : "A seleção usa as respostas disponíveis neste navegador."}</p>`;
  const notices = [
    history.loading ? "Carregando o histórico confirmado da conta. As tentativas já confirmadas que estão disponíveis podem aparecer aqui."
      : "A seleção usa o histórico confirmado da conta.",
    history.pending && `${plural(history.pending, "alteração pendente", "alterações pendentes")} de sincronização.`,
    history.conflicts && `${plural(history.conflicts, "alteração em conflito", "alterações em conflito")}. Consulte o painel de sincronização.`,
    history.local && `${plural(history.local, "tentativa concluída só neste navegador", "tentativas concluídas só neste navegador")}.`,
    forReview && history.unavailable && `${plural(history.unavailable, "tentativa de versão indisponível neste catálogo", "tentativas de versões indisponíveis neste catálogo")}.`,
  ].filter(Boolean);
  return `<div class="practice-mode-status" role="status">${notices.map((notice) => `<p>${e(notice)}</p>`).join("")}</div>`;
}

function planFacts(plan, topic = "") {
  return `<dl class="practice-mode-facts">
    <div><dt>Banco escolhido</dt><dd>${e(bankName(plan.exam))}</dd></div>
    <div><dt>Questões na tentativa</dt><dd>${plan.questionIds.length}</dd></div>
    ${topic ? `<div><dt>Assunto</dt><dd>${e(topic)}</dd></div>` : ""}
    <div><dt>Modo</dt><dd>${plan.mode === "exam" ? "Exame" : "Prática"}</dd></div>
    <div><dt>Prazo</dt><dd>${time(plan.timeLimitMinutes)}</dd></div>
  </dl>`;
}

function quickPage(certification, model, learningError) {
  const { settings, reference, plan, history } = model;
  const scoped = settings.scope === "content";
  const byDomain = settings.scope === "domain";
  const topics = byDomain ? [["all", "Todos os domínios"], ...certification.domains.map(({ id, title }) => [id, title])]
    : practiceTopics.map(({ id, name }) => [id, name]);
  const topic = scoped ? reference?.title || "Conteúdo da Biblioteca" : topics.find(([id]) => id === settings.topic)?.[1];
  const empty = byDomain || model.indexReady ? "Nenhuma questão disponível para esta combinação."
    : learningError ? "O índice por assunto está indisponível." : "Carregando as questões relacionadas…";
  return `${heading(e(certification.code), "Treino rápido", "Prática sem prazo, com explicações após confirmar cada resposta.")}
    <section class="practice-mode-panel" aria-labelledby="practice-quick-settings">
      <h2 id="practice-quick-settings">Configure o treino</h2>
      ${scoped ? `<p>${e(topic)} · ${practiceLink(practiceModePath(certification.id, "quick"), "Escolher outro assunto")}</p>` : ""}
      <div class="practice-mode-fields">
        ${scoped ? "" : field("scope", "Organizar por", [["domain", "Domínio"], ["category", "Categoria"]], settings.scope) +
          field("topic", byDomain ? "Domínio" : "Categoria", topics, settings.topic)}
        ${field("difficulty", "Dificuldade", levels, settings.difficulty)}
        ${field("limit", "Limite de questões", [[10, "Até 10 questões"], [20, "Até 20 questões"]], settings.limit)}
      </div>
      ${historyStatus(history)}
    </section>
    <section class="practice-mode-panel" aria-labelledby="practice-quick-preview">
      <h2 id="practice-quick-preview">Sua tentativa</h2>
      ${plan ? `${planFacts(plan, topic)}
        <p id="practice-quick-notice">${plan.repeated ? "Você já respondeu todas as questões elegíveis. Pode praticá-las de novo." :
          plan.questionIds.length < settings.limit ? "Este é o número de questões elegíveis ainda sem resposta completa no banco escolhido." :
            "O treino reúne questões ainda sem resposta completa."}</p>
        ${startButton(plan, plan.repeated ? "Praticar novamente" : "Iniciar treino", "practice-quick-notice")}`
        : `<p role="status">${empty}</p>${!byDomain && learningError ? `<button class="button secondary" type="button"
          data-practice-action="retry-quick-index">Recarregar questões relacionadas</button>` : ""}<p>Escolha outro assunto ou nível de dificuldade.
          ${practiceLink(certification.id, "Ver bancos disponíveis")}</p>`}
    </section>`;
}

function reviewPage(certification, { history, groups }) {
  return `${heading(e(certification.code), "Revisar meus erros", "Pratique, por banco, as questões erradas ou incompletas nas últimas tentativas concluídas.")}
    <section class="practice-mode-panel" aria-labelledby="practice-review-groups">
      <h2 id="practice-review-groups">Questões para revisar</h2>${historyStatus(history, true)}
      ${groups.length ? `<ul class="practice-review-groups">${groups.map((group) =>
        `<li><h3>${e(bankName(group.exam))}</h3><p>${e(plural(group.incorrect, "resposta incorreta completa", "respostas incorretas completas"))}
          · ${e(plural(group.incomplete, "questão sem resposta completa", "questões sem resposta completa"))}.</p>
          <p>${e(plural(group.questionIds.length, "questão", "questões"))} · Prática · Sem prazo</p>
          ${startButton(group, `Revisar ${e(bankName(group.exam))}`)}</li>`).join("")}</ul>`
        : `<p>${history.loading ? "As questões aparecem conforme o histórico confirmado é carregado."
          : "Você não tem questões erradas ou incompletas no histórico disponível."}</p>
          ${practiceLink(practiceModePath(certification.id, "quick"), "Abrir treino rápido")}`}
    </section>`;
}

function completePage(certification, { settings, banks, plan }) {
  const [standard, extended, double] = practiceTimeLimits(plan.exam.id);
  return `${heading(e(certification.code), "Simulado completo", "Responda a todas as questões do banco e consulte a correção ao final.")}
    <section class="practice-mode-panel" aria-labelledby="practice-complete-settings">
      <h2 id="practice-complete-settings">Configure o exame</h2>
      <div class="practice-mode-fields">
        ${field("difficulty", "Dificuldade", levels, settings.difficulty)}
        ${field("bank", "Banco", banks.map(({ id, title }) => [id, title]), plan.exam.id)}
        ${field("minutes", "Limite de tempo", [["standard", `${standard} minutos (padrão)`], [extended, `${extended} minutos`],
          [double, `${double} minutos`], ["none", "Sem prazo"]], settings.minutes)}
      </div>
      ${planFacts(plan)}
      <p id="practice-complete-notice">${plan.timeLimitMinutes === standard ? "Condições padrão de tempo deste simulado."
        : `Condições adaptadas. O tempo padrão é de ${standard} minutos.`}</p>
      ${startButton(plan, "Iniciar exame", "practice-complete-notice")}
      ${practiceLink(certification.id, "Ver catálogo por dificuldade")}
    </section>`;
}

export function practiceModesPage(route, model, learningError) {
  const certification = route.certification;
  if (route.screen === "quick") return quickPage(certification, model, learningError);
  if (route.screen === "review") return reviewPage(certification, model);
  return completePage(certification, model);
}
