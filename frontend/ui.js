// Helpers de apresentação usados por várias páginas (HTML, formatação, ícones, navegação visual).
// O estado compartilhado fica em state.js, a rede em api.js; app.js orquestra boot, eventos do DOM
// e navegação.
import { state } from "./state.js";

export const $ = (selector) => document.querySelector(selector);

const tableRegionSelector = ".table-scroll[data-scroll-label]";
function syncTableRegion(region) {
  const overflows = region.scrollWidth > region.clientWidth || region.scrollHeight > region.clientHeight;
  if (overflows) {
    region.tabIndex = 0;
    region.setAttribute("role", "region");
    region.setAttribute("aria-labelledby", region.dataset.scrollLabel);
  } else {
    region.removeAttribute("tabindex");
    region.removeAttribute("role");
    region.removeAttribute("aria-labelledby");
  }
}

const tableRegionObserver = typeof ResizeObserver === "function" ? new ResizeObserver((entries) => {
  for (const { target } of entries) syncTableRegion(target.closest(tableRegionSelector));
}) : null;

// Recalcula se a tabela passa a rolar ao trocar o tamanho da janela, do texto ou da fonte.
export function watchTableRegions() {
  tableRegionObserver?.disconnect();
  for (const region of document.querySelectorAll(tableRegionSelector)) {
    syncTableRegion(region);
    tableRegionObserver?.observe(region);
    tableRegionObserver?.observe(region.querySelector("table"));
  }
}

