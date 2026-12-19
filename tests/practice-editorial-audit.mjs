import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { auditPracticeEditorial, markdown } from "../scripts/audit-practice-editorial.mjs";
import { practiceDomains, practiceExams } from "../frontend/practice-content.js";

const catalog = practiceExams.filter(exam => exam.certificationId === "clf-c02");
const command = fileURLToPath(new URL("../scripts/audit-practice-editorial.mjs", import.meta.url));
const run = (...args) => spawnSync(process.execPath, [command, ...args], { encoding: "utf8", maxBuffer: 4_000_000 });

// A mesma pergunta pode ter IDs locais iguais em bancos e versões diferentes.
function sample(examId = "example", id = 1) {
  const prompt = "Quais são os benefícios de usar a nuvem AWS?";
  const source = "https://aws.amazon.com/pt/what-is-cloud-computing/";
  const options = ["A", "B", "C", "D"].map(letter => ({
    id: letter, key: "choice-" + letter.toLowerCase(), text: "Resposta " + letter, explanation: "Comentário " + letter,
    references: [{ title: "Fonte", titleEn: "Source", url: source }],
  }));
  const question = {
    id, task: "1.1", domain: "1", prompt, source, options, correct: ["A"],
    locales: {
      "pt-BR": { prompt, highlights: [{ start: 0, end: 5 }] },
      en: { prompt: "What are the benefits of using the AWS Cloud?", highlights: [{ start: 0, end: 4 }],
        options: Object.fromEntries(options.map(o => [o.id, ["Answer " + o.id, "Feedback " + o.id]])) },
    },
  };
  return { id: examId, bankId: examId + "-v1", difficultyId: "easy", questions: [question] };
}

function change(mutation) {
  const exam = sample();
  const question = exam.questions[0];
  mutation(question, question.options[0], question.locales.en, exam);
  return auditPracticeEditorial([exam]);
}

test("N4 lê o catálogo CLF-C02 e concilia referências, questões e domínios com os dados vigentes", () => {
  const report = auditPracticeEditorial(catalog);
  assert.match(report.contentSha256, /^[a-f0-9]{64}$/);
  const available = catalog.filter(exam => exam.available);
  const questions = available.flatMap(exam => exam.questions);
  assert.equal(report.banks.length, available.length);
  for (const { id, bankId, questions } of available) {
    const entry = report.banks.find(bank => bank.examId === id);
    assert.equal(entry.bankVersion, bankId);
    assert.equal(entry.questions, questions.length);
  }
  assert.deepEqual(report.domains, Object.fromEntries(practiceDomains.map(({ id }) =>
    [id, questions.filter(question => question.domain === id).length])));
  assert.deepEqual(report.referenceWeights, Object.fromEntries(practiceDomains.map(({ id, weight }) => [id, weight])));
  assert.equal(Object.values(report.formats).reduce((a, b) => a + b), questions.length);
  const options = questions.flatMap(question => question.options);
  const refs = options.flatMap(option => option.references);
  assert.equal(report.totals.exams, available.length);
  assert.equal(report.totals.withheldExams, catalog.length - available.length);
  assert.equal(report.totals.questions, questions.length);
  assert.equal(report.totals.options, options.length);
  assert.equal(report.totals.references, refs.length);
  assert.ok(report.review.every(item => item.examId && item.bankVersion && item.questionId));
});

test("N4 distingue simulados indisponíveis e reutilização legítima de questões, rejeitando IDs inválidos", () => {
  const original = sample(), sameBank = { ...original, id: "second" };
  const withheld = { ...sample("withheld"), available: false, questions: [] };
  const { errors, review, totals } = auditPracticeEditorial([original, sameBank, withheld]);
  assert.deepEqual(errors, []);
  assert.deepEqual(review, []);
  assert.equal(totals.exams, 2);
  assert.equal(totals.withheldExams, 1);
  assert.equal(totals.questions, 2);
  assert.equal(totals.uniqueQuestions, 1);
  for (const invalid of [original, sample("spaces in id"), { ...sameBank, bankId: "v1/" }])
    assert.ok(auditPracticeEditorial([original, invalid]).errors.some(item => item.code === "EXAM"));
  const divergent = structuredClone(sameBank);
  divergent.questions[0].correct = ["C"];
  assert.deepEqual(auditPracticeEditorial([original, divergent]).errors, [
    { code: "BANK_QUESTION_MISMATCH", examId: divergent.id, bankVersion: original.bankId, questionId: 1 },
  ]);
  const full = { ...sameBank, questions: [...sameBank.questions, sample("second", 2).questions[0]] };
  for (const exams of [[original, full], [full, original]]) {
    const { review } = auditPracticeEditorial(exams);
    assert.deepEqual(review.map(item => item.code), ["REPEATED_PROMPT", "REPEATED_PROMPT"]);
  }
});

