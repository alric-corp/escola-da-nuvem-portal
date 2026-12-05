import { practiceCertificationById, practiceExamsFor, practiceLevels } from "./practice-content.js";

const queryKey = "simulados";
export const practicePath = (search) => new URLSearchParams(search).get(queryKey);
export const practiceExamPath = (exam) => [exam.certificationId, exam.difficultyId, exam.id].join("/");
const modeNames = { quick: "treino", review: "erros", complete: "completo" };
const contentRef = /^[sfc]:[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const practiceModePath = (certificationId, mode, ref) =>
  `${certificationId}/${modeNames[mode]}${mode === "quick" && ref ? `/conteudo/${ref}` : ""}`;

export function practiceHref(path, current = location.href) {
  const url = new URL(current);
  if (path === null) url.searchParams.delete(queryKey);
  else {
    url.searchParams.set(queryKey, path);
    url.searchParams.delete("jornada");
    url.searchParams.delete("biblioteca");
  }
  url.hash = "";
  return url.pathname + url.search;
}

export function resolvePracticeRoute(path = "") {
  const catalog = { screen: "catalog", path: "" };
  if (!path) return catalog;

  const [certificationId, requestedLevelId, examId, ...rest] = path.split("/");
  const certification = practiceCertificationById(certificationId);
  if (!certification || !certification.available) return { ...catalog,
    message: certification ? `${certification.title} · Em breve` : "Certificação não encontrada." };

  const certificationPage = { screen: "certification", path: certification.id, certification };
  if (requestedLevelId === undefined) return certificationPage;

  const mode = Object.keys(modeNames).find((key) => modeNames[key] === requestedLevelId);
  if (mode && examId === undefined) return { ...certificationPage, screen: mode, path: practiceModePath(certification.id, mode) };
  if (mode === "quick" && examId === "conteudo" && rest.length === 1 && contentRef.test(rest[0]))
    return { ...certificationPage, screen: mode, path: practiceModePath(certification.id, mode, rest[0]), ref: rest[0] };

  // Preserva os links compartilhados antes da classificação dos dois primeiros simulados.
  const levelId = certificationId === "clf-c02" && requestedLevelId === "unclassified" ? "intermediate" : requestedLevelId;
  const level = practiceLevels.find(({ id }) => id === levelId);
  if (!level) return { ...certificationPage, message: "Dificuldade não encontrada." };

  const exams = practiceExamsFor(certificationId, level.id);
  const levelPage = { ...certificationPage, screen: "level", path: `${certificationId}/${level.id}`, level, exams };
  if (examId === undefined) return levelPage;

  const exam = rest.length === 0 && exams.find(({ id }) => id === examId);
  if (!exam) return { ...levelPage, message: "Simulado indisponível nesta dificuldade." };
  return { ...levelPage, screen: "exam", path: practiceExamPath(exam), exam };
}
