import { challengeCatalogOrdered, challengeCertification, challengeDomain, challengeNewerIds, challengePublishedIds, challengeTasks } from "./data/aws-challenges/catalog.js";

export const challengeCatalogPath = `${challengeCertification}/desafios`;
export const challengePath = (id) => `${challengeCatalogPath}/${id}`;

// Os desafios de uma tarefa incluem os que a têm como principal ou secundária.
const forTask = (task) => (entry) => entry.task === task || entry.secondaryTasks?.includes(task);

// A consulta no singular devolve o primeiro resultado na ordem determinística (V1 primeiro, depois ID), mas um desafio já
// publicado vem antes de um mais novo: o primeiro destino que o aluno já tinha não muda. A no plural devolve todos, na ordem do catálogo. Sem parâmetro extra: os chamadores usam as funções em `.map(...)`.
export function createChallengeLookup(ordered, published = challengePublishedIds, newer = challengeNewerIds) {
  // Sem publicado, vale a ordem de publicação dos mais novos (id fora da lista fica por último; empate mantém a ordem do catálogo).
  const rank = ({ id }) => newer.includes(id) ? newer.indexOf(id) : Infinity;
  const first = (list) => list.find(({ id }) => published.has(id)) ?? list.reduce((best, entry) => rank(entry) < rank(best) ? entry : best, list[0]);
  const challengesForReference = (ref) => ordered.filter(({ related }) => related.includes(ref));
  const challengesForTask = (task) => ordered.filter(forTask(task));
  return {
    challengesForReference,
    challengesForTask,
    challengeForReference: (ref) => first(challengesForReference(ref)),
    challengeForTask: (task) => first(challengesForTask(task)),
    // Com tarefa, vale a associação 1:N de challengesForTask (inclui secundárias de outros domínios); o domínio da rota já
    // é o da tarefa (parseChallengeFilter). Sem tarefa, filtra pelo domínio da tarefa principal do resumo.
    filterChallenges: ({ domainId, task } = {}) => task ? challengesForTask(task) : ordered.filter((entry) => !domainId || entry.domainId === domainId),
  };
}

export const { challengesForReference, challengesForTask, challengeForReference, challengeForTask, filterChallenges } =
  createChallengeLookup(challengeCatalogOrdered);

// Filtro do catálogo na própria rota: desafios/dominio/<domainId>[/<tarefa>]. Devolve null para um filtro inexistente.
export const challengeFilterPath = ({ domainId, task } = {}) =>
  domainId ? `${challengeCatalogPath}/dominio/${domainId}${task ? `/${task}` : ""}` : challengeCatalogPath;

export function parseChallengeFilter([domainId, task, ...extra]) {
  const domain = challengeDomain(domainId);
  const valid = domain && !extra.length && (task === undefined ||
    (challengeTasks.includes(task) && task.startsWith(`${domain.number}.`)));
  return valid ? { domainId, task } : null;
}

export function isActiveChallengeExam(attempt, now) {
  return attempt?.mode === "exam" && !attempt.completedAt && (attempt.deadline == null || attempt.deadline > now);
}

export function hasActiveChallengeExam(models, now, syncedNow = now) {
  return [...models.values()].some(({ current, activeAttempts }) => (activeAttempts ?? [current]).some((attempt) =>
    isActiveChallengeExam(attempt, attempt?.syncVersion ? syncedNow : now)));
}