test("N4 distingue falhas de integridade de alertas e localiza cada uma na versão auditada", () => {
  assert.equal(auditPracticeEditorial([]).errors[0].code, "EMPTY_CATALOG");
  for (const [code, mutation] of [
    ["DOMAIN_TASK", q => { q.task = "4.2"; }],
    ["DOMAIN_TASK", q => { q.task = "1.99"; }],
    ["QUESTION_ID", (q, o, en, exam) => exam.questions.push(structuredClone(q))],
    ["OPTION_IDS", (q, o) => { o.id = q.options[1].id; }],
    ["OPTION_KEYS", (q, o) => { o.key = q.options[1].key; }],
    ["ANSWER_KEY", q => { q.correct = ["A", "A"]; }],
    ["ANSWER_KEY", q => { q.correct = ["Z"]; }],
    ["ANSWER_KEY", q => { q.correct = []; }],
    ["QUESTION_FORMAT", q => { q.options.pop(); }],
    ["QUESTION_FORMAT", q => { q.correct = ["A", "B"]; }],
    ["DUPLICATE_OPTION_TEXT", (q, o) => { o.text = q.options[1].text; }],
    ["DUPLICATE_OPTION_TEXT", (q, o, en) => { en.options.A[0] = en.options.B[0]; }],
    ["OPTION_CONTENT", (q, o) => { o.explanation = " "; }],
    ["OPTION_CONTENT", (q, o, en) => { en.options.A[1] = ""; }],
    ["PT_EN_OPTION_IDS", (q, o, en) => { en.options.Z = en.options.A; delete en.options.A; }],
    ["LOCALIZED_ANSWER_KEY", (q, o, en) => { en.correct = ["B"]; }],
    ["PROMPT", q => { delete q.locales.en; }], // O fallback PT do portal não prova a existência de EN.
    ["PT_EN_NOTE", (q, o, en) => { q.note = "Uma nota"; delete en.note; }],
    ["HIGHLIGHTS", (q, o, en) => { en.highlights[0].end = en.prompt.length + 1; }],
    ["PT_EN_HIGHLIGHTS", (q, o, en) => { en.highlights.push(en.highlights[0]); }],
    ["QUESTION_SOURCE", q => { q.source = "https://example.org/pt/"; }],
    ["MISSING_REFERENCE", (q, o) => { o.references = []; }],
    ["REFERENCE", (q, o) => { o.references[0].titleEn = " "; }],
  ]) {
    const { errors } = change(mutation);
    assert.ok(errors.some(error => error.code === code && error.examId === "example" &&
      error.bankVersion === "example-v1" && error.questionId === 1), code);
  }
  const { errors } = change(q => {
    q.options[0].text = "Fotos/Logo.png";
    q.options[1].text = "fotos/logo.png";
  });
  assert.deepEqual(errors, []);
});

test("N4 identifica a referência por índice sem divulgar URL inválida nem consultar a rede", () => {
  for (const url of ["http://aws.amazon.com/pt/s3/", "https://aws.amazon.com.example.org/pt/s3/",
    "https://docs.aws.amazon.com/en_us/example/", "https://aws.amazon.com:8443/pt/s3/", "URL inválida"]) {
    const report = change((q, o) => o.references.push({ title: "Fonte", titleEn: "Source", url }));
    assert.deepEqual(report.errors.map(x => [x.code, x.optionId, x.referenceIndex]), [["REFERENCE", "A", 1]]);
    assert.ok(!JSON.stringify(report).includes(url));
    assert.ok(!markdown(report).includes(url));
  }
});

