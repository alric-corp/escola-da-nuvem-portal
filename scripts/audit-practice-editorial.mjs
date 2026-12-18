import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
import { isDeepStrictEqual, parseArgs } from "node:util";
import { fundamentalDomains } from "../frontend/data/aws-library/clf-c02/fundamentals/domains.js";
import { isOfficialReference } from "../frontend/practice-exams/question.js";

const usage = `Auditoria editorial CLF-C02 (#187). Lê os simulados do repositório, sem rede ou dados de alunos.
  node scripts/audit-practice-editorial.mjs [--format markdown|json]
  node --test tests/practice-editorial-audit.mjs
Saída padrão em Markdown. 0 indica conclusão, 1 erro estrutural, 2 falha de execução.
Alertas de revisão não alteram o código de saída. Nenhum arquivo é gravado.
Para comparar a correção publicada, use também node scripts/build-learning-exam-catalog.mjs --check --baseline <SHA>.`;

const languages = ["pt-BR", "en"];
const text = value => typeof value === "string" && value.trim().length > 0;
const stableId = value => text(value) && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
const array = value => Array.isArray(value) ? value : [];
const normalize = value => value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/\s+/g, " ").trim();
const distinct = values => new Set(values).size === values.length;
const increment = (counts, key) => { counts[key] = (counts[key] ?? 0) + 1; };
const countDomains = () => Object.fromEntries(fundamentalDomains.map(({ id }) => [id, 0]));
const tasks = new Map(fundamentalDomains.flatMap(domain => domain.tasks.map(task => [task.id, domain.id])));
const similarity = { version: "jaccard-words-same-answer-v1", threshold: 0.6 };

// Recorte revisado da #187 (NM, PE e DI). Um distrator pode ser intencional.
// O padrão só sinaliza o rótulo da alternativa. Não corrige nomes nem infere inexistência.
const names = [
  [/^Amazon QuickSight$/i, "AWS Quick Sight", "https://aws.amazon.com/quick/quicksight/"],
  [/^Amazon Instance Store$/i, "Amazon EC2 Instance Store", "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/InstanceStorage.html"],
  [/^AWS Mobile Farm$/i, "AWS Device Farm", "https://aws.amazon.com/device-farm/"],
  [/^Amazon Customize$/i, "Amazon Personalize", "https://aws.amazon.com/personalize/"],
  [/^AWS Corporate Support$/i, "Planos de suporte", "https://aws.amazon.com/premiumsupport/plans/"],
  [/^Amazon S3 Random Access\b/i, "Classes do S3", "https://aws.amazon.com/s3/storage-classes/"],
];

function official(url, title) {
  if (!isOfficialReference({ url, title })) return false;
  const { hostname, pathname } = new URL(url);
  return pathname.startsWith(hostname === "aws.amazon.com" ? "/pt/" : "/pt_br/");
}

function validHighlights(locale) {
  const ranges = array(locale?.highlights);
  return text(locale?.prompt) && ranges.length > 0 && ranges.every((range, index) =>
    Number.isInteger(range?.start) && Number.isInteger(range?.end) && range.start < range.end &&
    range.start >= (ranges[index - 1]?.end ?? 0) && range.end <= locale.prompt.length &&
    text(locale.prompt.slice(range.start, range.end)));
}

// Sinal conservador para pares PT/EN. Compara prazos explícitos, sem confundir
// dígitos em nomes de serviços, horas do relógio ou a expressão de cobertura 24x7.
const spelled = new Map([
  "um uma one", "dois duas two", "tres three", "quatro four", "cinco five", "seis six",
  "sete seven", "oito eight", "nove nine", "dez ten", "onze eleven", "doze twelve",
].flatMap((group, index) => group.split(" ").map(key => [key, index + 1])));

function durations(value) {
  const tokens = normalize(value)
    .replace(/\b24\s*(?:horas? (?:por|ao) dia|hours? (?:per|a) day)(?:[,\s]+(?:(?:e|and) )?(?:7|sete|seven) (?:dias? (?:por|na) semana|days? (?:per|a) week))?\b/g, "")
    .matchAll(/\b(\d+(?:[.,]\d+)?|[a-z]+)[ -](?:instance-)?(minutos?|minutes?|horas?|hours?|dias?|days?)\b/g);
  const minutes = new Set();
  for (const [, amount, unit] of tokens) {
    const n = spelled.get(amount) ?? Number(amount.replace(",", "."));
    if (Number.isFinite(n)) minutes.add(n * ({ m: 1, h: 60, d: 1440 })[unit[0]]);
  }
  return [...minutes].sort((a, b) => a - b);
}