export const e = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
// Busca sem distinção de maiúsculas e acentos ("Joao" encontra "João").
export const normalize = (value) =>
  String(value ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLocaleLowerCase("pt-BR");
export const percent = (value) =>
  value == null
    ? "—"
    : `${Number(value).toLocaleString("pt-BR", { maximumFractionDigits: 2 })}%`;
// Percentual nas telas do próprio aluno: no máximo 1 casa decimal, sem zero à direita
// (56,67% -> 56,7%; 70,00% -> 70%). Só a exibição arredonda; toda regra acadêmica (referência
// atingida, quanto falta) continua usando o valor bruto sem arredondar.
export const percentStudent = (value) =>
  value == null
    ? "—"
    : `${Number(value).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%`;
// Instantes operacionais têm uma única apresentação, independentemente do fuso do navegador.
// O armazenamento ISO e os cálculos de duração continuam intactos. Datas civis são tratadas
// separadamente: "2026-10-01" é um dia do calendário, não meia-noite UTC.
export const canvasTimeZone = "America/Sao_Paulo";
export const timeZoneLabel = "Horário de Brasília";
const dateStyles = {
  dateTime: { dateStyle: "short", timeStyle: "short" },
  shortDate: { day: "2-digit", month: "2-digit", year: "numeric" },
  longDate: { day: "numeric", month: "long", year: "numeric" },
  dayMonth: { day: "numeric", month: "long" },
  dayShort: { day: "2-digit", month: "2-digit" },
  monthYear: { month: "long", year: "numeric" },
  weekdayTime: { weekday: "long", hour: "2-digit", minute: "2-digit" },
  clock: { hour: "2-digit", minute: "2-digit" },
  year: { year: "numeric" },
  monthKey: { year: "numeric", month: "2-digit" },
};
const dateFormatters = Object.fromEntries(Object.entries(dateStyles).map(([style, options]) =>
  [style, new Intl.DateTimeFormat("pt-BR", { timeZone: canvasTimeZone, ...options })]));
const civilFormatters = Object.fromEntries(Object.entries(dateStyles).filter(([, options]) =>
  !options.timeStyle && !options.hour).map(([style, options]) =>
  [style, new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC", ...options })]));
const calendarDate = (year, month, day) => {
  const value = new Date(0);
  value.setUTCFullYear(+year, +month - 1, +day);
  return value.getUTCFullYear() === +year && value.getUTCMonth() === +month - 1 && value.getUTCDate() === +day ? value : null;
};

export function instant(value) {
  if (value instanceof Date) return Number.isFinite(value.getTime()) ? value : null;
  if (typeof value !== "string") return null;
  const parts = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.exec(value);
  if (!parts || !calendarDate(parts[1], parts[2], parts[3]) || +parts[4] > 23 || +parts[5] > 59 || +parts[6] > 59) return null;
  const parsed = new Date(value);
  return Number.isFinite(parsed.getTime()) ? parsed : null;
}

export function formatOperationalDate(value, style = "dateTime", fallback = "Data não informada") {
  const civil = typeof value === "string" && /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (civil) {
    const day = calendarDate(civil[1], civil[2], civil[3]);
    // Uma data sem hora não ganha uma hora presumida nem muda de dia pelo fuso.
    return day ? (civilFormatters[style] || civilFormatters.shortDate).format(day) : fallback;
  }
  const parsed = instant(value);
  return parsed ? (dateFormatters[style] || dateFormatters.dateTime).format(parsed) : fallback;
}

export const date = (value) => value
  ? formatOperationalDate(value, "dateTime", "Data indisponível") : "Ainda não publicada";
export const labels = {
  ok: "Médias na referência",
  attention: "Atenção",
  critical: "Crítico",
  graduated: "Graduado",
  insufficient: "Sem avaliação completa",
  pending: "Sem nota",
  completed: "Com nota",
  unreleased: "Não liberada",
  exempt: "Dispensada",
};
export const badge = (status) =>
  `<span class="badge ${e(status)}">${e(labels[status] || status)}</span>`;
// "1 aluno" / "2 alunos": concordância real em vez de "aluno(s)".
export const plural = (n, one, many) => `${Number(n).toLocaleString("pt-BR")} ${Number(n) === 1 ? one : many}`;

// Indicador de média do aluno (KC ou LAB) com a referência da turma. Abaixo da referência
// mostra quanto falta, calculado dos valores reais, em âmbar (progresso, não erro). Usa o
// valor sem arredondar para decidir, como o backend (grades.summary).
export function goalIndicator(label, value, reference, pending, unit) {
  const reached = value != null && value >= reference;
  const gap = value == null ? null : reference - value;
  const shown = gap == null ? null : Math.round(gap * 100) / 100;
  const status = value == null
    ? "Ainda sem atividades avaliadas"
    : reached
      ? "Referência atingida"
      : gap < 0.01
        ? "Falta menos de 0,01 ponto para a referência"
        // Em português, com decimais o singular vai até antes de 2 ("falta 1,5 ponto").
        : `${shown < 2 ? "Falta" : "Faltam"} ${shown.toLocaleString("pt-BR")} ${shown < 2 ? "ponto" : "pontos"} para a referência`;
  const tone = value == null ? "neutral" : reached ? "reached" : "below";
  const fill = Math.max(0, Math.min(100, Number(value) || 0));
  return `<article class="goal goal-${tone} goal-${unit.toLowerCase()}"><span class="goal-label">${label}</span><strong>${percentStudent(value)}</strong>
  <div class="goal-bar" aria-hidden="true"><i style="width:${fill}%"></i><b style="left:${reference}%"></b></div>
  <p class="goal-reference">Referência: ${reference}%</p><p class="goal-status">${status}</p>${pending ? `<p class="goal-note">${plural(pending, `${unit} sem nota conta`, `${unit}s sem nota contam`)} como 0%</p>` : ""}</article>`;
}
export const icon = (name, size = 20) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${
    {
      grid: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
      book: '<path d="M3 4h6a3 3 0 0 1 3 3v14a4 4 0 0 0-4-2H3zM21 4h-6a3 3 0 0 0-3 3v14a4 4 0 0 1 4-2h5z"/>',
      library: '<path d="M3 4h4v16H3zM10 4h4v16h-4zM17 5l3-1 4 15-4 1z"/>',
      clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
      upload: '<path d="M12 16V3m-5 5 5-5 5 5M4 15v5h16v-5"/>',
      users:
        '<circle cx="9" cy="8" r="3"/><path d="M3 21v-3a6 6 0 0 1 12 0v3M16 5a3 3 0 0 1 0 6m2 3a6 6 0 0 1 3 5"/>',
      arrow: '<path d="M5 12h14m-5-5 5 5-5 5"/>',
      bulb: '<path d="M9 18h6m-5 3h4M9 15a6 6 0 1 1 6 0v1H9z"/>',
      globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
      flag: '<path d="M5 21V4m0 1c4-3 7 2 12 0v10c-5 2-8-3-12 0"/>',
      external: '<path d="M14 3h7v7m0-7L10 14M10 3H3v18h18v-7"/>',
      check: '<path d="m5 12 4 4L19 6"/>',
      network:
        '<rect x="9" y="2" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="16" y="16" width="6" height="6" rx="1"/><path d="M12 8v4M5 16v-4h14v4"/>',
      out: '<path d="M9 4H4v16h5m0-8h12m-4-4 4 4-4 4"/>',
      message: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8m-8 3h5"/>',
      inbox: '<path d="M3 13l3-8h12l3 8v6H3z"/><path d="M3 13h5l1 3h6l1-3h5"/>',
    }[name] || ""
  }</svg>`;
export const demo =
  ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname) &&
  new URLSearchParams(location.search).has("demo");
// Chave geral dos links "Abrir no Canvas" (todo/02). Os links vêm do catálogo do curso da
// turma, lido pela API do Canvas (todo/12).
export const canvasLinksEnabled = true;

export function errorPanel(message, action) {
  return `<section class="panel empty" role="alert"><h2>Não foi possível carregar</h2><p>${e(message)}</p><button class="button primary" data-action="${action}">Tentar novamente</button></section>`;
}

export function positionNotice() {
  const container = $("#notices"), focused = document.activeElement;
  if (!container?.firstElementChild || !focused || focused === document.body || container.contains(focused)) return;
  const focus = focused.getBoundingClientRect();
  const overlap = ({ left, right, top, bottom }) =>
    Math.max(0, Math.min(right, focus.right + 4) - Math.max(left, focus.left - 4)) *
    Math.max(0, Math.min(bottom, focus.bottom + 4) - Math.max(top, focus.top - 4));
  delete container.dataset.placement;
  const defaultOverlap = overlap(container.getBoundingClientRect());
  if (!defaultOverlap) return;
  container.dataset.placement = "top";
  if (overlap(container.getBoundingClientRect()) >= defaultOverlap) delete container.dataset.placement;
}

export function notice(message, error = false) {
  const item = document.createElement("div");
  item.className = `notice ${error ? "error" : ""}`;
  const text = document.createElement("span");
  text.textContent = message;
  const close = document.createElement("button");
  close.className = "icon-button";
  close.type = "button";
  close.setAttribute("aria-label", "Fechar aviso");
  close.textContent = "×";
  close.addEventListener("click", () => item.remove());
  item.append(text, close);
  $("#notices").replaceChildren(item);
  positionNotice();
  setTimeout(() => item.remove(), 6500);
}

// Minutos de cada hora no agendamento do Terraform (infra/terraform/canvas-sync.tf).
const canvasSyncMinutes = [7, 22, 37, 52];
export const canvasSyncFrequency = "a cada 15 minutos";

// Próximo horário de verificação em Brasília, inclusive na virada do dia.
export function nextCanvasSync(now = new Date()) {
  const [hour, minute] = dateFormatters.clock.format(now).split(":").map(Number);
  const nextMinute = canvasSyncMinutes.find((slot) => slot > minute);
  const nextHour = hour + (nextMinute === undefined ? 1 : 0);
  const displayMinute = String(nextMinute ?? canvasSyncMinutes[0]).padStart(2, "0");
  return `${nextHour === 24 ? "amanhã" : "hoje"} às ${nextHour % 24}h${displayMinute}`;
}

// A prova descreve somente estas três etapas da sincronização acadêmica. Não é
// frescor da atividade/entregas nem autorização para lembretes ou publicação.
export function syncDiagnostics(report = state.report, formatDate = date) {
  if (!teacher() || !current()?.autoSync) return "";
  const run = report?.canvasSyncDiagnostics;
  if (!run) return report?.canvasSync
    ? '<p class="small">Diagnóstico por etapas não disponível para este registro. A última verificação informada descreve somente as notas.</p>' : "";
  const unavailable = '<p class="small" role="status">Diagnóstico por etapas indisponível. Não é possível confirmar todas as etapas desta execução.</p>';
  const labels = {
    catalog: { succeeded: "verificado", failed: "indisponível", pending: "não confirmado" },
    roster: { succeeded: "verificadas", failed: "indisponíveis", pending: "não confirmadas" },
    grades: { published: "publicadas", unchanged: "verificadas, sem mudanças", failed: "verificação falhou", skipped: "não verificadas", pending: "não confirmadas" },
  };
  const stages = run.stages || {};
  if (!["running", "succeeded", "failed"].includes(run.status)
      || Object.keys(labels).some((key) => !Object.hasOwn(labels[key], stages[key]))
      || (run.status === "succeeded" && (stages.catalog !== "succeeded" || stages.roster !== "succeeded" || !["published", "unchanged"].includes(stages.grades)))) return unavailable;
  const title = run.status === "failed" ? "Verificação por etapas incompleta"
    : run.status === "running" ? "Verificação por etapas sem conclusão registrada" : "Etapas da sincronização acadêmica verificadas";
  const at = run.finishedAt || run.startedAt;
  const when = instant(at) ? ` · ${run.finishedAt ? "conclusão" : "início"} em ${formatDate(at)}` : "";
  return `<p class="small" role="status"><strong>${title}${when}.</strong> Catálogo: ${labels.catalog[stages.catalog]}; Matrículas: ${labels.roster[stages.roster]}; Notas: ${labels.grades[stages.grades]}.</p>`;
}

export function updateInfo() {
  const r = state.report;
  const auto = !!current()?.autoSync;
  const instructor = teacher();
  if (!r?.publication) return instructor && auto && r?.canvasSyncDiagnostics
    ? `<section class="update-line" aria-label="Atualização das notas"><div>${syncDiagnostics(r)}<p class="small">${timeZoneLabel}.</p></div><button class="button secondary" data-action="refresh-report">Consultar atualização</button></section>` : "";
  const restored = r.updateKind === "restore" ? `<p>Versão restaurada. Notas originalmente publicadas em ${date(r.publication.publishedAt)}.</p>` : "";
  if (!auto) {
    const source = instructor
      ? "<p>Esta turma não tem atualização automática pelo Canvas: as notas mudam quando um CSV é publicado em Atualizar notas.</p>"
      : "<p>As notas mudam quando a equipe publica uma atualização. Entregas e correções são feitas no Canvas.</p>";
    // Sem autoSync, um SYNC antigo (de quando a sincronização estava ligada) não é mostrado.
    return `<section class="update-line" aria-label="Atualização das notas"><div><strong>Última atualização das notas: ${date(r.updatedAt || r.publication.publishedAt)}</strong><p class="small">${timeZoneLabel}.</p>${restored}${source}</div><button class="button secondary" data-action="refresh-report">Consultar atualização</button></section>`;
  }
  // "Última atualização" é quando as notas mudaram (updatedAt); a última verificação no
  // Canvas (canvasSync) só vem no relatório do instrutor.
  return `<section class="update-line" aria-label="Atualização das notas"><div><strong>Atualizado automaticamente do Canvas ${canvasSyncFrequency} (horário de Brasília)</strong>
  <dl class="sync-times"><div><dt>Última mudança nas notas</dt><dd>${date(r.updatedAt || r.publication.publishedAt)}</dd></div>${instructor && r.canvasSync ? `<div><dt>Última verificação</dt><dd>${date(r.canvasSync.at)}${r.canvasSync.status === "unchanged" ? " · sem mudanças" : ""}</dd></div>` : ""}<div><dt>Próxima verificação</dt><dd>${nextCanvasSync()}</dd></div></dl>
  ${restored}${instructor ? syncDiagnostics(r) : "<p>Uma correção feita no Canvas aparece aqui na verificação seguinte.</p>"}${r.canvasSync?.status === "failed" ? canvasSyncStatus(r.canvasSync) : ""}</div><button class="button secondary" data-action="refresh-report">Consultar atualização</button></section>`;
}

// Só o relatório do instrutor traz canvasSync (backend/portal.py); o aluno não vê falhas técnicas.
function canvasSyncStatus(sync) {
  if (!sync) return "";
  if (sync.status === "failed")
    return `<p class="sync-failed" role="status">A atualização automática pelo Canvas falhou em ${date(sync.at)}: ${e(sync.message)} As notas exibidas são da última publicação bem-sucedida.</p>`;
  return `<p class="small">Última verificação no Canvas: ${date(sync.at)} · ${sync.status === "unchanged" ? "sem mudanças" : e(sync.message)}</p>`;
}

export function gradingHelp(thresholds = { kc: 70, lab: 95 }) {
  return `<details class="grading-help"><summary>Como interpretar minhas notas?</summary><p>Uma atividade sem nota registrada pode estar aguardando entrega ou correção. O portal não confirma a entrega.</p><p>Atividades liberadas sem nota contam como zero na média. Uma nota zero registrada conta como avaliada. Atividades dispensadas ou não liberadas ficam fora do cálculo.</p><p>As referências são ${thresholds.kc}% em KCs e ${thresholds.lab}% em LABs. Estar na referência não significa que todas as atividades tenham nota.</p></details>`;
}

export function current() {
  return state.cohorts.find((c) => c.code === state.code);
}
export function teacher() {
  // Na visualização como aluno o admin vê exatamente as telas do aluno.
  return !state.studentView && !!current()?.canTeach;
}
export function admin() {
  return state.me?.roles.includes("admin");
}
export function roleLabel() {
  return admin()
    ? "Administrador e instrutor"
    : state.me?.roles.includes("instructor")
      ? "Instrutor"
      : "Aluno";
}
export function appearanceControl() {
  const preference = globalThis.portalAppearance?.preference ?? "system";
  return `<label class="appearance-control"><span>Aparência</span><select id="appearance">${
    [["system", "Sistema"], ["light", "Claro"], ["dark", "Escuro"]].map(([value, label]) =>
      `<option value="${value}"${preference === value ? " selected" : ""}>${label}</option>`).join("")
  }</select></label>`;
}
export function sessionContext() {
  if (state.me && state.studentView)
    return `<div class="session-context"><span class="role-chip">${e(roleLabel())}</span><small>Admin: ${e(state.me.email).replace("@", "@<wbr>")}</small><small class="viewing-as">Visualizando: ${e(state.studentView.name || "carregando…")}</small></div>`;
  return state.me
    ? `<div class="session-context"><span class="role-chip">${e(roleLabel())}</span><small>${e(state.me.email).replace("@", "@<wbr>")}</small></div>`
    : "";
}
// Faixa fixa enquanto o admin visualiza a conta de um aluno: deixa claro quem é quem e como sair.
export function studentViewBanner() {
  if (!state.studentView) return "";
  return `<section class="student-view-banner" role="region" aria-label="Visualização como aluno"><div><strong>Visualizando como: ${e(state.studentView.name || "carregando…")}</strong><small>Modo administrador · somente leitura</small></div><button class="button secondary" data-action="exit-student-view">Sair da visualização</button></section>`;
}
export function pageLabel() {
  return (
    {
      overview: teacher() ? "Painel do instrutor" : "Meu desempenho",
      activities: "Minhas atividades",
      "course-guide": "Guia do curso",
      practice: "Simulados AWS",
      "aws-library": "Biblioteca AWS",
      "study-journey": "Minha jornada de estudos",
      "student-pending": "Pendências do aluno",
      "reminders-batch": "Lembretes em lote",
      "activity-overview": "Visão por atividade",
      history: teacher() ? "Publicações da turma" : "Meu histórico",
      import: "Atualizar notas",
      access: "Turmas e acessos",
      reminders: "Lembretes",
      feedback: "Feedback",
      "admin-feedback": "Feedbacks",
    }[state.view] || "Meu painel"
  );
}
// No celular o menu vira barra inferior: aparece o rótulo curto, e o nome completo continua
// sendo o nome acessível do botão (visualmente oculto, não removido).
export function nav(id, label, symbol, short = label, { active = state.view === id, accessibleLabel = "" } = {}) {
  return `<button type="button" class="nav-item ${active ? "active" : ""}" data-view="${id}" ${active ? 'aria-current="page"' : ""}${accessibleLabel ? ` aria-label="${e(accessibleLabel)}"` : ""}>${icon(symbol)}<span class="nav-label">${label}</span><span class="nav-short" aria-hidden="true">${short}</span></button>`;
}

// kicker: rótulo maiúsculo opcional acima do h1. O contexto da turma já aparece fixo no
// topo (topline); o kicker só entra quando adiciona algo que o h1 e o .topline não dizem.
export function heading(kicker, title, subtitle, action = "") {
  return `<div class="page-heading"><div>${kicker ? `<span class="eyebrow">${kicker}</span>` : ""}<h1>${title}</h1>${subtitle ? `<p>${subtitle}</p>` : ""}</div>${action}</div>`;
}
export function metric(label, value, caption, kind = "") {
  return `<article class="metric ${kind}"><span>${label}</span><strong>${value}</strong><small>${caption}</small></article>`;
}
export function personalChanges(changes) {
  if (!changes) return '<p class="small">Primeira publicação disponível para comparação.</p>';
  const delta = (n) => n == null ? "sem comparação" : `${n > 0 ? "+" : ""}${Number(n).toLocaleString("pt-BR")} pontos percentuais`;
  return `<p>KCs: ${delta(changes.kc)} · LABs: ${delta(changes.lab)}</p><p>Atividades sem nota: ${e(changes.pendingBefore)} → ${e(changes.pendingAfter)}.</p>${changes.activities?.length || changes.removed?.length ? `<details><summary>Ver atividades que mudaram</summary><ul>${(changes.activities || []).map((a) => `<li><strong>${e(a.name)}</strong>: ${a.previousState ? `${e(labels[a.previousState])} ${percentStudent(a.before)}` : "Adicionada"} → ${e(labels[a.state])} ${percentStudent(a.after)}</li>`).join("")}${(changes.removed || []).map((name) => `<li>${e(name)}: removida desta publicação.</li>`).join("")}</ul></details>` : '<p class="small">Nenhuma alteração nas atividades.</p>'}`;
}
