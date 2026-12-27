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
    const summaryBounds = summary.getBoundingClientRect();
    const panelBounds = summary.parentElement.getBoundingClientRect();
    const fitsWithin = ({ left, right }) => rects.length > 0 &&
      rects.every((rect) => rect.left >= left - 0.5 && rect.right <= right + 0.5);
    return {
      text: match[0],
      datetime: summary.querySelector("time")?.getAttribute("datetime") ?? null,
      rects: rects.length,
      fits: fitsWithin({ left: 0, right: innerWidth }),
      fitsSummary: fitsWithin(summaryBounds),
      fitsPanel: fitsWithin(panelBounds),
      right: rects.length ? Math.max(...rects.map(({ right }) => right)) : null,
      summaryRight: summaryBounds.right,
      panelRight: panelBounds.right,
    };
  }
  return { text: null, datetime: null, rects: 0, fits: false, fitsSummary: false, fitsPanel: false };
}