function compareDurations(pt, en, where, field, review) {
  if (!text(pt) || !text(en)) return;
  const a = durations(pt), b = durations(en);
  if (a.length && b.length && a.join() !== b.join())
    review.push({ code: "PT_EN_DURATION", ...where, field, minutes: { "pt-BR": a, en: b } });
}

// Comparar só respostas corretas de texto equivalente evita cruzar todos os pares.
// Letras de alternativas não identificam conceitos entre bancos.
function comparePrompts(items, review) {
  const byPrompt = new Map(), byAnswer = new Map();
  for (const { where, prompt, answer } of items) {
    const same = byPrompt.get(prompt) ?? [];
    for (const other of same)
      review.push({ code: where.bankVersion === other.bankVersion ? "REPEATED_PROMPT" : "SHARED_PROMPT", ...where, other });
    same.push(where);
    byPrompt.set(prompt, same);
    if (!answer) continue;
    const words = new Set(prompt.match(/[\p{L}\p{N}]+/gu));
    const candidates = byAnswer.get(answer) ?? [];
    for (const candidate of candidates) {
      if (prompt === candidate.prompt) continue;
      let common = 0;
      for (const word of words) if (candidate.words.has(word)) common++;
      const score = common / (words.size + candidate.words.size - common || 1);
      if (score >= similarity.threshold)
        review.push({ code: "SIMILAR_PROMPT", ...where, other: candidate.where, score: Number(score.toFixed(3)) });
    }
    candidates.push({ prompt, words, where });
    byAnswer.set(answer, candidates);
  }
}

function auditLanguage(question, language, location, report, prompts) {
  const where = { ...location, language };
  const locale = question.locales?.[language];
  const en = language === "en";
  const prompt = en ? locale?.prompt : question.prompt;
  const options = array(question.options);
  const correct = array(question.correct);
  const fail = code => report.errors.push({ code, ...where });
  if (!text(prompt) || (!en && locale?.prompt !== prompt)) fail("PROMPT");
  if (!validHighlights(locale)) fail("HIGHLIGHTS");
  if (en) {
    const values = locale?.options;
    if (locale && Object.hasOwn(locale, "correct")) fail("LOCALIZED_ANSWER_KEY");
    if (!values || Array.isArray(values) || Object.keys(values).length !== options.length ||
      options.some(option => !Object.hasOwn(values, option?.id))) fail("PT_EN_OPTION_IDS");
    if (text(question.note) ? !text(locale?.note) : locale?.note !== undefined) fail("PT_EN_NOTE");
    if (locale?.highlights?.length !== question.locales?.["pt-BR"]?.highlights?.length) fail("PT_EN_HIGHLIGHTS");
    compareDurations(question.prompt, prompt, where, "prompt", report.review);
    compareDurations(question.note, locale?.note, where, "note", report.review);
  }
  const labels = [];
  for (const option of options) {
    const id = option?.id, at = { ...where, optionId: id };
    const pair = en ? locale?.options?.[id] : [option?.text, option?.explanation];
    if (!Array.isArray(pair) || pair.length !== 2 || !text(pair[0]) || !text(pair[1])) {
      report.errors.push({ code: "OPTION_CONTENT", ...at });
      continue;
    }
    const [label, explanation] = pair;
    if (en) {
      compareDurations(option?.text, label, at, "option", report.review);
      compareDurations(option?.explanation, explanation, at, "explanation", report.review);
    }
    for (const [pattern, subject, source] of names) if (pattern.test(label.trim()))
      report.review.push({ code: "SERVICE_NAME", ...at, subject, source });
    const exact = label.trim().normalize("NFC");
    labels.push({ exact, value: normalize(exact), length: exact.length, correct: correct.includes(id) });
  }
  if (labels.length !== options.length || !labels.length || !text(prompt)) return;
  if (!distinct(labels.map(label => label.exact))) fail("DUPLICATE_OPTION_TEXT");
  const answers = labels.filter(label => label.correct);
  if (answers.length === 1) {
    const sizes = report.longestAnswer[language];
    sizes.single++;
    const max = Math.max(...labels.map(label => label.length));
    if (answers[0].length === max) {
      if (labels.filter(label => label.length === max).length === 1) sizes.unique++;
      else sizes.tied++;
    }
  }
  prompts?.push({ where, prompt: normalize(prompt), answer: answers.map(label => label.value).sort().join("\n") });
}

