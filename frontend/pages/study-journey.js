import { recallLabels } from "../aws-flashcards.js";
import { awsLibraryHref } from "../aws-library-navigation.js";
import { flashcardRoute } from "../aws-flashcards-navigation.js";
import { practiceGuideCertifications, practiceGuidePath, practiceHref, practiceModePath } from "../practice-navigation.js";
import { studyGoalLimits } from "../study-journey-storage.js";
import { studyStartPath } from "../data/aws-library/clf-c02/start-path.js";
import { e, formatOperationalDate, icon, percentStudent, plural } from "../ui.js";
import { challengeForReference, challengePath } from "../aws-challenges-navigation.js";
import { studyStartProgressMessage } from "./aws-library.js";
import { recoveryStepKey, renderRecoveryTrack } from "../recovery-track.js";
import { resolveStep } from "../recovery-content.js";
import { withStudyConfirmation } from "../study-confirmation.js";
import { studyDomainTrends } from "./study-domain-trends.js";

const modeLabels = { study: "Modo prática", exam: "Modo exame" };
const modes = Object.entries(modeLabels);
const contentLabels = { s: "Serviços estudados", f: "Fundamentos estudados", c: "Comparações estudadas" };
const goalFields = [
  ["flashcardsPerDay", "Flashcards por dia"],
  ["contentsPerWeek", "Conteúdos por semana"],
  ["examsPerWeek", "Simulados completos por semana"],
];

const nextReviewFormat = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" });

function actionAttrs({ area, path, entry, resultId, kind, examId, questionIds }) {
  if (area === "practice") {
    const entryAttr = entry ? ` data-practice-entry="${e(entry)}"` : "";
    const resultAttr = resultId ? ` data-practice-result="${e(resultId)}"` : "";
    // #192: o treino de confirmação leva as questões escolhidas pela máquina O4 (modo estudo, sem tempo).
    const planAttr = kind === "study-confirmation" ? ` data-practice-plan="${e(JSON.stringify([examId, questionIds]))}"` : "";
    return `href="${e(practiceHref(path))}" data-practice-route="${e(path)}"${entryAttr}${resultAttr}${planAttr}`;
  }
  return `href="${e(awsLibraryHref(path))}" data-aws-library-path="${e(path)}"`;
}

