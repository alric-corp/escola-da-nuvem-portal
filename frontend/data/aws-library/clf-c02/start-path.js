// Ordem sugerida de leitura. Todos os conteúdos continuam acessíveis diretamente.
export const studyStartPath = [
  "f:beneficios-da-nuvem",
  "f:infraestrutura-global",
  "f:modelos-de-nuvem",
  "f:responsabilidade-compartilhada",
  "f:identidades-e-permissoes",
  "s:ec2",
  "s:s3",
  "f:economia-da-nuvem",
];

export const studyStartOverview = "clf-c02/percurso-inicial";
const readingSlug = (ref) => ref.startsWith("f:") ? `fundamentos/${ref.slice(2)}` : ref.slice(2);
export const studyStartRoute = (ref) => `${studyStartOverview}/${readingSlug(ref)}`;

export function catalogReadingFromStart(path) {
  const ref = studyStartPath.find((key) => studyStartRoute(key) === path);
  return ref ? `clf-c02/${readingSlug(ref)}` : null;
}
