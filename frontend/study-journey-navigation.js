const queryKey = "jornada";
export const studyJourneyCertification = "clf-c02";
export const studyJourneyPath = (search) => new URLSearchParams(search).get(queryKey);

export function studyJourneyHref(certificationId, current = location.href) {
  const url = new URL(current);
  if (certificationId === null) url.searchParams.delete(queryKey);
  else {
    url.searchParams.set(queryKey, certificationId);
    url.searchParams.delete("simulados");
    url.searchParams.delete("biblioteca");
  }
  url.hash = "";
  return url.pathname + url.search;
}
