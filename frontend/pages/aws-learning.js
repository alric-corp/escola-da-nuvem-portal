import { createLearningIndex } from "../aws-learning.js";
import { awsLibraryHref } from "../aws-library-navigation.js";
import { comparisonPath, comparisonReference, getComparison } from "../aws-comparisons/index.js";
import { challengeForReference, challengePath } from "../aws-challenges-navigation.js";
import { clfConfusionChoiceMap } from "../data/clf-confusion-choices.js";
import { decisionScenarios } from "../data/aws-library/visual/decisions.js";
import { practiceExamPath, practiceHref, practiceModePath } from "../practice-navigation.js";
import { practiceCertificationById, practiceCertificationForExam, practiceExamById } from "../practice-content.js";
import { practiceResult, questionById, sameAnswers } from "../practice.js";
import { e, icon, plural } from "../ui.js";
import { cleanFlashcardHref } from "../aws-flashcards-navigation.js";

const response = await fetch(new URL("../data/aws-learning/learning-index.json", import.meta.url));
if (!response.ok) throw new Error("Índice de estudo indisponível.");
const learning = createLearningIndex(await response.json());

function studyHref(path, fragment = "") {
  const address = new URL(location.pathname, location.origin);
  if (new URLSearchParams(location.search).get("demo") === "1") address.searchParams.set("demo", "1");
  return awsLibraryHref(path, address.href) + (fragment ? `#${fragment}` : "");
}

function studyLink(item, actionId) {
  const attributes = actionId ? `class="button primary" id="${e(actionId)}" data-learning-recovery-action` : 'class="text-link learning-title"';
  return `<a ${attributes} href="${e(studyHref(item.path, item.fragment))}" target="_blank" rel="noopener noreferrer">
    ${e(item.title)} ${icon("external", 14)}<span class="sr-only"> (abre em nova aba)</span>
  </a>`;
}

function renderPracticeFlashcards(certificationId, refs, label) {
  return refs.length ? `<a class="text-link flashcard-learning-link" href="${e(cleanFlashcardHref(certificationId, refs))}" target="_blank" rel="noopener noreferrer">
    ${e(label)} ${icon("external", 16)}<span class="sr-only"> (abre em nova aba)</span></a>` : "";
}

export const flashcardMistakes = (attempts) => learning.missedQuestions(attempts);
export const relatedQuestionCount = (ref) => learning.relatedExams(ref).reduce((total, { count }) => total + count, 0);
export const relatedDomains = (ref) => learning.relatedDomains(ref);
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

function editorialContrast(attempt, exam, question, answers) {
  const map = clfConfusionChoiceMap;
  if (exam.certificationId !== map.certificationId || question.correct.length !== 1 ||
      answers[0] === question.correct[0]) return null;
  const row = map.rows.find(({ examId, bankVersion, questionId }) =>
    examId === attempt.examId && bankVersion === exam.bankId && questionId === question.id);
  const refs = [row?.options?.[answers[0]], row?.options?.[question.correct[0]]];
  if (!refs.every(Boolean) || refs[0] === refs[1]) return null;
  const [chosen, correct] = refs.map((ref) => {
    const [kind, slug] = ref.split(":");
    return kind === "s" || kind === "f" ? comparisonReference([kind === "s" ? "service" : "fundamental", slug]) : null;
  });
  if (!chosen || !correct) return null;
  const comparison = map.contrasts.find(({ chosenRef, correctRef }) => refs.includes(chosenRef) && refs.includes(correctRef));
  const group = comparison?.contrastRef.startsWith("c:") && getComparison(comparison.contrastRef.slice(2));
  if (!group) return { chosen, correct, refs };
  const ids = group.participants.filter(({ ref: [kind, slug] }) =>
    refs.includes(`${kind === "service" ? "s" : "f"}:${slug}`)).map(({ id }) => id);
  if (ids.length !== 2) return { chosen, correct, refs };
  const key = comparison.contrastRef, path = comparisonPath(group, ids);
  if (group.practice?.length || group.decisionScenarios?.length) {
    return { chosen, correct, refs, action: { key, path, title: "Praticar a escolha no Comparador", fragment: "aws-library-compare-scenarios" } };
  }
  const topic = group.practiceAt && comparisonReference(["fundamental", group.practiceAt]);
  const action = topic && Object.hasOwn(decisionScenarios, group.practiceAt)
    ? { key: `f:${group.practiceAt}`, path: topic.path, title: "Praticar na ficha " + topic.title, fragment: "aws-library-foundation-practice" }
    : { key, path, title: "Consultar o Comparador" };
  return { chosen, correct, refs, action };
}