test("N4 separa repetições internas, enunciados compartilhados e semelhança com a mesma resposta por texto", () => {
  const exam = sample(), other = sample("other");
  const second = sample("example", 2).questions[0];
  exam.questions.push(second);
  second.prompt = second.locales["pt-BR"].prompt = "  QUAIS   são os beneficios de usar a nuvem AWS?  ";
  const { errors, review, similarity } = auditPracticeEditorial([exam, other]);
  assert.equal(similarity.version, "jaccard-words-same-answer-v1");
  assert.deepEqual(errors, []);
  assert.deepEqual(review.filter(x => x.code === "REPEATED_PROMPT").map(x => x.language), ["pt-BR", "en"]);
  assert.equal(review.filter(x => x.code === "SHARED_PROMPT").length, 4);
  assert.ok(review.every(x => x.questionId && x.other?.questionId && x.other.bankVersion));
  exam.questions.pop();
  const q = other.questions[0];
  q.prompt = q.locales["pt-BR"].prompt = q.prompt + " Para uma empresa?";
  q.correct = ["B"];
  const matching = () => auditPracticeEditorial([exam, other]).review.filter(x => x.code === "SIMILAR_PROMPT");
  assert.deepEqual(matching(), []);
  // A mesma resposta textual ocupa outra posição.
  [q.options[0].text, q.options[1].text] = [q.options[1].text, q.options[0].text];
  const [pair] = matching();
  assert.equal(pair.language, "pt-BR");
  assert.ok(pair.score >= similarity.threshold && pair.score < 1);
});

test("N4 trata nomenclatura e prazos PT/EN como triagem com controles negativos", () => {
  const durationWarnings = (pt, en) => change(q => {
    q.note = pt;
    q.locales.en.note = en;
  }).review.filter(item => item.code === "PT_EN_DURATION");
  for (const [pt, en] of [
    ["24 horas por dia, 7 dias por semana", "24x7"],
    ["24 horas por dia, 7 dias por semana. Prazo de 3 horas.", "24x7. Deadline of 3 hours."],
    ["Prazo de 3 horas. Cobertura 24x7.", "Deadline of 3 hours. Available 24 hours a day and seven days a week."],
    ["seis horas", "6 hours"],
    ["30 minutos", "30-minute"],
    ["três horas de uso de instância", "three instance-hours"],
    ["1,5 horas", "90 minutes"],
    ["5 minutos", "five minutes, within five minutes"],
  ]) assert.deepEqual(durationWarnings(pt, en), []);
  const [diff] = durationWarnings("6 horas", "7 hours");
  assert.deepEqual(diff.minutes, { "pt-BR": [360], en: [420] });
  assert.equal(diff.field, "note");
  const { errors, review } = change((q, o, en) => {
    o.text = "Amazon QuickSight (agora AWS Quick Sight)";
    en.options.A[0] = "Amazon QuickSight";
  });
  assert.deepEqual(errors, []);
  const names = review.filter(item => item.code === "SERVICE_NAME");
  assert.equal(names.length, 1);
  assert.equal(names[0].language, "en");
  assert.equal(names[0].optionId, "A");
  assert.equal(names[0].source, "https://aws.amazon.com/quick/quicksight/");
});

test("N4 separa empates na resposta mais longa e exclui múltiplas do denominador", () => {
  function measure(correct, labels) {
    return change(q => {
      q.correct = correct;
      q.options.forEach((o, i) => { o.text = labels[i]; });
    }).longestAnswer["pt-BR"];
  }
  const labels = ["aaaa", "bbbb", "cc", "d"];
  assert.deepEqual(measure(["A"], labels), { single: 1, tied: 1, unique: 0 });
  assert.deepEqual(measure(["C"], labels), { single: 1, tied: 0, unique: 0 });
  assert.deepEqual(measure(["A", "B"], labels), { single: 0, tied: 0, unique: 0 });
  assert.deepEqual(measure(["A"], ["aaaaa", "bbb", "cc", "d"]), { single: 1, tied: 0, unique: 1 });
});

test("N4 CLI reproduz JSON estável e Markdown do mesmo catálogo, com estado de saída independente dos alertas", () => {
  const help = run("--help");
  assert.equal(help.status, 0);
  assert.match(help.stdout, /--format/);
  const first = run("--format", "json");
  const report = JSON.parse(first.stdout);
  const expectedStatus = report.errors.length ? 1 : 0;
  assert.equal(first.status, expectedStatus, first.stderr);
  const second = run("--format=json");
  assert.equal(second.status, expectedStatus, second.stderr);
  assert.equal(second.stdout, first.stdout);
  const readable = run();
  assert.equal(readable.status, expectedStatus, readable.stderr);
  assert.equal(readable.stdout, markdown(report));
  assert.match(readable.stdout, /Revisão humana/);
  assert.ok(readable.stdout.includes(`Erros estruturais (${report.errors.length})`));
  const bad = run("--format", "xml");
  assert.equal(bad.status, 2);
  assert.match(bad.stderr, /--format/);
});
