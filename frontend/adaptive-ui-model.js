// #106 Product UI: regras puras de apresentação do treino personalizado (Adaptive Learning V2).
// Nada aqui seleciona questões nem corrige respostas: seleção, prazo e correção são do motor e do servidor,
// consumidos pelo adapter (adaptive-ui-adapter.js).

export const sizes = [10, 20];
export const examMinutes = [90, 135, 180];
export const defaultForm = { count: 10, mode: "study", minutes: 90 };

export const modeLabels = { study: "Prática", exam: "Exame" };

// Estados de leitura que impedem o início adaptativo. O treino existente continua sendo a alternativa.
export const blockedStatuses = ["no-priority", "exposure-unavailable", "start-closed", "legacy-api", "unavailable", "offline"];

export const readinessCopy = {
  loading: "Preparando a leitura do seu histórico…",
  "legacy-api": "O treino personalizado ainda não está disponível para esta conta. Os simulados continuam funcionando normalmente.",
  "exposure-unavailable": "Não foi possível ler o histórico de questões já vistas. Sem essa leitura, o treino personalizado não começa. Seus simulados e o treino existente seguem disponíveis.",
  "start-closed": "Novos treinos personalizados estão pausados no momento. Um treino em andamento pode ser retomado e concluído.",
  unavailable: "O treino personalizado está indisponível agora. Isso não indica desempenho. Tente novamente em instantes.",
  offline: "Sem conexão. O treino personalizado precisa de conexão para começar. Seus simulados continuam disponíveis.",
};

export const noPriorityCopy = {
  "empty-history": "Ainda não há simulados concluídos para indicar temas. Conclua um simulado ou treino para liberar o treino personalizado.",
  "small-sample": "Ainda há poucas respostas por tema. Um tema precisa de pelo menos 3 respostas completas em 2 questões diferentes.",
  "no-open-errors": "Nenhum tema tem erro em aberto no período. Não há o que priorizar agora.",
};

export const syncCopy = {
  confirmed: "Alterações confirmadas na sua conta.",
  pending: "Alterações aguardando sincronização. Elas ficam neste navegador até a confirmação.",
  offline: "Sem conexão. Suas respostas ficam neste navegador e são enviadas quando a conexão voltar.",
  conflict: "Conflito de sincronização. O estado confirmado foi mantido e a sua alteração local continua guardada.",
  unavailable: "A sincronização está indisponível agora. Suas respostas ficam neste navegador.",
};

export const syncLabel = (status) => syncCopy[status] ?? syncCopy.unavailable;

export function clock(ms) {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(total / 3600), m = Math.floor((total % 3600) / 60), s = total % 60;
  const two = (n) => String(n).padStart(2, "0");
  return h ? `${h}:${two(m)}:${two(s)}` : `${two(m)}:${two(s)}`;
}

// O prazo vem do servidor (deadline em ms). A retomada nunca o estende.
export const remaining = (session, now) => (session?.deadline == null ? null : session.deadline - now);

export const validForm = ({ count, mode, minutes }) =>
  sizes.includes(count) && ["study", "exam"].includes(mode) && (mode === "study" || examMinutes.includes(minutes));

export const timeLimitFor = ({ mode, minutes }) => (mode === "exam" ? minutes : null);

// Tamanho que a prévia realmente oferece: 20 pode cair para uma nova prévia de 10, que exige nova confirmação.
export function previewOutcome(preview) {
  if (!preview) return "none";
  if (preview.offer === "existing-training") return "existing-training";
  if (preview.offer === "preview-10") return "preview-10";
  return "ready";
}

export function themeShare(preview) {
  const total = preview.effectiveCount || preview.themes.reduce((sum, { count }) => sum + count, 0);
  const top = [...preview.themes].sort((a, b) => b.count - a.count)[0];
  return top && total ? { title: top.title, count: top.count, percent: Math.round((100 * top.count) / total) } : null;
}

export function slotAnswered(session, slot) {
  const answer = session.answers?.[slot];
  return Array.isArray(answer) && answer.length > 0;
}

export const unanswered = (session) => session.slots.filter((_, index) => !slotAnswered(session, index + 1)).length;