function auditQuestion(question, where, report, urls) {
  const options = array(question.options), correct = array(question.correct);
  const fail = code => report.errors.push({ code, ...where });
  const ids = options.map(option => option?.id);
  const keys = options.map(option => option?.key);
  if (ids.length < 2 || !distinct(ids) || !ids.every(id => text(id) && /^[A-F]$/.test(id))) fail("OPTION_IDS");
  if (!distinct(keys) || !keys.every(stableId)) fail("OPTION_KEYS");
  if (!correct.length || correct.length >= ids.length || !distinct(correct) || !correct.every(id => ids.includes(id))) fail("ANSWER_KEY");
  if ((correct.length === 1 && ids.length !== 4) || (correct.length > 1 && ids.length < 5)) fail("QUESTION_FORMAT");
  if (!official(question.source, question.prompt)) fail("QUESTION_SOURCE");
  increment(report.formats, `${correct.length}/${options.length}`);
  report.totals.options += options.length;
  for (const option of options) {
    const refs = array(option?.references);
    const at = { ...where, optionId: option?.id };
    if (!refs.length) report.errors.push({ code: "MISSING_REFERENCE", ...at });
    for (const [index, ref] of refs.entries()) {
      report.totals.references++;
      if (!official(ref?.url, ref?.title) || !text(ref.titleEn)) {
        report.errors.push({ code: "REFERENCE", ...at, referenceIndex: index });
        continue;
      }
      increment(report.hosts, new URL(ref.url).hostname);
      urls.add(ref.url);
    }
  }
}

export function auditPracticeEditorial(catalog) {
  const exams = catalog.filter(exam => exam.available !== false);
  const prompts = { "pt-BR": [], en: [] };
  const urls = new Set();
  const report = {
    contentSha256: createHash("sha256").update(JSON.stringify(catalog)).digest("hex"),
    totals: { exams: exams.length, withheldExams: catalog.length - exams.length, questions: 0, options: 0, references: 0 },
    referenceWeights: Object.fromEntries(fundamentalDomains.map(({ id, weight }) => [id, weight])),
    domains: countDomains(), tasks: Object.fromEntries([...tasks.keys()].map(id => [id, 0])),
    formats: {}, hosts: {}, banks: [],
    longestAnswer: Object.fromEntries(languages.map(lang => [lang, { single: 0, unique: 0, tied: 0 }])),
    similarity, errors: [], review: [],
  };
  if (!exams.length) report.errors.push({ code: "EMPTY_CATALOG" });
  const seen = new Set(), identities = new Map();
  for (const exam of exams) {
    const bank = { examId: exam.id, bankVersion: exam.bankId };
    const questions = array(exam.questions);
    if (!stableId(exam.id) || !stableId(exam.bankId) || seen.has(exam.id) || !questions.length)
      report.errors.push({ code: "EXAM", ...bank });
    seen.add(exam.id);
    const stats = { ...bank, difficultyId: exam.difficultyId, questions: questions.length, domains: countDomains() };
    report.banks.push(stats);
    report.totals.questions += questions.length;
    const ids = new Set();
    for (const item of questions) {
      const question = item ?? {}, where = { ...bank, questionId: question.id };
      if (!Number.isSafeInteger(question.id) || question.id < 1 || ids.has(question.id))
        report.errors.push({ code: "QUESTION_ID", ...where });
      ids.add(question.id);
      if (!Object.hasOwn(report.domains, question.domain) || tasks.get(question.task) !== question.domain)
        report.errors.push({ code: "DOMAIN_TASK", ...where });
      else {
        increment(report.domains, question.domain);
        increment(stats.domains, question.domain);
        increment(report.tasks, question.task);
      }
      auditQuestion(question, where, report, urls);
      // Mais de um simulado pode reutilizar a mesma questão do mesmo banco.
      const identity = `${exam.bankId}/${question.id}`;
      const previous = identities.get(identity);
      if (previous && !isDeepStrictEqual(previous, question))
        report.errors.push({ code: "BANK_QUESTION_MISMATCH", ...where });
      for (const language of languages)
        auditLanguage(question, language, where, report, previous ? null : prompts[language]);
      if (!previous) identities.set(identity, question);
    }
  }
  report.totals.uniqueOfficialUrls = urls.size;
  report.totals.uniqueQuestions = identities.size;
  for (const entries of Object.values(prompts)) comparePrompts(entries, report.review);
  return report;
}

