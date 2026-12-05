import { challengeCatalog, challengeCertification } from "./data/aws-challenges/catalog.js";

export const challengeCatalogPath = `${challengeCertification}/desafios`;
export const challengePath = (id) => `${challengeCatalogPath}/${id}`;
export const challengeForReference = (ref) => challengeCatalog.find(({ related }) => related.includes(ref));
export const challengeForTask = (task) => challengeCatalog.find((entry) => entry.task === task);

export function hasActiveChallengeExam(models, now) {
  return [...models.values()].some(({ current, activeAttempts }) => (activeAttempts ?? [current]).some((attempt) =>
    attempt?.mode === "exam" && !attempt.completedAt && (attempt.deadline == null || attempt.deadline > now)));
}