// A tela de resultado monta esta seção exclusivamente em erros completos, após consultar a guarda de histórico e exame.
export function renderQuestionRecovery(attempt, id, moreOpen = false) {
  if (!attempt?.completedAt) return "";
  const exam = practiceExamById(attempt.examId), question = questionById(id, attempt.examId);
  const answers = attempt.answers[id] ?? [];
  if (!exam || !question || answers.length !== question.correct.length) return "";
  const sameVersion = (attempt.bankVersion ?? attempt.examId) === exam.bankId;
  const contrast = sameVersion ? editorialContrast(attempt, exam, question, answers) : null;
  const items = sameVersion ? learning.recommendations(exam.id, id).filter(({ key, title, path }) => key && title && path) : [];
  const action = contrast?.action ?? items[0];
  const other = items.filter(({ key, path }) => key !== action?.key && path !== action?.path);
  const refs = sameVersion ? learning.questionReferences(exam.id, id) : [];
  const challenge = [...(contrast?.refs ?? []), ...refs].map(challengeForReference).find(Boolean);
  const hasSupport = other.length || refs.length || challenge;
  return `<section class="learning-panel learning-question" data-learning-recovery-panel aria-labelledby="learning-question-${id}">
    <h3 id="learning-question-${id}">Reforce seu conhecimento</h3>
    ${contrast ? `<p data-learning-contrast>Nesta questão, você escolheu ${e(contrast.chosen.title)}. O requisito pedia ${e(contrast.correct.title)}.</p>` : ""}
    ${action ? `<p>${studyLink(action, `practice-recovery-action-${id}`)}</p>` : "<p>As recomendações desta versão da questão estão indisponíveis.</p>"}
    ${hasSupport ? `<details data-learning-recovery-supports${moreOpen ? " open" : ""}>
      <summary id="practice-recovery-supports-${id}">Outros apoios</summary>
      ${other.length ? `<ul class="learning-list">${other.map((item) => `<li>${studyLink(item)}<p>${e(item.summary)}</p></li>`).join("")}</ul>` : ""}
      ${renderPracticeFlashcards(exam.certificationId, refs, "Estudar com Flashcards")}
      ${challenge ? `<p>${studyLink({ path: challengePath(challenge.id), title: challenge.title })}</p>` : ""}
    </details>` : ""}
  </section>`;
}

function planRows(items) {
  return `<ul class="learning-list learning-plan-list">${items.map((item) => `<li>
    ${studyLink(item)}
    <p>${e(item.label)} · ${e(plural(item.count, "erro relacionado", "erros relacionados"))}</p>
  </li>`).join("")}</ul>`;
}

// O reviewPlan usa as escolhas locais. Contagens iguais podem ocultar erros em questões diferentes.
function matchesSavedResult(attempt) {
  if (!attempt.remoteResult) return true;
  const saved = practiceResult(attempt);
  const local = practiceResult({ ...attempt, remoteResult: null });
  return saved.unanswered === local.unanswered && saved.incorrect === local.incorrect &&
    saved.wrongIds.every((id) => local.wrongIds.includes(id));
}