function location(item) {
  if (!item?.examId) return "—";
  const id = item.bankVersion === item.examId ? item.examId : `${item.examId} (${item.bankVersion})`;
  return [id, item.questionId, item.optionId, item.language].filter(field => field != null).join(" / ");
}

export function markdown(report) {
  const { totals, domains, longestAnswer, banks, errors, review } = report;
  return [
    "# Auditoria editorial CLF-C02", "", `SHA-256 do conteúdo carregado · ${report.contentSha256}`, "",
    `${totals.exams} simulados disponíveis · ${totals.withheldExams} indisponíveis fora da análise.`,
    `${totals.questions} questões (${totals.uniqueQuestions} distintas) · ${totals.options} alternativas · ${totals.references} referências em alternativas · ${totals.uniqueOfficialUrls} URLs oficiais distintas.`,
    "A origem das referências é verificada localmente. Disponibilidade e atualidade das páginas exigem conferência independente.",
    "Ocorrências válidas por origem · " + Object.entries(report.hosts).map(([host, n]) => `${host} (${n})`).join(", "), "",
    "## Distribuição por domínio", "",
    "Pesos do guia, apenas para referência · " + Object.entries(report.referenceWeights).map(([id, weight]) => `D${id} ${weight}%`).join(", "), "",
    "| Simulado · versão | Nível | Questões | D1 | D2 | D3 | D4 |", "|---|---|---:|---:|---:|---:|---:|",
    ...banks.map(bank => `| ${location(bank)} | ${bank.difficultyId} | ${bank.questions} | ${Object.values(bank.domains).join(" | ")} |`),
    `| Total | | ${totals.questions} | ${Object.values(domains).join(" | ")} |`, "",
    "Cobertura por tarefa · " + Object.entries(report.tasks).map(([id, n]) => `${id} (${n})`).join(", "), "",
    "Formatos (corretas/alternativas) · " + Object.entries(report.formats).map(([format, n]) => `${format} (${n})`).join(", "), "",
    "## Alternativa correta mais longa", "",
    "Nas questões de resposta única, contagem da maior isolada e dos empates em que a correta está entre as maiores.",
    ...languages.map(lang => `- ${lang} · ${longestAnswer[lang].unique} isoladas e ${longestAnswer[lang].tied} empates em ${longestAnswer[lang].single} questões.`), "",
    `## Erros estruturais (${errors.length})`, "",
    ...errors.map(item => `- ${location(item)} · ${item.code}${item.referenceIndex == null ? "" : ` · referência ${item.referenceIndex + 1}`}`), "",
    `## Revisão humana (${review.length})`, "",
    `A regra ${report.similarity.version} compara conjuntos de palavras com Jaccard ≥ ${report.similarity.threshold} e a mesma resposta em texto.`,
    "Enunciados iguais ou similares, rótulos selecionados na #187 e diferenças entre prazos explícitos nos dois idiomas são pistas para revisão. Repetições entre bancos podem ser intencionais.", "",
    ...review.map(item => {
      const detail = item.other ? `${location(item.other)}${item.score != null ? ` (${item.score})` : ""}`
        : item.source ? `[${item.subject}](${item.source})`
          : `${item.field} · minutos PT-BR [${item.minutes["pt-BR"]}] / EN [${item.minutes.en}]`;
      return `- ${location(item)} · ${item.code} · ${detail}`;
    }), "",
  ].join("\n");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const { values } = parseArgs({ options: { help: { type: "boolean", short: "h" }, format: { type: "string", default: "markdown" } } });
    if (values.help) console.log(usage);
    else {
      if (!["json", "markdown"].includes(values.format)) throw new Error(usage);
      const { practiceExams } = await import("../frontend/practice-content.js");
      const report = auditPracticeEditorial(practiceExams.filter(exam => exam.certificationId === "clf-c02"));
      process.stdout.write(values.format === "json" ? JSON.stringify(report, null, 2) + "\n" : markdown(report));
      if (report.errors.length) process.exitCode = 1;
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 2;
  }
}