function actionLink(action, label, className = "text-link", accessibleLabel = "", id = "") {
  const origin = id && action.area === "library" ? " data-study-journey-origin" : "";
  return `<a${id ? ` id="${e(id)}"` : ""}${origin} class="${className}" ${actionAttrs(action)}${accessibleLabel ? ` aria-label="${e(accessibleLabel)}"` : ""}>${e(label)}</a>`;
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

// N5 (#65): uma ação principal por vez. A ordem das classes é a de recommendationPlan (retomar, Flashcards devidos, tema
// com erro, próxima leitura, treino) com a O4 da #225 na vaga livre ou no lugar do Treino rápido. Não há pontuação
// combinada: a página só aplica as portas e a deduplicação por tema e por destino.
const queueMessages = {
  "history-loading": "Confirmando seu histórico de simulados. A próxima ação aparece quando a confirmação terminar.",
  "history-unavailable": "Não foi possível confirmar seu histórico de simulados agora. As sugestões voltam assim que conseguirmos consultá-lo. A Biblioteca, os Simulados e os Flashcards continuam no menu.",
};

/**
 * Portas e deduplicação da fila (N5). Exame em andamento conhecido: só a retomada (D-1). Histórico de tentativas não
 * confirmado, inclusive offline ou indisponível: fila suspensa (G-1, opção A). Com histórico confirmado: cada tema e cada
 * destino aparecem uma vez, e o tema com trilha individual da #165 fica com a trilha.
 */
export function journeyNextActions(recommendations, { examResume = null, attemptHistoryReady = true, attemptHistoryUnavailable = false,
  prescribed = new Set() } = {}) {
  if (examResume) return { state: "exam", actions: [examResume] };
  if (!attemptHistoryReady) return { state: attemptHistoryUnavailable ? "history-unavailable" : "history-loading", actions: [] };
  const topics = new Set(), destinations = new Set();
  const actions = recommendations.filter((item) => {
    const topic = item.topicRef ?? (item.area === "library" && /^[sfc]:/.test(item.key) ? item.key : null);
    const destination = `${item.area}:${item.path}:${item.kind === "study-confirmation" ? JSON.stringify(item.questionIds) : ""}`;
    if ((topic && (topics.has(topic) || (prescribed.has(topic) && item.kind !== "resume"))) || destinations.has(destination)) return false;
    if (topic) topics.add(topic);
    destinations.add(destination);
    return true;
  });
  return { state: actions.length ? "ready" : "empty", actions };
}

// N1 (#65): atividades prioritárias, que a orientação logística nunca passa para trás. São a retomada, os Flashcards
// devidos, o tema com erros recentes e a confirmação espaçada da O4 (#225), além da trilha individual da #165.
const priorityKinds = new Set(["resume", "review", "difficulty", "study-confirmation", "study-confirmation-practice"]);

/**
 * Orientação logística da N1 sobre a fila já composta pela N5. As portas da N5 valem primeiro: durante o exame (D-1) e
 * com o histórico não confirmado (G-1, opção A) nada muda. Sem atividade prioritária, a orientação vira a ação principal,
 * à frente só da próxima leitura e do Treino rápido. Com atividade prioritária, ela fica em «Outras atividades»: no fim da
 * fila, ou separada (`deferred`) quando a única prioridade é a trilha da #165, que aparece logo abaixo.
 */
export function withExamLogistics(queue, logistics, { prescribed = new Set() } = {}) {
  if (!logistics || !["ready", "empty"].includes(queue.state)) return { ...queue, deferred: null };
  const priority = queue.actions.some(({ kind }) => priorityKinds.has(kind));
  if (!priority && !prescribed.size) return { state: "ready", actions: [logistics, ...queue.actions], deferred: null };
  if (queue.actions.length) return { ...queue, actions: [...queue.actions, logistics], deferred: null };
  return { ...queue, deferred: logistics };
}

// N1: dias até a data pretendida, uma linha só, no topo de «O que estudar hoje». A data fica nas metas.
function examCountdown(timing) {
  if (!timing) return "";
  const date = `<time datetime="${e(timing.date)}">${e(timing.date.split("-").reverse().join("/"))}</time>`;
  const text = timing.days === 0 ? `A data pretendida da prova é hoje, ${date}.`
    : `${timing.days === 1 ? "Falta" : "Faltam"} <strong>${e(plural(timing.days, "dia", "dias"))}</strong> para a data pretendida da prova, ${date}.`;
  return `<p class="study-journey-countdown" data-study-exam-days="${e(timing.days)}">${text}</p>`;
}

// O plano já vem ordenado. Só descrevemos como continuar a atividade selecionada.
function continuation(action, nextReading, contents) {
  switch (action.kind) {
    case "resume": return action.entry === "resume"
      ? "Ao terminar, confira o resultado e as explicações das questões."
      : "Ao terminar a sessão, confira o resumo dos cartões.";
    case "review": return "Ao revisar, avalie o que lembrou para programar as próximas revisões.";
    case "difficulty": return contents?.[action.key]?.studiedAt || contents?.[action.key]?.studied
      ? "Releia o conceito, pratique e volte aqui para acompanhar o tema."
      : "Marque a leitura como concluída. Depois, pratique e volte aqui para acompanhar o tema.";
    case "reading": return nextReading?.completed + 1 < nextReading?.total
      ? "Marque a leitura como concluída e volte aqui para seguir no percurso."
      : "Marque a leitura como concluída e volte à Jornada para escolher como praticar.";
    case "study-confirmation": return "Confira quantas questões acertou e volte aqui para ver se vale revisar o tema.";
    case "quick":
    case "study-confirmation-practice": return "Escolha o domínio e a dificuldade. Ao terminar, confira as explicações.";
    case "logistics": return "Volte à Jornada para continuar seus estudos.";
    default: return "";
  }
}

function readingReason({ completed, total, key }, library) {
  const progress = completed ? `Você concluiu ${completed} de ${total} leituras. ` : "";
  if (library?.lastViewed?.key === key) return `${progress}Você já abriu esta leitura e pode continuar por ela.`;
  return completed ? `${progress}Esta é a próxima do percurso.` : "É a base para entender os serviços da AWS.";
}

function nextActions(certification, { state, actions, deferred = null }, { nextReading, library, contents, challenge, readingLoaded, readingStatus,
  confirmationCycle = "", pendingExpanded = false, attemptsCompleted = 0, prescribed = new Set(), examTiming = null }) {
  const [first, ...other] = actions;
  const open = state === "ready";
  const readingListed = nextReading && actions.some(({ key, topicRef }) => (topicRef ?? key) === nextReading.key);
  const primaryReading = first?.kind === "reading" && nextReading?.key === first.key;
  const additionalReading = open && nextReading && !readingListed && !prescribed.has(nextReading.key) && { ...nextReading, area: "library" };
  const caption = { resume: first?.entry === "resume" ? "Retomar simulado" : "Retomar Flashcards",
    review: "Revisar cartões", difficulty: "Ler conteúdo", reading: "Ler conteúdo", quick: "Configurar treino",
    "study-confirmation": "Começar confirmação", "study-confirmation-practice": "Configurar treino", logistics: "Abrir o Guia" };
  const kind = { resume: "Continue de onde parou", review: "Revisão programada", difficulty: "Tema ligado a erros recentes", reading: "Leitura", quick: "Prática",
    "study-confirmation": "Confirmação espaçada", "study-confirmation-practice": "Prática", logistics: "Preparação da prova" };
  const listed = deferred ? [...other, deferred] : other;
  const pendingCount = listed.length + (additionalReading ? 1 : 0);
  const confirmation = listed.some(({ kind }) => kind === "study-confirmation");
  const difficultyNote = open && actions.some(({ kind }) => kind === "difficulty");
  const pathProgress = open && !primaryReading && nextReading?.completed
    ? `${nextReading.completed} de ${nextReading.total} leituras concluídas no percurso inicial.` : "";
  const libraryNote = open && !nextReading && readingLoaded &&
    studyStartPath.every((key) => contents?.[key]?.studied || contents?.[key]?.studiedAt);
  const details = pendingCount || pathProgress || difficultyNote || libraryNote;
  const empty = state === "empty" && (attemptsCompleted
    ? "Nada pendente agora. Quando houver uma revisão ou atividade em andamento, ela aparece aqui. Você pode escolher um tema na Biblioteca."
    : "Ainda não há tentativas concluídas para indicar um tema. Conclua um treino ou simulado, ou escolha um tema na Biblioteca.");
  const after = open && continuation(first, nextReading, contents);
  const start = primaryReading && !nextReading.completed && !attemptsCompleted && !prescribed.size &&
    !Object.values(library?.studied ?? {}).some(Boolean);
  return `<section class="study-journey-plan" aria-labelledby="study-journey-plan-title" data-study-journey-queue="${e(state)}">
    <h2 id="study-journey-plan-title">O que estudar hoje</h2>
    ${open || state === "empty" ? examCountdown(examTiming) : ""}
    ${first ? `<div class="study-journey-next">
      <div><p class="study-journey-action-kind">${primaryReading
        ? `Comece por aqui · Leitura ${nextReading.position} de ${nextReading.total}` : e(kind[first.kind])}</p>
        <h3>${e(first.title)}</h3></div>
      <p class="study-journey-why">${primaryReading ? e(readingReason(nextReading, library))
        : first.kind === "resume" ? e(first.reason) : `<span>Por que esta ação:</span> ${e(first.reason)}`}</p>
      ${actionLink(first, caption[first.kind], "button primary", "", "study-journey-next-action")}
      ${after ? `<p class="study-journey-after">${icon("arrow", 18)}<span>${e(after)}</span></p>` : ""}
    </div>` : queueMessages[state] ? `<p class="study-journey-empty" role="status" data-study-journey-wait>${e(queueMessages[state])}</p>`
      : `<p>${e(empty)}</p>
      ${actionLink({ area: "library", path: certification.id }, "Explorar a Biblioteca AWS", "button primary", "", "study-journey-next-action")}`}
    ${state === "exam" ? '<p class="study-journey-note">Durante um simulado em modo exame, a Jornada mostra só a retomada. As outras atividades voltam quando ele terminar.</p>' : ""}
    ${start ? `<p class="study-journey-start"><strong>Estude</strong> na Biblioteca, <strong>pratique</strong> com explicações após cada resposta ou <strong>simule</strong> a prova no modo exame, com resultado no fim.</p>` : ""}
    ${details ? `<details id="study-journey-pending" class="study-journey-disclosure study-journey-pending"${pendingExpanded ? " open" : ""}>
      <summary id="study-journey-pending-toggle">${pendingCount ? e(`Outras atividades (${pendingCount}) e progresso`) : "Progresso do percurso"}${confirmation ? " · Confirmação disponível" : ""}</summary>
      ${pendingCount ? `<ul class="study-journey-list study-journey-plan-list">${listed.map((item) =>
        `<li data-study-recommendation><p class="study-journey-action-kind">${kind[item.kind]}</p>
          ${actionLink(item, item.title, "text-link", "", `study-journey-option-${item.kind}`)}<p>${e(item.reason)}</p></li>`).join("")}
        ${additionalReading ? `<li><p class="study-journey-action-kind">Percurso inicial</p>
          ${actionLink(additionalReading, additionalReading.title, "text-link", "", "study-journey-option-reading")}
          <p>Leitura ${additionalReading.position} de ${additionalReading.total} em “Comece por aqui”.</p></li>` : ""}</ul>` : ""}
      ${pathProgress ? `<p class="study-journey-note">${e(pathProgress)}</p>` : libraryNote ? '<p class="study-journey-note">Percurso inicial concluído.</p>' : ""}
      ${difficultyNote ?
        `<p class="study-journey-note">Acertar a mesma questão em uma nova tentativa concluída retira a questão de “Revisar meus erros”. O tema ainda pode aparecer aqui por causa dos erros recentes.</p>` : ""}
    </details>` : ""}
    ${confirmationCycle}
    ${!readingLoaded && open ? `<p role="status">${e(studyStartProgressMessage(readingStatus))}</p>` : ""}
    ${challenge && open ? `<p class="study-journey-challenge">Desafio opcional · ${actionLink({ area: "library", path: challengePath(challenge.id) },
      challenge.title.toLocaleLowerCase("pt-BR"), "text-link", "", "study-journey-next-challenge")}</p>` : ""}
  </section>`;
}

// #192 (O4) · confirmação espaçada. A máquina (study-confirmation.js) decide estado, intervalo, amostra e acerto;
// aqui só se descreve o que ela devolveu, dentro de «O que estudar hoje», sem painel próprio.

// Estado da #165 no formato que withStudyConfirmation espera. Prescrição em resolução ou indisponível suprime a O4.
function prescriptionStatus(recoveryState, recoveryPlan, recoverySynced) {
  if (recoveryState === "ready") return { status: "ready", topicRefs: [...prescribedRefs(recoveryPlan)] };
  if (recoveryState === "error") return { status: "unavailable" };
  if (recoveryState === "loading" || (recoveryState === "idle" && recoverySynced)) return { status: "loading" };
  return null;
}

// O4 já validou o instante do estudo. A data pode vir da leitura ou da prática posterior ao erro.
// Sem a projeção de leituras da mesma conta, não atribuímos a origem.
function studyRecord(topic, contents, at = topic.studiedAt) {
  const source = topic.reason === "reading-unavailable" ? "Prática registrada"
    : !contents ? "Estudo registrado"
      : contents[topic.topicRef]?.studiedAt === at ? "Leitura concluída" : "Prática registrada";
  return `${source} em ${formatOperationalDate(new Date(at), "dayShort", "")}`;
}

function confirmationAction(action, topic, entry, contents) {
  if (action.kind === "study-confirmation") {
    return { ...action, title: `Confirmar o estudo de ${entry.title}`,
      reason: `${studyRecord(topic, contents)}, após o erro de ${formatOperationalDate(new Date(topic.errorAt), "dayShort", "")}. Já se passaram pelo menos 24 horas. Encontramos ${plural(action.questionIds.length, "questão que não aparece", "questões que não aparecem")} no seu histórico disponível. Vamos testar o que você aprendeu?` };
  }
  return { ...action, title: "Treino rápido · prática comum",
    reason: `${fallbackCause(topic.reason, entry.title)} Este treino serve para praticar e não conta como confirmação.` };
}

// Só descrevemos falta de questões quando o motor pôde consultar o histórico.
function fallbackCause(reason, name) {
  if (reason === "insufficient-stock") return `Ainda não há questões suficientes sobre ${name} que não apareçam no seu histórico disponível.`;
  if (reason === "history-unavailable") return "Não foi possível consultar suas tentativas agora.";
  if (reason === "reading-unavailable") return "Não foi possível consultar suas leituras agora.";
  if (reason === "start-time-unavailable") return "Falta a hora de início de uma tentativa. Ainda não dá para conferir o intervalo de 24 horas.";
  return "Ainda não conseguimos verificar quais questões aparecem no seu histórico.";
}

// Uma linha por tema, no máximo três, na ordem da O4. Um resultado insuficiente reinicia o ciclo.
// Nesse caso o erro atual já é o da nova tentativa e o estudo anterior vem do próprio resultado.
function confirmationLine(topic, entry, contents, planned, quickListed) {
  const { state, reason, result, topicRef } = topic;
  const line = (status, record, message, action = "") =>
    `<li data-study-confirmation-state="${status}"><strong>${e(entry.title)}</strong>
      <p class="study-journey-note">${e(record)}</p><p>${e(message)}</p>${action}</li>`;
  const reread = entry.path && !planned.has(topicRef)
    ? actionLink({ area: "library", path: entry.path }, `Reestudar ${entry.title}`, "text-link", "", `study-journey-restudy-${topicRef}`) : "";
  if (state === "resultado-posterior" && result) {
    const sample = `Em ${result.date}, você acertou ${result.correct} de ${plural(result.total, "questão", "questões")}.`;
    return result.passed
      ? line("confirmado", studyRecord(topic, contents, result.studiedAt), `Compreensão confirmada nessas questões. ${sample}`)
      : line("reestudo", studyRecord(topic, contents, result.studiedAt), `${sample} Vale revisar o tema e tentar de novo pelo menos 24 horas depois de estudar.`, reread);
  }
  const error = `Erro em ${formatOperationalDate(new Date(topic.errorAt), "dayShort", "")}`;
  if (state === "erro-recente" && reason === "need-study") {
    return line("erro", error, "Revise o conceito e depois pratique para ver o que aprendeu.", reread);
  }
  if (!topic.studiedAt) return "";
  const record = `${error} · ${studyRecord(topic, contents)}`;
  if (state === "estudado" && reason === "spacing") {
    // O horário exibido não tem segundos. O minuto anterior ao limite ainda não é elegível.
    const checkAt = new Date(Math.ceil(topic.eligibleAt / 60_000) * 60_000);
    return line("intervalo", record, `A confirmação exige pelo menos 24 horas após o estudo. A partir de ${formatOperationalDate(checkAt, "dateTime", "")} (Brasília), vamos verificar se há questões para confirmar o que você aprendeu.`);
  }
  if (state === "elegivel") {
    return line("elegivel", record, "O intervalo de 24 horas já passou. A confirmação pode aparecer entre as próximas atividades.");
  }
  const status = { "insufficient-stock": "pratica-comum", "exposure-unavailable": "nao-verificado",
    "start-time-unavailable": "nao-verificado", "reading-unavailable": "leitura-indisponivel" }[reason];
  if (state !== "estudado" || !status) return "";
  const practice = topic.action?.kind === "study-confirmation-practice"
    ? ` Você pode usar o Treino rápido${quickListed ? "" : " em Simulados AWS"} para praticar, sem confirmar o tema.` : "";
  return line(status, record, `${fallbackCause(reason, "este tema")}${practice}`);
}

// G-1 suspende a fila. Mesmo com leitura confirmada, não prometemos uma atividade inacessível.
function historyUnavailableLine(topics, contentEntry) {
  if (!topics.length) return "";
  const studied = topics.map(({ topicRef, studiedAt }) => `<strong>${e(contentEntry(topicRef).title)}</strong> em ${attentionDate(studiedAt)}`);
  return `<li data-study-confirmation-state="historico-indisponivel"><p>Você concluiu a leitura de ${studied.join(", ")}. Para confirmar o que aprendeu, precisamos consultar suas tentativas.</p></li>`;
}

// Integra a O4 ao plano existente: ação na vaga livre (ou no lugar do Treino rápido genérico) e o ciclo em lista compacta.
export function studyConfirmationPlan(recommendations, { studyConfirmation, examActive, recoveryState, recoveryPlan, recoverySynced, recoveryContents,
  contentEntry = () => null }) {
  const prescription = prescriptionStatus(recoveryState, recoveryPlan, recoverySynced);
  // Prescrição da #165 em resolução suprime a O4. Exceção: com o histórico de tentativas indisponível (em geral a mesma
  // falha que impede a prescrição), a Jornada ainda informa a leitura confirmada, sem ação nova: withStudyConfirmation
  // não acrescenta nada ao plano enquanto a prescrição não está resolvida.
  const unresolved = ["loading", "unavailable"].includes(prescription?.status);
  if (studyConfirmation?.status !== "ready" || examActive || (unresolved && studyConfirmation.history !== "unavailable")) {
    return { recommendations, cycle: "" };
  }
  const topics = studyConfirmation.topics.filter(({ topicRef }) => contentEntry(topicRef)?.title);
  const decorated = topics.map((topic) => topic.action
    ? { ...topic, action: confirmationAction(topic.action, topic, contentEntry(topic.topicRef), recoveryContents) } : topic);
  const plan = withStudyConfirmation({ recommendations, topics: decorated, activeExam: examActive, prescription });
  const offered = new Set(plan.filter(({ kind }) => kind === "study-confirmation").map(({ topicRef }) => topicRef));
  const prescribed = new Set(prescription?.topicRefs ?? []);
  // N5: o erro ainda sem estudo de um tema que já é ação da fila (Ler conteúdo) não se repete como linha do ciclo.
  const planned = new Set(plan.map(({ topicRef, key }) => topicRef ?? key));
  const pending = topics.filter(({ topicRef, state }) => !offered.has(topicRef) && !prescribed.has(topicRef) &&
    !(state === "erro-recente" && planned.has(topicRef)));
  const quickListed = plan.some(({ kind }) => ["quick", "study-confirmation-practice"].includes(kind));
  const lines = studyConfirmation.history === "unavailable"
    ? [historyUnavailableLine(pending.slice(0, 3), contentEntry)].filter(Boolean)
    : pending.map((topic) => confirmationLine(topic, contentEntry(topic.topicRef), recoveryContents, planned, quickListed)).filter(Boolean).slice(0, 3);
  const cycle = lines.length ? `<div class="study-journey-confirmation" data-study-confirmation>
      <h3>Do erro à confirmação</h3>
      <ul class="study-journey-list">${lines.join("")}</ul>
    </div>` : "";
  return { recommendations: plan, cycle };
}

// #165: rotas reais da Jornada para os passos do plano. Passo sem recurso existente não recebe link.
export function recoveryHref({ kind, ref }) {
  const hit = resolveStep({ kind, ref });
  if (!hit) return null;
  return hit.surface === "practice" ? practiceHref(hit.path) : awsLibraryHref(hit.path);
}

// Progresso de estudo só de registros existentes (leitura concluída); nada é inferido nem gravado.
// Flashcards, desafio e treino não têm registro por passo e ficam como não estudados.
// A evidência de reavaliação fica sem dados até haver tentativa nativa vinculada ao plano.
// `versions` (ref -> versão atual do conteúdo) é opcional: havendo versão atual, só vale a leitura registrada nessa versão.
export function recoveryProgress(plan, contents = {}, versions = {}) {
  const doneSteps = [];
  for (const topic of plan?.topics ?? []) topic.steps.forEach((step, index) => {
    const item = ["read", "compare"].includes(step.kind) && step.ref !== null ? contents[step.ref] : null;
    const current = versions[step.ref];
    if ((item?.studied || item?.studiedAt) && (!current || item.studiedVersion === current)) doneSteps.push(recoveryStepKey(topic.topicId, index));
  });
  return { studyProgress: { doneSteps }, reassessmentEvidence: null };
}

// Estados sem plano (#165): só carregando e erro aparecem, em uma linha discreta; ausente e exame não mostram nada.
const recoveryNotices = {
  loading: '<p class="study-journey-note" role="status">Verificando sua trilha de recuperação…</p>',
  error: '<p class="study-journey-note" role="status" data-recovery-error>A trilha de recuperação está indisponível agora. O restante da Jornada continua igual.</p>',
};

export function recoveryPanel(plan, { contents, exams, versions, state }) {
  if (!plan) return recoveryNotices[state] ?? "";
  const active = exams.active?.find(({ mode }) => mode === "exam");
  return renderRecoveryTrack({ plan, progress: recoveryProgress(plan, contents, versions), resolveHref: recoveryHref, resolveLabel: ({ kind, ref }) => resolveStep({ kind, ref })?.title ?? null,
    activeAttempt: active ? { path: active.path } : undefined });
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
  const emptyAgenda = showCounts && !flashcards.due && !next && !agenda?.loading;
  const counts = showCounts ? statList([
    ["A revisar", flashcards.due], ["Amanhã", flashcards.tomorrow], [emptyAgenda ? "Em até 7 dias" : "Próximos 7 dias", flashcards.nextSeven],
  ], "study-journey-flash-stats") : "";
  let empty = "Em uma revisão programada, sua avaliação define quando revisar de novo.";
  if (agenda) empty = flashcards.due ? "Nenhuma revisão futura confirmada." : "Nenhuma revisão confirmada ainda.";
  return `<section class="study-journey-section" aria-labelledby="study-journey-flashcards-title">
    <h2 id="study-journey-flashcards-title">Revisões de Flashcards</h2>
    ${agenda ? "<h3>Agenda confirmada</h3>" : ""}
    ${notices.length ? `<div role="status">${notices.map((message) => `<p>${e(message)}</p>`).join("")}</div>` : ""}
    ${emptyAgenda ? `<details class="study-journey-disclosure"><summary>Próximos 7 dias</summary>${counts}</details>` : counts}
    ${next ? `<p>Próxima revisão em <time datetime="${e(next.toISOString())}">${e(nextReviewFormat.format(next))}</time>.</p>` : ""}
    ${showCounts && !emptyAgenda ? '<p class="study-journey-note">A agenda usa o horário local deste dispositivo.</p>' : ""}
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

function selectField(key, label, selected, options, filter = key) {
  const id = `study-journey-filter-${key}`;
  return `<div class="study-journey-field"><label for="${id}">${e(label)}</label>
    <select id="${id}" data-study-filter="${filter}">${options.map(([value, title]) =>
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

function attemptRow(attempt, examActive) {
  const date = formatOperationalDate(new Date(attempt.completedAt), "dateTime", "");
  const score = `${attemptScore(attempt)} · ${plural(attempt.wrong, "erro", "erros")} · ${plural(attempt.incomplete, "incompleta", "incompletas")}`;
  // #241 mantém a identidade da tentativa no histórico. Durante o exame, a linha é só para consulta.
  return `<li${examActive ? ` data-practice-result="${e(attempt.id)}"` : ""}><div><strong>${e(attempt.title)}</strong>
    <span>${e(attempt.difficultyTitle)} · ${e(attempt.profile)}${date ? ` · ${e(date)}` : ""}</span></div>
    <p>${e(score)}</p>
    ${examActive ? "" : actionLink(resultAction(attempt), "Ver resultado", "text-link", `Ver resultado de ${attempt.title}, ${date || attemptScore(attempt)}`,
      `study-journey-result-${attempt.examId}-${attempt.id}`)}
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

function performancePanel(certification, levels, exams, history, filters, { evidence, expanded, historyExpanded, trends, examActive }) {
  return `<details class="study-journey-disclosure study-journey-secondary" id="study-journey-evidence"${expanded ? " open" : ""}>
    <summary>Histórico e análise por domínio</summary>
    <section class="study-journey-evidence-body" aria-labelledby="study-journey-performance-title">
    <div class="study-journey-section-head">
      <h3 id="study-journey-performance-title">Desempenho nos simulados</h3>
      ${examActive ? "" : `<div class="study-journey-links">${actionLink({ area: "practice", path: certification.id }, "Explorar simulados")}
        ${exams.reviewAvailable ? actionLink({ area: "practice", path: practiceModePath(certification.id, "review") }, "Revisar meus erros") : ""}</div>`}
    </div>
    ${exams.available === false ? "<p>O progresso dos simulados está indisponível agora.</p>" : exams.completed || exams.active.length ? statList([
      ["Simulados completos (simulados distintos)", exams.distinct],
      ["Treinos concluídos", exams.trainings],
      ["Tentativas em andamento", exams.active.length],
    ]) : ""}
    ${!examActive && exams.expired?.length ? `<details class="study-journey-disclosure">
      <summary>${e(plural(exams.expired.length, "tentativa com tempo encerrado", "tentativas com tempo encerrado"))}</summary>
      <p>Abra o simulado para verificar o encerramento da tentativa.</p>
      <ul class="study-journey-list">${exams.expired.map((attempt) => `<li>
        ${actionLink({ area: "practice", path: attempt.path }, attempt.title)}
        <span>${e(attempt.profile)} · ${e(attempt.difficultyTitle)}</span>
      </li>`).join("")}</ul></details>` : ""}
    ${!examActive && exams.active.length ? `<details class="study-journey-disclosure"><summary>Tentativas em andamento</summary>
      <ul class="study-journey-list">${exams.active.map((attempt) => `<li>
        ${actionLink({ area: "practice", path: attempt.path, entry: "resume", resultId: attempt.id }, attempt.title)}
        <span>${e(attempt.profile)} · ${e(attempt.difficultyTitle)}</span>
      </li>`).join("")}</ul></details>` : ""}
    ${!examActive && exams.completed ? `<div class="study-journey-charts">${modes.map(([mode]) => insights(exams.byMode[mode], mode)).join("")}</div>` : ""}
    <div class="study-journey-history">
      <h3>Histórico disponível</h3>
      <div class="study-journey-controls" aria-label="Filtros do histórico" role="group">
        ${selectField("mode", "Modo", filters.mode, [["all", "Todos os modos"], ...modes])}
        ${selectField("difficulty", "Dificuldade", filters.difficulty, [["all", "Todas as dificuldades"], ...levels.map(({ id, title }) => [id, title])])}
        ${selectField("days", "Período", filters.days, [[0, "Todo o histórico"], [7, "Últimos 7 dias"], [30, "Últimos 30 dias"], [90, "Últimos 90 dias"]])}
        ${selectField("type", "Tipo", filters.type, [["all", "Todos os tipos"], ["complete", "Simulados completos"], ["training", "Treinos"]])}
      </div>
      ${domainEvidence(evidence, filters.days)}
      ${studyDomainTrends(trends)}
      ${history.count ? `
        ${modes.map(([mode]) => modeHistory(history.byMode[mode], mode)).join("")}
        <details id="study-journey-attempt-history" class="study-journey-disclosure"${historyExpanded ? " open" : ""}><summary>${e(plural(history.count, "tentativa no recorte", "tentativas no recorte"))}</summary>
          <p>Datas e horários de Brasília.</p>
          ${examActive ? "<p>Você poderá abrir os resultados quando terminar o exame.</p>" : ""}
          <ol class="study-journey-list study-journey-history-list">${history.rows.map((attempt) => attemptRow(attempt, examActive)).join("")}</ol>
        </details>` : `<p class="study-journey-empty">${exams.completed ?
        "Nenhuma tentativa concluída nos filtros atuais." :
        "Suas tentativas concluídas aparecem aqui com acertos, erros e questões sem resposta completa."}</p>`}
      ${!examActive && history.mistakes.length ? `<div class="study-journey-mistakes"><h3>Assuntos associados aos erros</h3>
        <p>Os erros pertencem às tentativas do período. Acertos posteriores aparecem nos resultados das novas tentativas.</p>
        <ul class="study-journey-list">${history.mistakes.map((item) =>
          `<li>${libraryLink(item.path, item.title)}<span>${e(plural(item.refCount, "erro relacionado", "erros relacionados"))}</span></li>`).join("")}</ul>
      </div>` : ""}
    </div>
    </section>
  </details>`;
}

// #105: apresentação de model.analytics. A página só lê o contrato do motor; ordem, taxas e estados vêm prontos.
const attentionVisible = 5;
const analysisDays = [7, 30, 90];
const typeLabels = { complete: "Simulados completos", training: "Treinos" };
const attentionStates = {
  loading: "Carregando a análise dos seus simulados…",
  "index-loading": "Carregando os temas das questões…",
  unavailable: "A análise está indisponível agora. Isso não indica desempenho: seus resultados continuam no histórico da Jornada.",
  "index-unavailable": "Os temas das questões estão indisponíveis agora. Isso não indica desempenho: tente atualizar a página mais tarde.",
  "no-history": "Nenhuma tentativa concluída neste período e nestes filtros. Conclua um simulado ou treino para ver os temas que pedem atenção.",
  "no-evaluable-answers": "As tentativas deste período não têm respostas completas para avaliar.",
  "no-mapping": "As respostas deste período ainda não têm temas associados na Biblioteca.",
  "no-mapped-errors": "Os erros deste período estão em questões ainda sem tema associado na Biblioteca.",
  "insufficient-sample": "Ainda há poucas respostas por tema para indicar prioridades. Um tema precisa de pelo menos 3 respostas completas em 2 questões diferentes.",
  "improvement-observed": "Nos temas de “Evolução observada”, você voltou às questões que errou e acertou cada uma delas depois.",
};
// Ids estáveis: o render da Jornada devolve o foco pelo id, inclusive depois de atualizações vindas de outra aba.
const attentionId = (kind, key) => `study-journey-attention-${kind}-${key}`;

const attentionRate = ({ errors, answered, errorRate }) =>
  `${plural(errors, "erro", "erros")} em ${plural(answered, "resposta completa", "respostas completas")} (${percentStudent(Math.round(errorRate * 100))})`;
const attentionDate = (at) => e(formatOperationalDate(new Date(at), "dayShort", ""));

function attentionScope(analytics, filters, levels) {
  const days = analytics.period?.days ?? (analysisDays.includes(Number(filters.days)) ? Number(filters.days) : 30);
  const selected = analytics.filters ?? filters;
  // O período aparece no seletor; os demais filtros do histórico só são citados quando restringem a análise.
  const narrowed = [modeLabels[selected.mode], levels.find(({ id }) => id === selected.difficulty)?.title, typeLabels[selected.type]].filter(Boolean);
  const scope = narrowed.length ? `Filtros do histórico: ${narrowed.join(" · ")}.` : "";
  return { days, text: analytics.status === "no-history" ? scope
    : `${scope} Erros sobre respostas completas, pelo tema principal de cada questão.`.trim() };
}

function attentionCoverage({ totals, history }) {
  const notes = [];
  if (history?.source === "confirmed") {
    // A fila conta operações (create, patch...), não tentativas: create e patch do mesmo ID são duas alterações de uma tentativa.
    if (history.pending) notes.push(`${plural(history.pending, "alteração aguarda", "alterações aguardam")} sincronização. Só resultados concluídos e confirmados entram na análise.`);
    if (history.conflicts) notes.push(`${plural(history.conflicts, "alteração em conflito ficou", "alterações em conflito ficaram")} de fora. Confira o painel de sincronização.`);
    if (["offline", "unavailable"].includes(history.syncStatus)) notes.push("A sincronização está indisponível agora. A análise usa o último histórico confirmado da conta.");
  } else if (history?.source === "local") {
    notes.push("Histórico deste navegador, com até 20 conclusões por simulado.");
  }
  if (totals) {
    if (totals.incomplete) notes.push(`${plural(totals.incomplete, "resposta incompleta ou em branco ficou", "respostas incompletas ou em branco ficaram")} fora da taxa.`);
    if (totals.unmapped) notes.push(`${plural(totals.unmapped, "resposta completa sem tema associado", "respostas completas sem tema associado")}.`);
    if (totals.unscorableAttempts) notes.push(`${plural(totals.unscorableAttempts, "tentativa não pôde ser avaliada", "tentativas não puderam ser avaliadas")}.`);
    if (totals.conflictingAttempts) notes.push(`${plural(totals.conflictingAttempts, "tentativa com cópias divergentes ficou", "tentativas com cópias divergentes ficaram")} de fora.`);
  }
  return notes;
}

function attentionFlashcardCounts({ newCards, due }) {
  return `${plural(newCards, "novo", "novos")} · ${plural(due, "revisão disponível", "revisões disponíveis")}`;
}

function attentionTopic(topic, certificationId, flashcardCount, links, recommendation) {
  const { open, improvement } = topic;
  const cards = links ? recommendation?.cards ?? flashcardCount(topic.key) : 0;
  // "Em aberto": erro ainda sem acerto posterior na mesma questão, conforme o contrato do motor.
  const openLine = `Em aberto: ${plural(open.questions, "questão", "questões")}${open.recurring ? `, em ${plural(open.attempts, "tentativa", "tentativas")}` : ""}.`;
  const evolution = [
    improvement.sameQuestion && `${plural(improvement.sameQuestion, "questão errada foi acertada", "questões erradas foram acertadas")} depois.`,
    improvement.otherQuestion && `Acerto posterior em ${plural(improvement.otherQuestion, "outra questão", "outras questões")} do tema.`,
  ].filter(Boolean);
  return `<li data-study-attention-topic="${e(topic.key)}">
    <p class="study-journey-action-kind">${e(topic.label || "Tema")}${open.recurring ? " · Recorrente" : ""}</p>
    <h3>${e(topic.title)}</h3>
    <p class="study-journey-attention-rate">${e(attentionRate(topic))}</p>
    <p>${e(openLine)} Último erro em ${attentionDate(open.latestErrorAt)}.</p>
    ${evolution.length ? `<p class="study-journey-attention-evolution">${e(evolution.join(" "))}</p>` : ""}
    ${links && (topic.path || cards) ? `<div class="study-journey-links">
      ${topic.path ? actionLink({ area: "library", path: topic.path }, "Ler conteúdo", "text-link", `Ler conteúdo: ${topic.title}`,
        attentionId("read", topic.key)) : ""}
      ${cards ? actionLink({ area: "library", path: flashcardRoute(certificationId, [topic.key]) },
        `Flashcards (${cards})`, "text-link", `Flashcards de ${topic.title}, ${plural(cards, "cartão", "cartões")}`,
        attentionId("cards", topic.key)) : ""}
    </div>` : ""}
    ${links && recommendation?.cards && recommendation.due !== null
      ? `<p class="study-journey-note" data-study-attention-flashcard-counts>${e(attentionFlashcardCounts(recommendation))}</p>` : ""}
  </li>`;
}

// #191 (O3): apresentação de model.analytics.confusions dentro da mesma seção. Ordem, limite de três pares, contagens e
// estados vêm prontos do motor; a página só nomeia os conceitos e escolhe destinos que existem na Biblioteca.
const confusionStates = {
  loading: "Comparando suas respostas com as alternativas corretas…",
  unavailable: "Não conseguimos comparar as alternativas agora. Seus resultados continuam no histórico.",
  "no-map": "A comparação entre a opção escolhida e a resposta correta ainda não está disponível para esta certificação.",
  "no-evaluable-errors": "Nenhum erro em questão de resposta única neste período para comparar alternativas.",
  "no-mapping": "Ainda não conseguimos identificar os conceitos das duas alternativas nas questões que você errou neste período.",
  "insufficient-sample": "Mostramos os conceitos que você trocou em pelo menos 2 tentativas diferentes. Ainda não vimos essa repetição neste período.",
};
const confusionKey = ({ chosenRef, correctRef }) => `${chosenRef}>${correctRef}`;
const confusionId = (kind, item) => `study-journey-confusion-${kind}-${item.chosenRef}-${item.correctRef}`.replace(/:/g, "-");

// Refs de leitura e comparação da trilha ativa (#165): a seção não repete um destino que a trilha já prescreve.
function prescribedRefs(plan) {
  return new Set((plan?.topics ?? []).flatMap(({ steps }) => steps)
    .filter(({ kind, ref }) => ["read", "compare"].includes(kind) && typeof ref === "string").map(({ ref }) => ref));
}

function confusionCoverage({ eligibleErrors, mappedErrors }) {
  if (!eligibleErrors || mappedErrors === null || mappedErrors === undefined) return "";
  return `Podemos comparar as duas alternativas em ${mappedErrors} de ${plural(eligibleErrors, "erro", "erros")} em questões de resposta única.`;
}

function confusionItem(item, { contentEntry, prescribed }) {
  const chosen = contentEntry(item.chosenRef), correct = contentEntry(item.correctRef);
  const contrast = item.contrastRef ? contentEntry(item.contrastRef) : null;
  const both = `${chosen.title} e ${correct.title}`;
  // Destino de leitura: a comparação validada pelo mapa; sem ela, as duas fichas. Destino já prescrito vira referência à trilha.
  const targets = contrast?.path ? [[item.contrastRef, contrast, `Comparar ${both}`, `Comparar ${both}: ${contrast.title}`, "compare"]]
    : [[item.chosenRef, chosen, `Ler ${chosen.title}`, "", "read-chosen"], [item.correctRef, correct, `Ler ${correct.title}`, "", "read-correct"]]
      .filter(([, entry]) => entry.path);
  const open = targets.filter(([ref]) => !prescribed.has(ref));
  const inTrack = targets.length > open.length;
  return `<li data-study-confusion="${e(confusionKey(item))}">
    <p class="study-journey-attention-rate">Em ${e(plural(item.distinctAttempts, "tentativa", "tentativas"))}, você escolheu ${e(chosen.title)} quando a resposta era ${e(correct.title)}.</p>
    <p>${e(`${plural(item.occurrences, "escolha", "escolhas")} em ${plural(item.distinctQuestions, "questão", "questões")}.`)} Última em ${attentionDate(item.latestAt)}.</p>
    ${inTrack ? `<p class="study-journey-attention-evolution">${open.length ? "Parte desta leitura" : "Esta leitura"} já está na sua trilha de recuperação, acima.</p>` : ""}
    ${open.length ? `<div class="study-journey-links">${open.map(([, entry, label, accessible, kind]) =>
      actionLink({ area: "library", path: entry.path }, label, "text-link", accessible, confusionId(kind, item))).join("")}</div>` : ""}
  </li>`;
}

function confusionBlock(analytics, { contentEntry, recoveryPlan, examActive }) {
  const confusions = analytics.confusions;
  // Sem histórico confirmado (carregando, indisponível) ou sem tentativas, a seção já diz o estado; o bloco não repete.
  if (!confusions || !confusions.coverage || analytics.status === "no-history") return "";
  const head = '<h3 id="study-journey-confusions-title">O que você confundiu com o quê</h3>';
  const wrap = (body, status) => `<div class="study-journey-confusions" role="group" aria-labelledby="study-journey-confusions-title" data-study-confusions="${e(status)}">${head}${body}</div>`;
  // Durante um exame não há pares nem ações: a troca entre alternativas ajudaria a responder a questão em andamento.
  if (examActive) return wrap('<p class="study-journey-note">As alternativas confundidas aparecem quando o simulado em andamento terminar.</p>', "exam");
  const items = confusions.status === "ready"
    ? confusions.items.filter(({ chosenRef, correctRef }) => contentEntry(chosenRef)?.title && contentEntry(correctRef)?.title) : [];
  const coverage = confusionCoverage(confusions.coverage);
  if (!items.length) {
    const status = confusions.status === "ready" ? "insufficient-sample" : confusions.status;
    const message = confusionStates[status] ?? confusionStates.unavailable;
    return wrap(`<p class="study-journey-empty"${status === "loading" ? ' role="status"' : ""}>${e(message)}</p>
      ${coverage && ["insufficient-sample", "no-mapping"].includes(status) ? `<p class="study-journey-note">${e(coverage)}</p>` : ""}`, status);
  }
  const prescribed = prescribedRefs(recoveryPlan);
  return wrap(`<p class="study-journey-note">Pares de conceitos com pelo menos 2 escolhas em 2 tentativas diferentes, no mesmo período e filtros desta seção.</p>
    <ul class="study-journey-attention-list">${items.map((item) => confusionItem(item, { contentEntry, prescribed })).join("")}</ul>
    ${coverage ? `<p class="study-journey-note">${e(coverage)}</p>` : ""}`, "ready");
}

// Durante um simulado em modo exame, a seção mostra a leitura sem links de estudo: Biblioteca e Flashcards do tema da
// questão em andamento ajudariam a responder. Os links voltam quando o exame termina.
export function attentionPanel(analytics, { certification, levels, filters, reviewAvailable, flashcardCount = () => 0, expanded = false,
  improvedExpanded = false, methodExpanded = false, examActive = false, contentEntry = () => null, recoveryPlan, flashcardRecommendations,
  flashcardLinks = true }) {
  const scope = attentionScope(analytics, filters, levels);
  const ranked = analytics.topics.filter(({ rank }) => rank !== null);
  const improved = analytics.topics.filter(({ status }) => status === "improvement-observed");
  const [first, rest] = [ranked.slice(0, attentionVisible), ranked.slice(attentionVisible)];
  const coverage = attentionCoverage(analytics);
  const pending = ["loading", "index-loading"].includes(analytics.status);
  const links = !examActive;
  const topic = (item) => attentionTopic(item, certification.id, flashcardLinks ? flashcardCount : () => 0, links,
    flashcardLinks ? flashcardRecommendations?.topics.get(item.key) : undefined);
  let body = "";
  if (analytics.status === "ready") {
    const { total, agendaStatus } = flashcardRecommendations ?? {};
    const cards = links && flashcardLinks && total
      ? `<p class="study-journey-note" data-study-attention-flashcards="${e(agendaStatus)}"${agendaStatus === "loading" ? ' role="status"' : ""}>
        ${total.cards ? `${e(plural(total.cards, "Flashcard distinto", "Flashcards distintos"))} nos temas priorizados.
          ${agendaStatus === "ready" ? e(attentionFlashcardCounts(total)) : agendaStatus === "loading"
            ? "Carregando a agenda dos cartões…" : "A agenda dos cartões está indisponível agora."}`
          : "Nenhum Flashcard relacionado aos temas priorizados."}
      </p>`
      : "";
    body = `${cards}<ol class="study-journey-attention-list">${first.map(topic).join("")}</ol>
      ${rest.length ? `<details id="study-journey-attention-more" class="study-journey-disclosure"${expanded ? " open" : ""}>
        <summary id="study-journey-attention-more-toggle">Ver mais ${plural(rest.length, "tema", "temas")}</summary>
        <ol class="study-journey-attention-list" start="${attentionVisible + 1}">${rest.map(topic).join("")}</ol>
      </details>` : ""}`;
  } else if (analytics.status === "no-errors" || (analytics.status === "insufficient-sample" && analytics.totals?.answered && !analytics.totals.errors)) {
    // Zero erros só aparece com o denominador; sem amostra suficiente por tema, a ressalva acompanha o zero.
    const none = `Nenhum erro nas ${plural(analytics.totals.answered, "resposta completa", "respostas completas")} deste período.`;
    body = `<p class="study-journey-empty">${e(analytics.status === "no-errors" ? none : `${none} ${attentionStates["insufficient-sample"]}`)}</p>`;
  } else {
    // Erros em questões sem tema não entram na evolução dos temas: a frase diz quantos ficaram de fora.
    const unthemed = analytics.status === "improvement-observed" ? analytics.totals?.unmappedErrors ?? 0 : 0;
    const message = `${attentionStates[analytics.status] ?? attentionStates.unavailable}${unthemed > 0
      ? ` ${plural(unthemed, "erro em questão sem tema associado ficou", "erros em questões sem tema associado ficaram")} fora dessa análise.` : ""}`;
    body = `<p class="study-journey-empty"${pending ? ' role="status"' : ""}>${e(message)}</p>`;
  }
  return `<section class="study-journey-section study-journey-attention" aria-labelledby="study-journey-attention-title" data-study-attention="${e(analytics.status)}">
    <div class="study-journey-section-head">
      <h2 id="study-journey-attention-title">Temas que precisam de atenção</h2>
      ${selectField("attention-days", "Período da análise", scope.days, analysisDays.map((days) => [days, `Últimos ${days} dias`]), "days")}
    </div>
    ${scope.text ? `<p class="study-journey-note">${e(scope.text)}</p>` : ""}
    ${body}
    ${improved.length ? `<details id="study-journey-attention-improved" class="study-journey-disclosure"${improvedExpanded ? " open" : ""}>
      <summary id="study-journey-attention-improved-toggle">Evolução observada (${plural(improved.length, "tema", "temas")})</summary>
      <ul class="study-journey-list">${improved.map((topic) => `<li data-study-attention-improved="${e(topic.key)}">
        <strong>${e(topic.title)}</strong><span>${e(attentionRate(topic))}. Todas as questões erradas foram acertadas depois.</span>
        ${links && topic.path ? actionLink({ area: "library", path: topic.path }, "Ler conteúdo", "text-link", `Ler conteúdo: ${topic.title}`,
          attentionId("improved-read", topic.key)) : ""}
      </li>`).join("")}</ul>
    </details>` : ""}
    ${coverage.length ? `<p class="study-journey-note">${e(coverage.join(" "))}</p>` : ""}
    ${confusionBlock(analytics, { contentEntry, recoveryPlan, examActive })}
    ${examActive ? '<p class="study-journey-note">Os links de estudo desta seção voltam quando o simulado em andamento terminar.</p>' : ""}
    ${links && (reviewAvailable || analytics.status === "no-history") ? `<div class="study-journey-links">
      ${reviewAvailable ? actionLink({ area: "practice", path: practiceModePath(certification.id, "review") }, "Revisar meus erros", "text-link", "",
        "study-journey-attention-review") : ""}
      ${analytics.status === "no-history" ? actionLink({ area: "practice", path: certification.id }, "Explorar simulados", "text-link", "",
        "study-journey-attention-explore") : ""}
    </div>` : ""}
    ${analytics.status === "ready" || improved.length ? `<details id="study-journey-attention-method" class="study-journey-disclosure"${methodExpanded ? " open" : ""}>
      <summary id="study-journey-attention-method-toggle">Como a análise funciona</summary>
      <p>Destacamos temas com pelo menos 3 respostas completas em 2 questões diferentes. Um erro fica em aberto até você acertar a mesma questão. Mostramos primeiro os erros em aberto que se repetem em várias questões e tentativas. Depois, consideramos a taxa de erros.</p>
      <p>Acertar de novo a mesma questão pode refletir a lembrança da resposta. Use a leitura e os Flashcards do tema para consolidar o conteúdo.</p>
    </details>` : ""}
  </section>`;
}

function libraryPanel(certification, library, planned) {
  return `<section class="study-journey-section" aria-labelledby="study-journey-library-title">
    <h3 id="study-journey-library-title">Biblioteca AWS</h3>
    ${library ? `${Object.values(library.studied).some(Boolean) ? `<dl class="study-journey-inline-stats">
      ${Object.entries(contentLabels).map(([type, label]) => `<div><dt>${e(label)}</dt>
        <dd>${e(library.studied[type])} de ${e(library.totals[type])}</dd></div>`).join("")}
    </dl>` : ""}
    <p>Ao terminar um conteúdo, marque a leitura como concluída. Abrir a página registra apenas uma consulta.</p>
    ${library.lastViewed ? `<div class="study-journey-last">
      <h4>Último conteúdo consultado</h4>${planned.has(library.lastViewed.key) ? "" : `<p>${e(library.lastViewed.title)}</p>`}
      ${library.lastViewed.completed ? `<p>Leitura concluída · ${actionLink({ area: "library", path: library.lastViewed.path }, "Reler conteúdo", "text-link", `Reler conteúdo: ${library.lastViewed.title}`)}</p>` :
        actionLink({ area: "library", path: library.lastViewed.path }, "Retomar leitura", "text-link", `Retomar leitura: ${library.lastViewed.title}`)}
    </div>` : ""}
    <details class="study-journey-disclosure">
      <summary>${library.favorites.length ? `Favoritos (${library.favorites.length})` : "Favoritos"}</summary>
      ${library.favorites.length ? `<ul class="study-journey-list">${library.favorites.map((item) =>
        `<li>${libraryLink(item.path, item.title)}</li>`).join("")}</ul>` :
        "<p>Favorite um conteúdo da Biblioteca para voltar a ele por aqui.</p>"}
    </details>` : "<p>Os dados de leitura da Biblioteca estão indisponíveis agora.</p>"}
    ${actionLink({ area: "library", path: certification.id }, "Abrir Biblioteca AWS", "text-link", "", "study-journey-library-home")}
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
      <p id="study-goal-date-help" class="study-journey-note">A data serve como referência pessoal. As sugestões consideram suas atividades, revisões e leituras; nos 30 dias antes da data, também indicam a preparação da prova no Guia. A quantidade de estudo não muda automaticamente conforme os dias restantes.</p>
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

// #168 / QA-168-01: o atalho do guia só aparece com o histórico de tentativas confirmado e sem simulado em condições de
// prova. Durante a leitura não há atalho; com a leitura indisponível, a Jornada diz por que ele não aparece.
function guideShortcut(certification, { attemptHistoryReady, attemptHistoryUnavailable, examActive }) {
  if (examActive) return "";
  if (!attemptHistoryReady) return attemptHistoryUnavailable
    ? '<p class="study-journey-guide-link" data-study-guide-wait>O guia da certificação fica disponível quando o histórico de simulados for confirmado.</p>' : "";
  const path = practiceGuidePath(certification.id);
  return `<p class="study-journey-guide-link"><a id="study-journey-guide" class="text-link" href="${e(practiceHref(path))}"
    data-study-journey-origin data-practice-route="${e(path)}">Guia da certificação: prova, agendamento e o dia do exame</a></p>`;
}

export function studyJourneyPage(model, { filters = model.filters, status = "", storageWarning = false, goalsRevision, syncing = false,
  attemptHistoryReady = !syncing, readingStatus, goalsExpanded = false, evidenceExpanded = false, historyExpanded = false,
  attentionExpanded = false, attentionImprovedExpanded = false, attentionMethodExpanded = false, flashcardCount, contentEntry, adaptive = false,
  adaptiveExam = false,
  // N5: estado aberto de «Outras atividades e progresso», preservado na re-renderização.
  pendingExpanded = false,
  // Fonte autorizada do plano (#165): ausente nesta fatia; sem ela o cartão não é montado.
  recoveryPlan, recoveryContents, recoveryVersions, recoveryState,
  // #192 (O4): saída do adaptador da Jornada; recoverySynced indica que a fonte da #165 está ativa nesta conta.
  studyConfirmation, recoverySynced = false,
  // QA-168-01: leitura do histórico de tentativas indisponível (offline ou erro), sem confirmação.
  attemptHistoryUnavailable = false } = {}) {
  const { certification, recommendations: basePlan, nextReading, flashcards, exams, history, library, levels, goals, goalProgress, evidence, readingLoaded,
    analytics, flashcardRecommendations } = model;
  const title = `<p class="study-journey-certification">${e(certification.shortTitle || certification.title || certification.name)} · ${e(certification.code)}</p>
    <h1 tabindex="-1">Minha jornada de estudos</h1>`;
  if (adaptiveExam) return `<div class="study-journey">
    <header class="study-journey-header">${title}</header>
    <section class="study-journey-plan" aria-labelledby="study-journey-plan-title" data-study-journey-queue="exam">
      <h2 id="study-journey-plan-title">Simulado personalizado em andamento</h2>
      <p class="study-journey-note">As outras atividades voltam quando o exame terminar.</p>
      <div data-adaptive-slot></div>
    </section>
  </div>`;
  const examActive = Boolean(exams.active?.some(({ mode }) => mode === "exam"));
  const { recommendations: composed, cycle: confirmationCycle } = studyConfirmationPlan(basePlan, { studyConfirmation, examActive,
    recoveryState, recoveryPlan, recoverySynced, recoveryContents, contentEntry });
  const prescribed = recoveryState === "ready" ? prescribedRefs(recoveryPlan) : new Set();
  const queue = journeyNextActions(composed, { examResume: model.examResume, attemptHistoryReady, attemptHistoryUnavailable, prescribed });
  const recommendations = queue.actions;
  // O desafio do tema continua derivado da fila da N5; a orientação logística (N1) não abre a linha do desafio.
  const challenge = queue.state === "ready" && attemptHistoryReady && exams.available && !examActive &&
    [nextReading?.key, ...recommendations.map(({ key }) => key), library?.lastViewed?.key]
      .filter((key) => !prescribed.has(key)).map(challengeForReference).find(Boolean);
  const journeyQueue = withExamLogistics(queue, model.examLogistics, { prescribed });
  const planned = new Set([nextReading?.key, ...recommendations.map(({ key }) => key)]);
  return `<div class="study-journey">
    <header class="study-journey-header">${title}</header>
    ${nextActions(certification, journeyQueue, { nextReading, library, challenge, readingLoaded, readingStatus, confirmationCycle,
      contents: recoveryContents,
      pendingExpanded, attemptsCompleted: exams.completed, prescribed, examTiming: model.examWindow })}
    ${examActive ? "" : recoveryPanel(recoveryPlan, { contents: recoveryContents, exams, versions: recoveryVersions, state: recoveryState })}
    ${adaptive && !examActive ? '<div data-adaptive-slot></div>' : ""}
    ${practiceGuideCertifications.includes(certification.id) && (!model.examLogistics || !attemptHistoryReady)
      ? guideShortcut(certification, { attemptHistoryReady, attemptHistoryUnavailable, examActive }) : ""}
    ${analytics ? attentionPanel(analytics, { certification, levels, filters, reviewAvailable: exams.reviewAvailable, flashcardCount,
      expanded: attentionExpanded, improvedExpanded: attentionImprovedExpanded, methodExpanded: attentionMethodExpanded, examActive,
      contentEntry, recoveryPlan, flashcardRecommendations, flashcardLinks: attemptHistoryReady }) : ""}
    ${examActive ? "" : flashcardPanel(certification, flashcards)}
    <section class="study-journey-section" aria-labelledby="study-journey-progress-title">
      <h2 id="study-journey-progress-title">Progresso de estudos</h2>
      ${domainSummary(evidence, filters.days, attemptHistoryReady)}
      ${performancePanel(certification, levels, exams, history, filters, {
        evidence, expanded: evidenceExpanded, historyExpanded, examActive, trends: examActive ? null : model.domainTrends,
      })}
      ${examActive ? "" : `<div class="study-journey-tracking">
        ${goalsPanel(goals, goalProgress, status, goalsRevision, goalsExpanded)}
        ${libraryPanel(certification, library, planned)}
      </div>`}
    </section>
    <p class="study-journey-note"${storageWarning ? ' role="status"' : ""}>${storageWarning ?
      "O armazenamento da jornada está indisponível. As marcações e metas desta conta ficam nesta aba durante a sessão." :
      syncing ? "O progresso confirmado fica disponível na sua conta. As alterações pendentes ficam neste navegador." :
        "O progresso de estudo fica neste navegador. Limpar os dados do site remove o histórico local."}</p>
  </div>`;
}