function planGuidance(attempt) {
  if (!matchesSavedResult(attempt))
    return "<p>As respostas disponíveis não coincidem com o resultado. Consulte a revisão comentada.</p>";
  const { items, incorrect, incomplete, unmatched } = learning.reviewPlan(attempt);
  if (!incorrect && !incomplete)
    return "<p>Você acertou todas as questões. Na revisão, selecione “Todas” para conferir seu raciocínio.</p>";
  if (!incorrect) {
    const id = practiceResult(attempt).wrongIds[0];
    return `<p>Comece pela primeira questão incompleta. Confira quantas alternativas o enunciado pede.</p>
      <a class="text-link" href="#practice-review-item-${id}" data-practice-review-section>Revisar questão ${attempt.questionIds.indexOf(id) + 1}</a>`;
  }
  const [first, ...others] = items;
  const action = first?.key.startsWith("c:") ? "Comparar serviços" : "Revisar conceito";
  const overview = plural(incorrect, "resposta incorreta", "respostas incorretas");
  return `<p>${e(overview)}${incomplete ? ` · ${e(plural(incomplete, "questão sem resposta completa", "questões sem resposta completa"))}` : ""}.</p>
    ${unmatched ? `<p>${e(plural(unmatched, "erro de uma versão sem vínculo disponível", "erros de versões sem vínculos disponíveis"))}. Consulte a revisão comentada.</p>` : ""}
    ${first ? `<ul class="learning-list learning-plan-list practice-plan-lead"><li>
      <p>Comece por <strong>${e(first.title)}</strong>.</p>
      <p>${e(plural(first.count, "erro relacionado", "erros relacionados"))} a esse tema.</p>
      ${studyLink({ ...first, title: action })}
    </li></ul>
    ${others.length ? `<details><summary>Outros temas para revisar (${others.length})</summary>${planRows(others)}</details>` : ""}
    ${renderPracticeFlashcards(practiceCertificationForExam(attempt.examId)?.id || "clf-c02",
      [...new Set([...learning.missedQuestions([attempt]).values()].flat())], "Revisar com Flashcards")}` : ""}`;
}

export function renderReviewPlan(attempt) {
  if (!attempt?.completedAt) return "";
  return `<section class="learning-panel learning-plan" aria-labelledby="learning-plan-title">
    <h3 id="learning-plan-title">Seu plano de revisão</h3>
    ${planGuidance(attempt)}
  </section>`;
}

// Sem <li>: a seção do domínio já fica dentro de uma lista (.practice-breakdown) e itens aninhados contariam como domínios.
function domainRows([first, second], flashcards) {
  const recommendation = (item) => `${studyLink(item)}
    <p>${e(item.label)} · ${e(plural(item.count, "erro relacionado", "erros relacionados"))}</p>`;
  return `<div class="learning-list" role="list">
    <div role="listitem" class="practice-domain-report-rec">${recommendation(first)}</div>
    ${second ? `<div role="listitem" class="practice-domain-report-rec">
      <details><summary>Mais opções de estudo</summary>${recommendation(second)}${flashcards}</details>
    </div>` : ""}
  </div>${second ? "" : flashcards}`;
}

