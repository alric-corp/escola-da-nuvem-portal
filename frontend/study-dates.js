// Datas de estudo acompanham o fuso do dispositivo. Datas acadêmicas e prazos
// de simulados que indicam Brasília continuam usando formatOperationalDate.
const localDateTime = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" });

export function formatStudyDateTime(timestamp, fallback = "") {
  return Number.isFinite(timestamp) && Number.isFinite(new Date(timestamp).getTime())
    ? localDateTime.format(timestamp)
    : fallback;
}
