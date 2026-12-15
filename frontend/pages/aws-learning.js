import { createLearningIndex } from "../aws-learning.js";
import { awsLibraryHref } from "../aws-library-navigation.js";
import { practiceExamPath, practiceHref } from "../practice-navigation.js";
import { practiceCertificationById, practiceCertificationForExam } from "../practice-content.js";
import { questionById, sameAnswers } from "../practice.js";
import { e, icon, plural } from "../ui.js";
import { cleanFlashcardHref } from "../aws-flashcards-navigation.js";

const response = await fetch(new URL("../data/aws-learning/learning-index.json", import.meta.url));
if (!response.ok) throw new Error("Índice de estudo indisponível.");
const learning = createLearningIndex(await response.json());

function studyHref(path) {
  const address = new URL(location.pathname, location.origin);
  if (new URLSearchParams(location.search).get("demo") === "1") address.searchParams.set("demo", "1");
  return awsLibraryHref(path, address.href);
}

function studyLink(item) {
  return `<a class="text-link learning-title" href="${e(studyHref(item.path))}" target="_blank" rel="noopener noreferrer">
    ${e(item.title)} ${icon("external", 14)}<span class="sr-only"> (abre em nova aba)</span>
  </a>`;
}

function renderPracticeFlashcards(certificationId, refs, label) {
  return refs.length ? `<a class="text-link flashcard-learning-link" href="${e(cleanFlashcardHref(certificationId, refs))}" target="_blank" rel="noopener noreferrer">
    ${e(label)} ${icon("external", 16)}<span class="sr-only"> (abre em nova aba)</span></a>` : "";
}

export const flashcardMistakes = (attempts) => learning.missedQuestions(attempts);
export const relatedQuestionCount = (ref) => learning.relatedExams(ref).reduce((total, { count }) => total + count, 0);
export const studyLearning = { reviewPlan: learning.reviewPlan, primaryReferences: learning.primaryReferences };

function typeLabel(item) {
  return `<span class="learning-type" data-learning-type="${e(item.key[0])}">${icon(item.icon, 15)}${e(item.label)}</span>`;
}

export function renderQuestionLearning(attempt, id) {
  if (!attempt || (!attempt.completedAt && (attempt.mode !== "study" || !attempt.checked.includes(id)))) return "";
  const question = questionById(id, attempt.examId);
  if (!question) return "";
  const items = learning.recommendations(attempt.examId, id);
  const answers = attempt.answers[id] || [];
  const message = sameAnswers(question, answers) ? "Aprofunde o raciocínio que levou ao acerto." :
    answers.length < question.correct.length ? "Revise o conteúdo desta questão sem resposta completa." :
      "Revise os conceitos que ajudam a entender a resposta.";
  return `<section class="learning-panel learning-question" aria-labelledby="learning-question-${id}">
    <h3 id="learning-question-${id}">Reforce seu conhecimento</h3>
    <p>${items.length ? e(message) : "As recomendações desta versão da questão estão indisponíveis."}</p>
    ${items.length ? `<ul class="learning-list">${items.map((item) => `<li>
      <div class="learning-meta">${typeLabel(item)}<span>${e(item.relevance)}</span></div>
      ${studyLink(item)}
      <p>${e(item.summary)}</p>
    </li>`).join("")}</ul>` : ""}
    ${renderPracticeFlashcards(practiceCertificationForExam(attempt.examId)?.id || "clf-c02",
      learning.questionReferences(attempt.examId, id), "Estudar com Flashcards")}
  </section>`;
}

function planRows(items) {
  return `<ul class="learning-list learning-plan-list">${items.map((item) => `<li>
    ${studyLink(item)}
    <p>${e(item.label)} · ${e(plural(item.count, "erro relacionado", "erros relacionados"))}</p>
  </li>`).join("")}</ul>`;
}

export function renderReviewPlan(attempt) {
  if (!attempt?.completedAt) return "";
  const { items, incorrect, incomplete, unmatched } = learning.reviewPlan(attempt);
  const overview = incorrect ? plural(incorrect, "resposta incorreta", "respostas incorretas") :
    incomplete ? "Nenhuma resposta completa incorreta" : "Você acertou todas as questões";
  return `<section class="learning-panel learning-plan" aria-labelledby="learning-plan-title">
    <h3 id="learning-plan-title">Seu plano de revisão</h3>
    <p>${e(overview)}${incomplete ? ` · ${e(plural(incomplete, "questão sem resposta completa", "questões sem resposta completa"))}` : ""}.</p>
    ${unmatched ? `<p>${e(plural(unmatched, "erro de uma versão sem vínculo disponível", "erros de versões sem vínculos disponíveis"))}. Consulte a revisão comentada.</p>` : ""}
    ${items.length ? `<p>Comece pelos temas relacionados aos erros desta tentativa.</p>
      ${planRows(items.slice(0, 3))}
      ${items.length > 3 ? `<details><summary>Mais conteúdos de revisão (${items.length - 3})</summary>${planRows(items.slice(3))}</details>` : ""}`
      : incomplete && !incorrect ? "<p>Consulte as questões sem resposta completa na revisão comentada.</p>" : ""}
    ${renderPracticeFlashcards(practiceCertificationForExam(attempt.examId)?.id || "clf-c02",
      [...new Set([...learning.missedQuestions([attempt]).values()].flat())], "Revisar com Flashcards")}
  </section>`;
}