// Recomendações de estudo de um domínio: reaproveita reviewPlan sobre as questões do domínio, sem alterá-lo.
export function renderDomainRecommendations(attempt, domainId) {
  if (!attempt?.completedAt || !matchesSavedResult(attempt)) return "";
  const examId = attempt.examId;
  const ids = attempt.questionIds.filter((id) => questionById(id, examId)?.domain === domainId);
  const { incorrect, items } = learning.reviewPlan({ ...attempt, questionIds: ids });
  if (!incorrect || !items.length) return "";
  const refs = [...new Set([...learning.missedQuestions([{ ...attempt, questionIds: ids }]).values()].flat())];
  const flashcards = renderPracticeFlashcards(practiceCertificationForExam(examId)?.id || "clf-c02", refs, "Revisar este domínio com Flashcards");
  return `<div class="learning-panel practice-domain-report-study"><h4>Para reforçar neste domínio</h4>
    ${domainRows(items, flashcards)}</div>`;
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
  const [primaryDomain] = learning.relatedDomains(ref);
  const quickPath = primaryDomain ? practiceModePath(primaryDomain.certificationId, "quick", primaryDomain.id) : "";
  // Variante compacta de "Praticar", na ficha de serviço: o total de questões relacionadas fica visível e a lista
  // completa de simulados, com nível e quantidade, abre sob demanda.
  if (layout === "service") {
    const total = rows.reduce((sum, { count }) => sum + count, 0);
    const quickItem = primaryDomain ? `<section class="aws-practice-item" data-learning-quick-domain="${e(primaryDomain.id)}" aria-labelledby="learning-quick-title" data-challenge-hints data-study-guidance hidden>
      <h3 id="learning-quick-title">Treino rápido por domínio</h3>
      <p>Até 10 questões de ${e(primaryDomain.title)} sem limite de tempo.</p>
      <a class="text-link" href="${e(practiceHref(quickPath))}" data-practice-route="${e(quickPath)}">Abrir treino rápido ${icon("arrow", 16)}</a>
    </section>` : "";
    const journeyItem = `<section class="aws-practice-item" aria-labelledby="learning-journey-title">
      <h3 id="learning-journey-title">Minha jornada de estudos</h3>
      <p>Acesse o seu plano e veja a próxima etapa.</p>
      <button type="button" class="text-link" id="learning-journey-return" data-study-journey-return><span data-study-journey-return-label>Abrir minha Jornada de estudos</span> ${icon("arrow", 16)}</button>
    </section>`;
    return `<section class="aws-practice-item" aria-labelledby="learning-reverse-title">
      <h3 id="learning-reverse-title">Simulados que incluem este tema</h3>
      <p>${e(plural(total, "questão relacionada", "questões relacionadas"))} em ${e(plural(rows.length, "simulado", "simulados"))}. Cada simulado também trata de outros assuntos.</p>
      <details class="aws-practice-exams"><summary>Ver os simulados (${rows.length})</summary>${practiceRows(rows)}</details>
    </section>${quickItem}${journeyItem}`;
  }
  const continuePanel = primaryDomain ? `<section class="learning-panel learning-continue" data-learning-quick-domain="${e(primaryDomain.id)}" aria-labelledby="learning-quick-title">
    <h2 id="learning-quick-title">Treino rápido por domínio</h2>
    <p>Pratique até 10 questões de ${e(primaryDomain.title)} sem limite de tempo ou acompanhe seu plano.</p>
    <div class="learning-continue-actions">
      <a class="text-link learning-title" href="${e(practiceHref(quickPath))}" data-practice-route="${e(quickPath)}" data-challenge-hints data-study-guidance hidden>Abrir treino rápido · Domínio ${e(primaryDomain.id)} <span aria-hidden="true">→</span></a>
      <button type="button" class="text-link learning-title" id="learning-journey-return" data-study-journey-return><span data-study-journey-return-label>Abrir minha Jornada de estudos</span> <span aria-hidden="true">→</span></button>
    </div>
  </section>` : "";
  return `<section class="learning-panel learning-reverse" aria-labelledby="learning-reverse-title">
    <h2 id="learning-reverse-title">Simulados que incluem este tema</h2>
    <p>Cada link abre o simulado de origem, com questões sobre este tema e outros assuntos.</p>
    ${practiceRows(rows.slice(0, 3))}
    ${rows.length > 3 ? `<details><summary>Mais simulados (${rows.length - 3})</summary>${practiceRows(rows.slice(3))}</details>` : ""}
  </section>${continuePanel}`;
}

export function hydrateLearning(root, attempt) {
  if (!root) return;
  for (const mount of root.querySelectorAll("[data-learning-question]")) {
    const id = Number(mount.dataset.learningQuestion);
    const open = mount.querySelector("[data-learning-recovery-supports]")?.open ?? mount.dataset.learningRecovery === "open";
    mount.innerHTML = mount.hasAttribute("data-learning-recovery")
      ? renderQuestionRecovery(attempt, id, open) : renderQuestionLearning(attempt, id);
  }
  const plan = root.querySelector("[data-learning-plan]");
  if (plan) plan.innerHTML = renderReviewPlan(attempt);
  for (const mount of root.querySelectorAll("[data-learning-domain]"))
    mount.innerHTML = renderDomainRecommendations(attempt, mount.dataset.learningDomain);
  const reverse = root.querySelector("[data-learning-ref]");
  if (reverse) reverse.innerHTML = renderRelatedPractice(reverse.dataset.learningRef, reverse.dataset.practiceLayout);
}
