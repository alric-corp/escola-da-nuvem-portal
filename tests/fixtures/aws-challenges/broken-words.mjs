// Executado na página (page.evaluate). Mede o CSS efetivo, sem trocar regras: para cada palavra visível do desafio, localiza
// por Range, caractere a caractere, os pontos em que ela muda de linha. Um ponto só é aceito se for depois de um hífen do
// próprio texto ou se for um ponto de hifenização que o próprio navegador oferece para a palavra, medido numa cópia isolada
// com a mesma fonte, `hyphens: auto` e largura mínima. Qualquer outro ponto é palavra partida no meio.
// Passada a page.evaluate com a raiz do desafio; devolve as palavras partidas fora de um ponto de hifenização.
export const brokenWords = (root) => {
  const lines = (node, start, length) => {
    const tops = [];
    for (let i = 0; i < length; i++) {
      const range = document.createRange();
      range.setStart(node, start + i);
      range.setEnd(node, start + i + 1);
      // O caractere que recebe o hífen gerado pode ter dois retângulos (o hífen no fim da linha e o próprio caractere na
      // seguinte): vale o último, que é onde o caractere aparece.
      const rects = [...range.getClientRects()].filter((rect) => rect.width || rect.height);
      tops.push(rects.at(-1) ?? null);
    }
    const breaks = [];
    let last = tops.find(Boolean);
    tops.forEach((rect, index) => {
      if (!rect || !last) return;
      if (Math.abs(rect.top - last.top) > last.height / 2) breaks.push(index);
      last = rect;
    });
    return breaks;
  };
  const allowedCache = new Map();
  const allowed = (word, style) => {
    const key = `${style.font}|${word}`;
    if (allowedCache.has(key)) return allowedCache.get(key);
    const probe = document.createElement("span");
    probe.lang = "pt-BR";
    probe.textContent = word;
    Object.assign(probe.style, {
      position: "absolute", visibility: "hidden", insetBlockStart: "0", insetInlineStart: "0", display: "block",
      font: style.font, letterSpacing: style.letterSpacing, textTransform: style.textTransform, hyphens: "auto", overflowWrap: "normal",
      wordBreak: "normal", whiteSpace: "normal",
    });
    probe.style.inlineSize = "max-content";
    document.body.append(probe);
    // Larguras decrescentes revelam, uma a uma, as quebras que o hifenizador do navegador aceita para a palavra.
    const natural = probe.getBoundingClientRect().width;
    const points = new Set();
    for (let step = 1; step <= 24; step++) {
      probe.style.inlineSize = `${Math.max(1, natural * (1 - step / 25))}px`;
      for (const index of lines(probe.firstChild, 0, word.length)) points.add(index);
    }
    probe.remove();
    allowedCache.set(key, points);
    return points;
  };
  const broken = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let text = walker.nextNode(); text; text = walker.nextNode()) {
    const host = text.parentElement;
    if (!host || host.closest("[hidden], .sr-only, option, select, script, style")) continue;
    if (host.closest("details:not([open]) > :not(summary)")) continue;
    const style = getComputedStyle(host);
    for (const match of text.data.matchAll(/\S{2,}/g)) {
      const word = match[0];
      // Segunda onda (#139): a barra de texto de ■ e □ não é palavra; os números do enunciado trazem o mesmo dado. Ela pode ocupar duas linhas.
      if (/^[■□]+$/.test(word)) continue;
      const breaks = lines(text, match.index, word.length);
      if (!breaks.length) continue;
      const isDate = /^\d{2}\/\d{2}\/\d{4}$/.test(word);
      const points = isDate ? null : allowed(word, style);
      const bad = isDate ? breaks : breaks.filter((index) => word[index - 1] !== "-" && word[index - 1] !== "/" && !points.has(index));
      if (bad.length) broken.push(`${word} (${word.slice(0, bad[0])}|${word.slice(bad[0])}) em ${host.tagName.toLowerCase()}`);
    }
  }
  return broken;
};
