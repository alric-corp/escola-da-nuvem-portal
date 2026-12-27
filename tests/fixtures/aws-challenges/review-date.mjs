export const v3ChallengeIds = [
  "clf-arquiteto-por-um-dia", "clf-grande-migracao-aws", "clf-responsavel-pelo-orcamento",
  "clf-quem-pode-acessar", "clf-protegendo-organizacao-aws", "clf-dia-da-auditoria",
  "clf-resposta-a-incidentes", "clf-investigando-fatura-inesperada",
];

// Runs in the browser. Count the rectangles of the complete date, including its slashes.
export function reviewDateLayout(summary) {
  const walker = document.createTreeWalker(summary, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const match = /\b\d{2}\/\d{2}\/\d{4}\b/.exec(node.data);
    if (!match) continue;
    const range = document.createRange();
    range.setStart(node, match.index);
    range.setEnd(node, match.index + match[0].length);
    const rects = [...range.getClientRects()];
    return {
      text: match[0],
      datetime: summary.querySelector("time")?.getAttribute("datetime") ?? null,
      rects: rects.length,
      fits: rects.length > 0 && rects.every(({ left, right }) => left >= 0 && right <= innerWidth + 1),
    };
  }
  return { text: null, datetime: null, rects: 0, fits: false };
}
