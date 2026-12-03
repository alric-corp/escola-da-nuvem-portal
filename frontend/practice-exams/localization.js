export const practiceLanguages = ["pt-BR", "en"];

const plainText = (value) => typeof value === "string" && !!value.trim();

function highlightRanges(prompt, phrases, context) {
  if (!Array.isArray(phrases) || !phrases.length) throw new Error(`Destaques vazios ou inválidos em ${context}.`);
  const ranges = phrases.map((phrase) => {
    if (!plainText(phrase) || phrase !== phrase.trim()) throw new Error(`Destaque inválido em ${context}.`);
    const start = prompt.indexOf(phrase);
    if (start < 0) throw new Error(`Destaque ausente em ${context}: ${phrase}`);
    if (prompt.indexOf(phrase, start + 1) >= 0) throw new Error(`Destaque ambíguo em ${context}: ${phrase}`);
    return { start, end: start + phrase.length };
  }).sort((a, b) => a.start - b.start);
  if (ranges.some(({ start }, index) => index > 0 && start < ranges[index - 1].end))
    throw new Error(`Destaques sobrepostos em ${context}.`);
  return ranges;
}

function englishContent(question, translation, context) {
  if (typeof translation !== "object" || Object.keys(translation).some((key) => !["prompt", "options", "note"].includes(key)))
    throw new Error(`Campos em inglês inválidos em ${context}.`);
  const { prompt, options, note } = translation;
  if (!plainText(prompt) || (question.note && !plainText(note)) || (note !== undefined && !plainText(note)))
    throw new Error(`Enunciado ou nota em inglês ausente ou inválido em ${context}.`);
  if (!options || Array.isArray(options) || Object.keys(options).length !== question.options.length ||
      !question.options.every(({ id }) => Object.hasOwn(options, id)))
    throw new Error(`IDs de alternativas em inglês divergentes em ${context}.`);
  for (const option of question.options) {
    const translation = options[option.id];
    if (!Array.isArray(translation) || translation.length !== 2 || !plainText(translation[0]) ||
        (option.explanation ? !plainText(translation[1]) : typeof translation[1] !== "string"))
      throw new Error(`Texto ou explicação em inglês ausente em ${context}/${option.id}.`);
  }
  return { prompt, options, note };
}

// Complementa a mesma entidade. O gabarito, as referências e os IDs continuam no registro original.
export function withQuestionLocales(questions, entries, bankId) {
  const byId = new Set(questions.map(({ id }) => String(id)));
  for (const id of Object.keys(entries)) {
    if (!byId.has(id)) throw new Error(`Questão desconhecida no conteúdo bilíngue: ${bankId}/${id}.`);
  }
  return questions.map((question) => {
    if (!Object.hasOwn(entries, question.id)) return question;
    const context = `${bankId}/${question.id}`;
    const { en, highlights } = entries[question.id] || {};
    if (!en && !highlights) throw new Error(`Conteúdo localizado vazio em ${context}.`);
    const locales = { "pt-BR": { prompt: question.prompt } };
    if (en) locales.en = englishContent(question, en, context);
    if (highlights) {
      if (typeof highlights !== "object" || !Object.keys(highlights).length)
        throw new Error(`Destaques vazios ou inválidos em ${context}.`);
      if (en && highlights["pt-BR"]?.length !== highlights.en?.length)
        throw new Error(`Quantidade de destaques divergente em ${context}.`);
      for (const [language, phrases] of Object.entries(highlights)) {
        if (!Object.hasOwn(locales, language)) throw new Error(`Idioma sem enunciado para destaque em ${context}/${language}.`);
        const version = locales[language];
        version.highlights = highlightRanges(version.prompt, phrases, `${context}/${language}`);
      }
    }
    return { ...question, locales };
  });
}

export function questionContent(question, language) {
  const lang = language === "en" && question.locales?.en ? "en" : "pt-BR";
  const locale = question.locales?.[lang];
  return {
    lang, prompt: locale?.prompt ?? question.prompt, note: locale?.note ?? question.note,
    options: locale?.options, highlights: locale?.highlights ?? [],
  };
}
