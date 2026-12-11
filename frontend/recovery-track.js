// Cartão "Minha trilha de recuperação" (#165, parte B). Função pura: devolve HTML, sem storage, rede ou escrita.
// O plano vem de fonte autorizada (parte D). Sem plano válido o cartão não renderiza.
import { validateRecoveryPlan } from "./recovery-contract.js";

const KIND_LABELS = { read: "Ler", compare: "Comparar", flashcards: "Flashcards", challenge: "Desafio", training: "Treino" };
const GAP_LABELS = {
  "no-challenge": "Ainda não há desafio para este tema.",
  "no-theme-filter": "Ainda não há treino filtrado por este tema.",
  "no-reference": "Ainda não há conteúdo de apoio para este passo.",
};
const SAFE_PATH = /^[a-z0-9-]{1,32}(\/[a-z0-9-]{1,48}){1,2}$/u;
const HTML_ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const esc = (value) => String(value).replace(/[&<>"']/gu, (char) => HTML_ESCAPES[char]);

// Chave estável de um passo para o progresso já calculado: "<topicId>:<índice>".
export const recoveryStepKey = (topicId, index) => `${topicId}:${index}`;

// Treino usa a rota existente de simulados. Demais refs dependem de resolveHref (parte D), que conhece a navegação da Jornada.
function defaultHref({ kind, ref }) {
  return kind === "training" && SAFE_PATH.test(ref) ? `?simulados=${encodeURIComponent(ref)}` : null;
}

function safeHref(resolveHref, step) {
  const href = (resolveHref ?? defaultHref)(step) ?? defaultHref(step);
  return typeof href === "string" && !/^\s*(javascript|data|vbscript):/iu.test(href) ? href : null;
}

function doneSet(progress) {
  const list = progress?.studyProgress?.doneSteps;
  return new Set(Array.isArray(list) ? list.filter((key) => typeof key === "string") : []);
}

function evidenceHtml(progress) {
  const count = progress?.reassessmentEvidence?.attempts;
  const body = Number.isInteger(count) && count > 0
    ? `${count} reavaliação(ões) registrada(s) no portal. O resultado aparece na área de simulados.`
    : "Sem dados";
  return `<section class="recovery-evidence" aria-labelledby="recovery-evidence-title" data-recovery-evidence>
    <h3 id="recovery-evidence-title">Evidência de reavaliação</h3><p>${esc(body)}</p></section>`;
}

function stepHtml(topic, step, index, { done, next, resolveHref, resolveLabel }) {
  const key = recoveryStepKey(topic.topicId, index);
  const state = done.has(key) ? "done" : next === key ? "next" : "todo";
  const attrs = `data-recovery-step="${esc(key)}" data-recovery-kind="${esc(step.kind)}" data-state="${state}"`;
  const label = KIND_LABELS[step.kind];
  const status = state === "done" ? " (estudado)" : state === "next" ? " (próxima ação)" : "";
  if (step.gap && step.ref === null) {
    return `<li ${attrs} data-recovery-gap="${esc(step.gap.code)}"><span class="recovery-kind">${label}</span> <span class="recovery-gap">${esc(GAP_LABELS[step.gap.code])}</span>${status}</li>`;
  }
  const href = safeHref(resolveHref, { kind: step.kind, ref: step.ref, topicId: topic.topicId });
  const label_ = typeof resolveLabel === "function" ? resolveLabel({ kind: step.kind, ref: step.ref }) : null;
  const target = `<span class="recovery-ref">${esc(typeof label_ === "string" && label_ ? label_ : step.ref)}</span>`;
  const link = href
    ? `<a class="recovery-link" href="${esc(href)}" data-recovery-ref="${esc(step.ref)}">${label}: ${target}</a>`
    : `<span class="recovery-link" data-recovery-ref="${esc(step.ref)}">${label}: ${target}</span>`;
  const gapNote = step.gap ? ` <span class="recovery-gap">${esc(GAP_LABELS[step.gap.code])}</span>` : "";
  return `<li ${attrs}${step.gap ? ` data-recovery-gap="${esc(step.gap.code)}"` : ""}>${link}${gapNote}${status}</li>`;
}

function topicHtml(topic, position, context) {
  const steps = topic.steps.map((step, index) => stepHtml(topic, step, index, context)).join("");
  return `<li class="recovery-topic" data-recovery-topic="${esc(topic.topicId)}">
    <h4>${position + 1}. ${esc(topic.title)}</h4>
    <p class="recovery-reason">${esc(topic.reason)}</p>
    <p class="recovery-estimate">Tempo indicativo: ${topic.estimateMinutes} min</p>
    <ol class="recovery-steps">${steps}</ol></li>`;
}

function nextStepKey(plan, done) {
  for (const topic of plan.topics) {
    for (let index = 0; index < topic.steps.length; index += 1) {
      const key = recoveryStepKey(topic.topicId, index);
      if (!done.has(key) && topic.steps[index].ref !== null) return key;
    }
  }
  return null;
}

// Props: { plan, progress, activeAttempt, resolveHref }
// - plan: objeto validado por validateRecoveryPlan; ausente ou inválido => "" (não renderiza).
// - progress: { studyProgress: { doneSteps: ["<topicId>:<índice>"] }, reassessmentEvidence: { attempts } | null }, já calculado.
// - activeAttempt: { path } com rota de simulado em andamento. Com ele só há o retorno à tentativa.
// - resolveLabel({ kind, ref }) => string | null: título legível do recurso; sem ele, mostra a ref.
// - resolveHref({ kind, ref, topicId }) => string | null. Sem ele, só passos de treino ganham href.
export function renderRecoveryTrack({ plan, progress, activeAttempt, resolveHref, resolveLabel } = {}) {
  if (!plan || !validateRecoveryPlan(plan).ok) return "";
  const done = doneSet(progress);
  const head = `<header><h2 id="recovery-track-title">Minha trilha de recuperação</h2></header>`;
  const open = `<section class="recovery-track" aria-labelledby="recovery-track-title" data-recovery-plan="${esc(plan.planId)}" data-recovery-revision="${plan.revision}">`;
  if (activeAttempt) {
    const path = typeof activeAttempt.path === "string" && SAFE_PATH.test(activeAttempt.path) ? activeAttempt.path : null;
    const href = path && safeHref(resolveHref, { kind: "training", ref: path, topicId: null });
    const back = href
      ? `<a class="recovery-link" href="${esc(href)}" data-recovery-return="${esc(path)}">Voltar à tentativa em andamento</a>`
      : `<span data-recovery-return="">Há uma tentativa em andamento. Volte a ela para continuar.</span>`;
    return `${open}${head}<p class="recovery-exam-note" role="status">Simulado em andamento: a trilha fica em pausa até você terminar.</p><p>${back}</p></section>`;
  }
  const next = nextStepKey(plan, done);
  const total = plan.topics.reduce((sum, topic) => sum + topic.steps.length, 0);
  const studied = plan.topics.reduce((sum, topic) => sum + topic.steps.filter((_, i) => done.has(recoveryStepKey(topic.topicId, i))).length, 0);
  const context = { done, next, resolveHref, resolveLabel };
  const complete = studied === total
    ? `<p class="recovery-complete" role="status">Passos de estudo concluídos. Isso não mede domínio do tema.</p>` : "";
  return `${open}${head}
    <section class="recovery-study" aria-labelledby="recovery-study-title" data-recovery-study>
      <h3 id="recovery-study-title">Progresso de estudo</h3>
      <p data-recovery-study-count>${studied} de ${total} passos estudados</p>${complete}</section>
    ${evidenceHtml(progress)}
    <ol class="recovery-topics">${plan.topics.map((topic, index) => topicHtml(topic, index, context)).join("")}</ol></section>`;
}