// Sem <li>: a seção do domínio já fica dentro de uma lista (.practice-breakdown) e itens aninhados contariam como domínios.
function domainRows(items) {
  return `<div class="learning-list" role="list">${items.map((item) => `<div role="listitem" class="practice-domain-report-rec">
    ${studyLink(item)}
    <p>${e(item.label)} · ${e(plural(item.count, "erro relacionado", "erros relacionados"))}</p>
  </div>`).join("")}</div>`;
}

// Recomendações de estudo de um domínio: reaproveita reviewPlan sobre as questões do domínio, sem alterá-lo.
export function renderDomainRecommendations(attempt, domainId) {
  if (!attempt?.completedAt) return "";
  const examId = attempt.examId;
  const ids = attempt.questionIds.filter((id) => questionById(id, examId)?.domain === domainId);
  const { incorrect, items } = learning.reviewPlan({ ...attempt, questionIds: ids });
  if (!incorrect || !items.length) return "";
  const refs = [...new Set([...learning.missedQuestions([{ ...attempt, questionIds: ids }]).values()].flat())];
  return `<div class="learning-panel practice-domain-report-study"><h4>Para reforçar neste domínio</h4>${domainRows(items.slice(0, 2))}
    ${renderPracticeFlashcards(practiceCertificationForExam(examId)?.id || "clf-c02", refs, "Revisar este domínio com Flashcards")}</div>`;
}

function practiceRows(rows) {
  return `<ul class="learning-list learning-reverse-list">${rows.map(({ exam, level, count }) => {
    const certification = practiceCertificationById(exam.certificationId);
    const path = practiceExamPath(exam);
    return `<li><div class="learning-meta">${e(certification.code)} · ${e(level.title)}</div>
      <a class="text-link learning-title" href="${e(practiceHref(path))}" data-practice-route="${e(path)}">${e(exam.title)} <span class="sr-only">· ${e(level.title)}</span><span aria-hidden="true">→</span></a>
      <p>${e(plural(count, "questão relacionada", "questões relacionadas"))}</p>
    </li>`;
  }).join("")}</ul>`;
}

export function renderRelatedPractice(ref, layout = "") {
  const rows = learning.relatedExams(ref);
  if (!rows.length) return "";
  // Variante compacta de "Praticar", na ficha de serviço: o total de questões relacionadas fica visível e a lista
  // completa de simulados, com nível e quantidade, abre sob demanda.
  if (layout === "service") {
    const total = rows.reduce((sum, { count }) => sum + count, 0);
    return `<section class="aws-practice-item" aria-labelledby="learning-reverse-title">
      <h3 id="learning-reverse-title">Simulados que incluem este tema</h3>
      <p>${e(plural(total, "questão relacionada", "questões relacionadas"))} em ${e(plural(rows.length, "simulado", "simulados"))}. Cada simulado também trata de outros assuntos.</p>
      <details class="aws-practice-exams"><summary>Ver os simulados (${rows.length})</summary>${practiceRows(rows)}</details>
    </section>`;
  }
  return `<section class="learning-panel learning-reverse" aria-labelledby="learning-reverse-title">
    <h2 id="learning-reverse-title">Simulados que incluem este tema</h2>
    <p>Cada link abre o simulado de origem, com questões sobre este tema e outros assuntos.</p>
    ${practiceRows(rows.slice(0, 3))}
    ${rows.length > 3 ? `<details><summary>Mais simulados (${rows.length - 3})</summary>${practiceRows(rows.slice(3))}</details>` : ""}
  </section>`;
}

export function hydrateLearning(root, attempt) {
  if (!root) return;
  for (const mount of root.querySelectorAll("[data-learning-question]"))
    mount.innerHTML = renderQuestionLearning(attempt, Number(mount.dataset.learningQuestion));
  const plan = root.querySelector("[data-learning-plan]");
  if (plan) plan.innerHTML = renderReviewPlan(attempt);
  for (const mount of root.querySelectorAll("[data-learning-domain]"))
    mount.innerHTML = renderDomainRecommendations(attempt, mount.dataset.learningDomain);
  const reverse = root.querySelector("[data-learning-ref]");
  if (reverse) reverse.innerHTML = renderRelatedPractice(reverse.dataset.learningRef, reverse.dataset.practiceLayout);
}
