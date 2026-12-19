import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { createPracticeCatalog, defaultPracticeExamId, practiceCertifications, practiceContentCount,
  practiceDomains, practiceExams, practiceExamsFor, practiceLevels } from "../frontend/practice-content.js";
import { practiceExamPath, practiceHref, practiceModePath, practicePath, resolvePracticeRoute } from "../frontend/practice-navigation.js";
import { completedBankResults, pendingMistakes, pickTrainingBank, pickTrainingQuestions,
  practiceAttemptKind, trainingBanks } from "../frontend/practice-shortcuts.js";
import { isOfficialReference, q } from "../frontend/practice-exams/question.js";
import { questionContent, withQuestionLocales } from "../frontend/practice-exams/localization.js";
import { checkPracticeAnswer, expirePractice, finishPractice, freshPractice, practiceKey, practiceOptions, practiceResult,
  questionById, remainingSeconds, restorePractice, sameAnswers, selectPracticeAnswer, startPractice } from "../frontend/practice.js";

import { createLearningIndex } from "../frontend/aws-learning.js";
import { buildStudyJourney } from "../frontend/study-journey.js";
import { attemptFromRecord, buildSyncedPractice, compatiblePracticePatch, createPracticeData, diffPractice,
  importablePracticeAttempts, importPracticeData } from "../frontend/practice-sync.js";

const now = Date.parse("2026-11-06T12:00:00Z");
const practiceQuestions = practiceExams[0].questions;
const thirdIntermediateExamId = "clf-c02-03-v1";
const fourthIntermediateExamId = "clf-c02-04-v1";
const fifthIntermediateExamId = "clf-c02-05-v1";
const sixthIntermediateExamId = "clf-c02-06-v1";
const legacyIds = ["clf-c02-65-v1", "clf-c02-02-v1"];
const legacyExams = legacyIds.map((examId) => practiceExams.find(({ id }) => id === examId));
const easyExamId = "clf-c02-easy-01-v1";
const secondEasyExamId = "clf-c02-easy-02-v1";
const thirdEasyExamId = "clf-c02-easy-03-v1";
const fourthEasyExamId = "clf-c02-easy-04-v1";
const fifthEasyExamId = "clf-c02-easy-05-v1";
const sixthEasyExamId = "clf-c02-easy-06-v1";
const veryHardExamId = "clf-c02-very-hard-01-v1";
const secondVeryHardExamId = "clf-c02-very-hard-02-v1";
const thirdVeryHardExamId = "clf-c02-very-hard-03-v1";
const fourthVeryHardExamId = "clf-c02-very-hard-04-v1";
const fifthVeryHardExamId = "clf-c02-very-hard-05-v1";
const sixthVeryHardExamId = "clf-c02-very-hard-06-v1";
const hardExamId = "clf-c02-hard-01-v1";
const secondHardExamId = "clf-c02-hard-02-v1";
const thirdHardExamId = "clf-c02-hard-03-v1";
const fourthHardExamId = "clf-c02-hard-04-v1";
const fifthHardExamId = "clf-c02-hard-05-v1";
const sixthHardExamId = "clf-c02-hard-06-v1";
const start = (options = {}) => { const model = freshPractice(); startPractice(model, { shuffle: false, ...options }, now, () => .25); return model; };

const terminal = (exam, ids, answers, completedAt, options = {}) => {
  const model = freshPractice(exam.id);
  const startedAt = options.startedAt ?? completedAt - 1000;
  assert.ok(startPractice(model, { questionIds: ids, shuffle: false, timeLimitMinutes: options.time ?? null, mode: options.mode }, startedAt));
  Object.assign(model.current, { id: options.id ?? model.current.id, bankVersion: options.version ?? exam.bankId, answers });
  if (completedAt !== null) assert.ok(finishPractice(model, completedAt, options.expired));
  if (options.status) model.current.status = options.status;
  return model.current;
};
const wrong = ({ options, correct }) => [options.find(({ id }) => !correct.includes(id)).id, ...correct.slice(1)];

test("U1–U4: banco automático desempata pela quantidade elegível e pela ordem do catálogo", () => {
  const exams = practiceExamsFor("clf-c02");
  for (const [difficulty, domain, limit, bank, count] of [
    ["hard", "4", 20, fourthHardExamId, 17],
    ["hard", "1", 20, hardExamId, 13],
    ["intermediate", "4", 10, sixthIntermediateExamId, 10],
    ["very-hard", "1", 20, thirdVeryHardExamId, 11],
  ]) {
    const selection = pickTrainingBank(trainingBanks(exams, { difficulty, domain }, [], new Set()));
    assert.equal(selection.exam.id, bank, difficulty + "/" + domain);
    const ids = pickTrainingQuestions(selection, limit, () => .5);
    assert.equal(ids.length, count);
    assert.equal(new Set(ids).size, count);
    assert.ok(ids.every((id) => questionById(id, bank).domain === domain));
  }
  for (const screen of ["quick", "review"])
    assert.equal(resolvePracticeRoute(practiceModePath("clf-c02", screen)).screen, screen);
  assert.match(resolvePracticeRoute("clf-c02/treino").message, /Dificuldade não encontrada/);
});

test("U5–U7: prioriza inéditas, completa pelas respostas mais antigas e exclui bancos ocupados", () => {
  const easy = practiceExamsFor("clf-c02", "easy");
  const handles = (exam, questions, at) => terminal(exam, questions.map(({ id }) => id),
    Object.fromEntries(questions.map(({ id, correct }) => [id, correct])), at);
  const settings = { difficulty: "easy", domain: "all" };
  const done = handles(easy[0], easy[0].questions, now);
  assert.equal(pickTrainingBank(trainingBanks(easy, settings, [done], new Set())).exam.id, easy[1].id);
  const history = easy.flatMap((exam) => [
    handles(exam, exam.questions.slice(0, 30), now),
    handles(exam, exam.questions.slice(30, 60), now - 10_000),
  ]);
  const candidates = trainingBanks(easy, settings, history, new Set());
  const choice = pickTrainingBank(candidates);
  assert.equal(choice.exam.id, easy[0].id);
  assert.equal(pickTrainingBank(candidates, easy[2].id).exam.id, easy[2].id);
  const ids = pickTrainingQuestions(choice, 20, () => .25);
  assert.deepEqual(new Set(ids.slice(0, 5)), new Set(easy[0].questions.slice(60).map(({ id }) => id)));
  assert.deepEqual(ids.slice(5), easy[0].questions.slice(30, 45).map(({ id }) => id));
  const occupied = new Set(easy.map(({ id }) => id));
  assert.equal(pickTrainingBank(trainingBanks(easy, settings, history, occupied)), null);
  assert.equal(pickTrainingBank(trainingBanks(easy, settings, history, occupied), easy[0].id), null);
  assert.equal(pickTrainingBank(trainingBanks(easy, { ...settings, domain: "desconhecido" }, [], new Set())), null);
  const otherVersion = { ...done, bankVersion: "versao-anterior" };
  assert.equal(pickTrainingBank(trainingBanks(easy, settings, [otherVersion], new Set())).exam.id, easy[0].id);
});

test("U8–U11: a classificação exige os IDs da versão e distingue prazo, modo e subconjunto", () => {
  const exam = practiceExamsFor("clf-c02", "hard")[3];
  const all = exam.questions.map(({ id }) => id);
  const current = { examId: exam.id, bankVersion: exam.bankId, questionIds: all, mode: "exam", timeLimitMinutes: 90 };
  assert.equal(practiceAttemptKind(current, exam).complete, true);
  assert.equal(practiceAttemptKind(current, exam).examConditions, true);
  const fullStudy = practiceAttemptKind({ ...current, mode: "study", timeLimitMinutes: null }, exam);
  assert.equal(fullStudy.complete, true);
  assert.equal(fullStudy.examConditions, false);
  const billing = exam.questions.filter(({ domain }) => domain === "4").slice(0, 10).map(({ id }) => id);
  const training = practiceAttemptKind({ ...current, mode: "study", questionIds: billing, timeLimitMinutes: null }, exam);
  assert.equal(training.type, "training");
  assert.equal(training.domainId, "4");
  assert.match(training.label, /Treino · Cobrança, preços e suporte · 10 de 65 questões/);
  const legacy = practiceAttemptKind({ examId: exam.id, questionIds: all.slice(0, 20), mode: "exam", deadline: now + 5_400_000 }, exam);
  assert.equal(legacy.type, "training");
  assert.equal(legacy.domainId, null);
  assert.match(legacy.label, /90 min/);
  for (const change of [{ bankVersion: "outra-versao" }, { questionIds: [...all.slice(1), 999] },
    { questionIds: [...all.slice(1), all[1]] }, { examId: defaultPracticeExamId }]) {
    const info = practiceAttemptKind({ ...current, ...change }, exam);
    assert.equal(info.type, "unknown");
    assert.equal(info.complete, false);
  }
});

test("U12–U14 e U17: revisa a última conclusão, seleciona erros recentes e isola bancos e versões", () => {
  const [exam, other] = practiceExamsFor("clf-c02", "easy");
  const [first, ...rest] = exam.questions;
  const ids = [first.id];
  const a = terminal(exam, ids, { [first.id]: wrong(first) }, now - 4000);
  const b = terminal(exam, ids, {}, now - 3000, { startedAt: now - 10_000 });
  const c = terminal(exam, ids, { [first.id]: first.correct }, now - 1000);
  const otherQuestion = other.questions.find(({ id }) => id === first.id);
  const otherWrong = terminal(other, ids, { [first.id]: wrong(otherQuestion) }, now - 2000);
  const oldVersion = terminal(other, ids, { [first.id]: otherQuestion.correct }, now, { version: "antiga" });
  const active = terminal(exam, ids, { [first.id]: first.correct }, null, { startedAt: now, status: "active" });
  const discarded = terminal(exam, ids, {}, now + 1000, { status: "discarded" });
  assert.equal(pendingMistakes([exam], [a]).groups[0].incorrect, 1);
  const missing = pendingMistakes([exam], [a, b, active]);
  assert.equal(missing.groups[0].incorrect, 0);
  assert.equal(missing.groups[0].incomplete, 1);
  const resolved = pendingMistakes([exam, other], [c, active, b, otherWrong, discarded, oldVersion, a]);
  assert.deepEqual(resolved.groups.map(({ exam }) => exam.id), [other.id]);
  assert.equal(resolved.resolved, 1);
  assert.equal(pendingMistakes([exam], [{ ...a, completedAt: now }, c]).groups[0].incorrect, 1);
  const recent = rest.slice(0, 11).map(({ id }) => id);
  const older = rest.slice(11, 23).map(({ id }) => id);
  const earlier = terminal(exam, older, {}, now - 100_000);
  const later = terminal(exam, recent, {}, now + 6_000_000, { startedAt: now - 5_400_000, time: 90, expired: true, status: "expired" });
  const group = pendingMistakes([exam], [earlier, { ...later, questionIds: [...recent, 999] }]).groups[0];
  assert.equal(later.completedAt, now);
  assert.equal(group.incomplete, 23);
  assert.deepEqual(group.questionIds.slice(0, 10), recent.slice(0, 10));
  assert.ok(!group.questionIds.includes(999));
  assert.equal(pendingMistakes([exam], [{ ...later, questionIds: [999] }]).groups.length, 0);
});

test("U15: o melhor resultado do cartão separa treino perfeito e simulado completo", () => {
  const exam = practiceExams[0], all = exam.questions.map(({ id }) => id);
  const answered = (count) => Object.fromEntries(exam.questions.slice(0, count).map(({ id, correct }) => [id, correct]));
  const full = terminal(exam, all, answered(44), now - 1000, { mode: "exam" });
  const short = terminal(exam, all.slice(0, 10), answered(10), now);
  const summary = completedBankResults(exam, [short, full]);
  assert.equal(practiceResult(short).percent, 100);
  assert.equal(summary.trainings, 1);
  assert.equal(summary.latest.result.percent, 68);
  assert.equal(summary.best.attempt, full);
});

test("os dois bancos originais preservam o conteúdo e agregam 130 traduções e dicas com 542 alternativas comentadas", () => {
  const banks = new Map([
    ["clf-c02-65-v1", "646ecf80dc328c49c3d545fcc3969393787af300d37f9bf69e93c6968221aa02"],
    ["clf-c02-02-v1", "0b630e3c106fe54352e055dec800e73edc092e4b98d0fa5cf809cde559380ed7"],
  ]);
  let translated = 0, explained = 0, hints = 0, notes = 0;
  const referenceTitles = new Set();
  for (const [id, digest] of banks) {
    const { questions } = practiceExams.find((exam) => exam.id === id);
    const published = JSON.stringify(questions, (key, value) => ["locales", "titleEn"].includes(key) ? undefined : value);
    assert.equal(createHash("sha256").update(published).digest("hex"), digest, id);
    for (const question of questions) {
      const en = questionContent(question, "en"), pt = questionContent(question, "pt-BR");
      assert.equal(en.lang, "en", `${id}/${question.id}`);
      assert.equal(pt.prompt, question.prompt);
      assert.notEqual(en.prompt, pt.prompt);
      assert.deepEqual(Object.keys(en.options).sort(), question.options.map(({ id }) => id).sort());
      for (const option of question.options) {
        assert.ok(en.options[option.id][0].trim());
        translated++;
        assert.ok(en.options[option.id][1].trim());
        explained++;
        for (const ref of option.references) {
          assert.ok(ref.titleEn.trim());
          assert.ok(isOfficialReference(ref));
          referenceTitles.add(ref.url);
        }
      }
      assert.ok(en.highlights.length && en.highlights.length === pt.highlights.length);
      hints++;
      if (question.note) { assert.ok(en.note && en.note !== question.note); notes++; }
    }
  }
  assert.deepEqual({ translated, explained, hints, notes, references: referenceTitles.size }, {
    translated: 542, explained: 542, hints: 130, notes: 13, references: 179,
  });
  const negative = practiceExams[1].questions.find(({ id }) => id === 42);
  for (const [lang, expected] of [
    ["pt-BR", "sem abrir portas SSH de entrada nem administrar chaves SSH"],
    ["en", "without opening inbound SSH ports or managing SSH keys"],
  ]) {
    const { prompt, highlights } = questionContent(negative, lang);
    assert.ok(highlights.some(({ start, end }) => prompt.slice(start, end) === expected));
  }
});

test("individualiza alternativas por ID e rejeita traduções incompletas e destaques ausentes, ambíguos ou sobrepostos", () => {
  const { locales, ...question } = practiceQuestions[1];
  const english = { prompt: "A company needs physical isolation.", options: structuredClone(locales.en.options) };
  const highlights = { "pt-BR": ["isolamento físico"], en: ["physical isolation"] };
  const fixture = () => ({ [question.id]: { en: structuredClone(english), highlights: structuredClone(highlights) } });
  const [item] = withQuestionLocales([question], fixture(), "fixture");
  assert.equal(item.correct, question.correct);
  assert.equal(item.options, question.options);
  const original = questionContent(question, "en");
  assert.equal(original.lang, "pt-BR");
  assert.deepEqual(original.highlights, []);
  for (const [alter, error] of [
    [(data) => { data.en.options.Z = data.en.options.A; delete data.en.options.A; }, /IDs de alternativas/],
    [(data) => { data.en.options.A[0] = " "; }, /Texto ou explicação/],
    [(data) => { data.en.options.C[1] = ""; }, /Texto ou explicação/],
    [(data) => { data.en.correct = ["A"]; }, /Campos em inglês inválidos/],
    [(data) => { data.en.prompt = ""; }, /Enunciado ou nota/],
    [(data) => { data.highlights.en = ["data residency"]; }, /Destaque ausente/],
    [(data) => { data.en.prompt += " Another company needs physical isolation."; }, /Destaque ambíguo/],
    [(data) => { data.highlights.en.push("isolation"); data.highlights["pt-BR"].push("instâncias do Amazon EC2"); }, /Destaques sobrepostos/],
    [(data) => { delete data.highlights.en; }, /Quantidade de destaques divergente/],
  ]) {
    const entries = fixture();
    alter(entries[question.id]);
    assert.throws(() => withQuestionLocales([question], entries, "fixture"), error);
  }
  assert.throws(() => withQuestionLocales([question], { 99: fixture()[question.id] }, "fixture"), /Questão desconhecida/);
});

test("normaliza idioma ausente ou inválido em tentativas legadas e mantém o mesmo resultado e prazo", () => {
  const model = start({ count: 10 }), attempt = model.current;
  for (const id of ["A", "B"]) selectPracticeAnswer(attempt, id, now);
  attempt.flagged.push(1);
  const original = structuredClone(attempt), score = practiceResult(attempt);
  for (const language of [undefined, "fr", false, "pt-BR", "en"]) {
    attempt.contentLanguage = language;
    const restored = restorePractice(JSON.stringify(model)).current;
    assert.deepEqual(restored, { ...original, contentLanguage: language === "en" ? "en" : "pt-BR" });
    assert.deepEqual(practiceResult(restored), score);
  }
  finishPractice(model, now + 1000);
  assert.equal(restorePractice(JSON.stringify(model)).history[0].contentLanguage, "en");
  startPractice(model, {}, now + 2000);
  assert.equal(model.current.contentLanguage, "pt-BR");
});

test("Cloud Practitioner oferece simulados nas quatro dificuldades", () => {
  assert.deepEqual(practiceCertifications.map(({ code, categoryId, available }) => [code, categoryId, available]), [
    ["CLF-C02", "foundational", true], ["AIF-C01", "foundational", false],
    ["SAA-C03", "associate", false], ["DVA-C03", "associate", false],
  ]);
  assert.deepEqual(practiceLevels.map(({ id, order }) => [id, order]), [
    ["easy", 1], ["intermediate", 2], ["hard", 3], ["very-hard", 4],
  ]);
  const intermediateExams = practiceExamsFor("clf-c02", "intermediate");
  const intermediateIds = [...legacyIds, thirdIntermediateExamId, fourthIntermediateExamId, fifthIntermediateExamId, sixthIntermediateExamId];
  assert.deepEqual(intermediateExams.map(({ bankId }) => bankId), intermediateIds);
  assert.ok(intermediateExams.every(({ alignedWithExam }) => !alignedWithExam));
  assert.deepEqual(practiceContentCount(intermediateExams), { exams: 6, questions: 390 });
  assert.deepEqual(practiceContentCount(practiceExamsFor("clf-c02")), { exams: 24, questions: 1560 });
  assert.deepEqual(practiceExamsFor("clf-c02", "unclassified"), []);
  const idsByLevel = {
    easy: [easyExamId, secondEasyExamId, thirdEasyExamId, fourthEasyExamId, fifthEasyExamId, sixthEasyExamId],
    intermediate: intermediateIds,
    hard: [hardExamId, secondHardExamId, thirdHardExamId, fourthHardExamId, fifthHardExamId, sixthHardExamId],
    "very-hard": [veryHardExamId, secondVeryHardExamId, thirdVeryHardExamId, fourthVeryHardExamId, fifthVeryHardExamId, sixthVeryHardExamId],
  };
  for (const level of practiceLevels) {
    assert.deepEqual(practiceExamsFor("clf-c02", level.id).map(({ id }) => id), idsByLevel[level.id] || []);
  }
  for (const cert of practiceCertifications.filter(({ available }) => !available))
    assert.deepEqual(practiceExamsFor(cert.id), []);
});

for (const bank of [
  {
    id: thirdIntermediateExamId, difficultyId: "intermediate", title: "Simulado 3", optionCount: 271, domainCounts: [10, 20, 21, 14],
    keys: [
      "C", "B", "B", "C", "C", "C", "C", "C", "AE", "CD", "A", "B", "C", "AD", "B", "D",
      "B", "B", "D", "B", "A", "B", "B", "B", "D", "C", "BD", "D", "AB", "BE", "A", "B",
      "B", "AC", "A", "C", "B", "A", "C", "BE", "A", "A", "B", "C", "C", "CD", "C", "B",
      "A", "C", "C", "C", "A", "B", "C", "C", "C", "A", "AC", "B", "D", "C", "C", "BC", "A",
    ],
  },
  {
    id: fourthIntermediateExamId, difficultyId: "intermediate", title: "Simulado 4", optionCount: 269, domainCounts: [11, 20, 23, 11],
    keys: [
      "C", "C", "A", "A", "CD", "B", "B", "B", "B", "B", "AB", "B", "A", "D", "B", "B",
      "A", "AB", "D", "A", "B", "C", "B", "C", "A", "C", "BD", "B", "D", "B", "A", "D",
      "B", "AD", "AD", "C", "B", "D", "A", "A", "B", "C", "A", "D", "A", "C", "D", "A",
      "B", "C", "B", "A", "D", "A", "B", "CE", "B", "BD", "B", "B", "A", "D", "DE", "C", "B",
    ],
  },
  {
    id: fifthIntermediateExamId, difficultyId: "intermediate", title: "Simulado 5", optionCount: 266, domainCounts: [12, 19, 27, 7],
    keys: [
      "AC", "B", "A", "B", "B", "C", "D", "D", "C", "A", "D", "B", "D", "D", "D", "B",
      "C", "C", "DE", "C", "D", "D", "B", "D", "C", "A", "B", "D", "D", "C", "A", "C",
      "D", "D", "B", "D", "D", "AD", "A", "B", "A", "A", "A", "BE", "A", "D", "C", "C",
      "A", "C", "D", "C", "A", "A", "A", "C", "C", "A", "AD", "D", "A", "C", "A", "C",
      "CE",
    ],
  },
  {
    id: sixthIntermediateExamId, difficultyId: "intermediate", title: "Simulado 6", optionCount: 268, domainCounts: [12, 19, 16, 18],
    keys: [
      "C", "C", "C", "DE", "B", "D", "C", "A", "B", "B", "C", "B", "D", "B", "C", "D",
      "C", "B", "AD", "C", "B", "C", "A", "B", "B", "A", "B", "B", "C", "A", "C", "C",
      "D", "B", "C", "B", "A", "B", "C", "BD", "A", "D", "DE", "D", "A", "A", "C", "D",
      "C", "C", "D", "AD", "B", "B", "C", "A", "B", "C", "B", "B", "AC", "CE", "B", "D",
      "BD",
    ],
  },
  {
    id: secondHardExamId, title: "Simulado 2", optionCount: 275, domainCounts: [9, 13, 31, 12],
    keys: [
      "A", "B", "C", "B", "A", "A", "D", "BD", "A", "AE", "B", "A", "C", "BE", "D", "DE", "AB",
      "C", "C", "B", "BE", "CD", "ABC", "A", "A", "C", "ABD", "D", "CE", "D", "C", "C", "A", "A",
      "C", "A", "C", "A", "D", "C", "C", "B", "C", "C", "A", "A", "A", "AC", "A", "BC", "B",
      "B", "C", "A", "A", "CE", "B", "B", "B", "C", "D", "A", "B", "D", "D",
    ],
  },
  {
    id: thirdHardExamId, title: "Simulado 3", optionCount: 278, domainCounts: [5, 12, 34, 14],
    keys: [
      "C", "AD", "BE", "AB", "B", "C", "D", "B", "C", "C", "A", "A", "C", "C", "C", "C", "A",
      "D", "B", "C", "A", "B", "A", "A", "D", "B", "D", "D", "CDF", "D", "B", "BE", "C", "AB",
      "BE", "C", "B", "DE", "D", "D", "CD", "B", "D", "BE", "C", "A", "B", "CE", "D", "A", "D",
      "BE", "CD", "C", "D", "D", "A", "D", "A", "A", "CE", "BC", "AE", "B", "BC",
    ],
  },
  {
    id: fourthHardExamId, title: "Simulado 4", optionCount: 281, domainCounts: [6, 12, 30, 17],
    keys: [
      "D", "BE", "C", "D", "BD", "D", "C", "D", "AB", "BD", "C", "CD", "DE", "BC", "BC", "AC", "B",
      "A", "BD", "AE", "AE", "BD", "AB", "C", "BC", "B", "B", "B", "CE", "D", "C", "A", "B", "A",
      "BD", "C", "B", "D", "B", "CD", "B", "D", "C", "C", "D", "A", "C", "B", "BC", "D", "A",
      "C", "A", "C", "DE", "C", "D", "C", "C", "A", "B", "C", "A", "CE", "B",
    ],
  },
  {
    id: fifthHardExamId, title: "Simulado 5", optionCount: 272, domainCounts: [9, 17, 28, 11],
    keys: [
      "A", "A", "AC", "C", "BC", "C", "C", "B", "A", "D", "A", "DE", "D", "B", "A", "AD", "D",
      "B", "D", "B", "D", "A", "C", "B", "B", "A", "A", "AB", "AE", "BD", "A", "B", "D", "B",
      "B", "A", "A", "C", "BD", "C", "D", "C", "C", "D", "D", "A", "BC", "A", "AE", "D", "C",
      "B", "B", "B", "D", "C", "A", "D", "AD", "D", "D", "D", "D", "AB", "C",
    ],
  },
  {
    id: sixthHardExamId, title: "Simulado 6", optionCount: 275, domainCounts: [6, 17, 34, 8],
    keys: [
      "CE", "A", "B", "A", "AE", "C", "A", "A", "B", "A", "CE", "D", "B", "DE", "B", "C", "C",
      "B", "C", "A", "A", "AB", "C", "D", "BD", "B", "D", "A", "C", "BD", "BD", "A", "C", "D",
      "C", "B", "A", "C", "BE", "D", "AC", "AE", "D", "C", "B", "A", "AD", "D", "B", "B", "C",
      "A", "BD", "B", "BC", "D", "C", "C", "C", "B", "B", "D", "CD", "C", "B",
    ],
  },
  {
    id: easyExamId, difficultyId: "easy", title: "Simulado 1", optionCount: 275, domainCounts: [11, 17, 26, 11],
    keys: [
      "C", "D", "C", "D", "BC", "C", "CE", "C", "B", "C", "B", "B", "C", "B", "B", "A", "BE",
      "A", "C", "D", "CE", "A", "D", "B", "A", "B", "B", "C", "A", "B", "B", "AD", "B", "DE",
      "B", "A", "AC", "C", "AD", "AE", "D", "A", "A", "C", "B", "B", "CD", "B", "C", "A", "B",
      "A", "CD", "B", "D", "B", "D", "CD", "AE", "B", "C", "A", "AE", "AD", "A",
    ],
  },
  {
    id: secondEasyExamId, difficultyId: "easy", title: "Simulado 2", optionCount: 276, domainCounts: [13, 17, 22, 13],
    keys: [
      "C", "A", "A", "D", "AE", "BD", "C", "DE", "CD", "B", "BC", "D", "D", "D", "CD", "BD", "A",
      "A", "D", "B", "C", "D", "D", "B", "CE", "D", "BD", "B", "C", "AD", "B", "A", "BC", "CE",
      "CE", "D", "C", "AE", "C", "A", "D", "A", "C", "A", "C", "A", "AD", "B", "C", "A", "C",
      "B", "D", "B", "B", "C", "A", "D", "C", "A", "C", "D", "C", "CD", "B",
    ],
  },
  {
    id: thirdEasyExamId, difficultyId: "easy", title: "Simulado 3", optionCount: 268, domainCounts: [10, 20, 24, 11],
    keys: [
      "D", "D", "DE", "A", "AE", "B", "D", "AE", "B", "B", "A", "A", "B", "A", "A", "B", "D",
      "A", "B", "A", "A", "DE", "D", "C", "D", "B", "A", "A", "C", "D", "D", "CE", "D", "A",
      "A", "D", "D", "C", "C", "B", "B", "D", "B", "C", "A", "B", "D", "CE", "C", "A", "D",
      "D", "C", "A", "A", "D", "C", "C", "AE", "A", "D", "D", "A", "AE", "A",
    ],
  },
  {
    id: fourthEasyExamId, difficultyId: "easy", title: "Simulado 4", optionCount: 275, domainCounts: [11, 21, 19, 14],
    keys: [
      "D", "BD", "AB", "AB", "B", "C", "A", "DE", "D", "C", "B", "C", "A", "B", "AD", "B", "D",
      "A", "B", "B", "A", "C", "A", "A", "A", "B", "D", "AD", "D", "B", "A", "D", "A", "A",
      "C", "B", "D", "DE", "C", "A", "B", "CD", "B", "D", "AE", "A", "D", "DE", "A", "C", "D",
      "CD", "AE", "B", "C", "A", "D", "AB", "B", "CD", "A", "D", "CD", "B", "B",
    ],
  },
  {
    id: fifthEasyExamId, difficultyId: "easy", title: "Simulado 5", optionCount: 276, domainCounts: [8, 10, 36, 11],
    keys: [
      "BD", "CD", "B", "B", "A", "BE", "C", "B", "DE", "BC", "C", "B", "A", "C", "BC", "D", "BE",
      "A", "D", "CD", "B", "D", "D", "C", "C", "B", "C", "B", "B", "A", "C", "B", "A", "B",
      "A", "AC", "C", "AD", "C", "A", "A", "AC", "D", "C", "AB", "C", "B", "C", "A", "C", "CE",
      "AC", "B", "A", "A", "D", "A", "B", "CE", "D", "B", "B", "AE", "B", "D",
    ],
  },
  {
    id: sixthEasyExamId, difficultyId: "easy", title: "Simulado 6", optionCount: 275, domainCounts: [9, 21, 30, 5],
    keys: [
      "A", "C", "BD", "DE", "B", "AB", "AB", "C", "B", "D", "C", "A", "B", "C", "B", "A", "B",
      "A", "A", "B", "C", "AE", "DE", "BD", "A", "B", "D", "D", "BD", "D", "D", "B", "C", "D",
      "CD", "A", "B", "C", "C", "C", "A", "A", "C", "C", "BC", "CD", "C", "B", "D", "A", "AE",
      "C", "AB", "C", "BD", "A", "D", "B", "B", "A", "D", "CD", "C", "D", "C",
    ],
  },
  {
    id: veryHardExamId, difficultyId: "very-hard", title: "Simulado 1", optionCount: 271, domainCounts: [9, 16, 28, 12],
    keys: [
      "C", "A", "D", "B", "C", "C", "A", "A", "A", "D", "A", "A", "B", "B", "D", "C",
      "C", "C", "BE", "CE", "C", "BE", "B", "D", "A", "B", "B", "C", "A", "C", "B", "A",
      "CD", "B", "AE", "AE", "A", "D", "A", "B", "C", "A", "A", "B", "B", "B", "A", "B",
      "A", "C", "C", "D", "BE", "AB", "C", "B", "C", "BD", "BD", "D", "A", "B", "B", "C", "CE",
    ],
  },
  {
    id: secondVeryHardExamId, difficultyId: "very-hard", title: "Simulado 2", optionCount: 279, domainCounts: [9, 12, 31, 13],
    keys: [
      "C", "AE", "AC", "CD", "B", "C", "A", "D", "C", "AC", "D", "AE", "C", "C", "B", "D",
      "D", "DE", "CD", "B", "A", "AD", "B", "B", "A", "C", "C", "DE", "A", "A", "D", "AD",
      "A", "D", "A", "C", "A", "C", "B", "AB", "A", "BE", "B", "CE", "B", "AEF", "D", "A",
      "D", "B", "A", "C", "A", "B", "CD", "A", "AC", "D", "A", "B", "CD", "A", "B", "CD", "D",
    ],
  },
  {
    id: thirdVeryHardExamId, difficultyId: "very-hard", title: "Simulado 3", optionCount: 269, domainCounts: [11, 13, 30, 11],
    keys: [
      "BC", "B", "A", "A", "C", "C", "D", "C", "B", "A", "B", "D", "B", "B", "D", "BC",
      "A", "A", "A", "C", "C", "B", "BC", "A", "A", "C", "C", "D", "D", "B", "D", "A",
      "CD", "D", "B", "B", "D", "A", "A", "C", "AC", "C", "B", "B", "D", "B", "BE", "D",
      "D", "AB", "B", "AE", "D", "C", "BE", "C", "C", "D", "A", "C", "B", "D", "B", "A", "D",
    ],
  },
  {
    id: fourthVeryHardExamId, difficultyId: "very-hard", title: "Simulado 4", optionCount: 271, domainCounts: [6, 20, 27, 12],
    keys: [
      "B", "B", "B", "A", "C", "C", "D", "A", "A", "BC", "D", "BD", "D", "BE", "A", "A",
      "B", "A", "BE", "B", "B", "D", "C", "BC", "AC", "C", "A", "AC", "C", "C", "B", "C",
      "A", "C", "D", "DE", "C", "BC", "A", "CD", "D", "A", "A", "B", "A", "B", "B", "BD",
      "C", "A", "B", "A", "C", "D", "D", "D", "C", "B", "C", "D", "C", "C", "B", "C", "A",
    ],
  },
  {
    id: fifthVeryHardExamId, difficultyId: "very-hard", title: "Simulado 5", optionCount: 270, domainCounts: [11, 10, 35, 9],
    keys: [
      "C", "A", "D", "B", "A", "B", "AB", "A", "C", "D", "C", "B", "D", "C", "CD", "C",
      "B", "B", "C", "C", "D", "C", "D", "A", "D", "A", "CE", "D", "B", "A", "BE", "B",
      "D", "C", "B", "AD", "B", "B", "B", "B", "C", "D", "A", "D", "B", "D", "CE", "D",
      "C", "C", "D", "BE", "A", "A", "B", "B", "D", "B", "CD", "DE", "D", "A", "D", "DE", "C",
    ],
  },
  {
    id: sixthVeryHardExamId, difficultyId: "very-hard", title: "Simulado 6", optionCount: 277, domainCounts: [6, 15, 26, 18],
    keys: [
      "A", "C", "D", "D", "C", "C", "A", "D", "AB", "C", "D", "B", "C", "B", "D", "A",
      "D", "A", "CD", "AD", "AD", "A", "C", "DE", "BC", "C", "AB", "BE", "B", "B", "A", "A",
      "C", "AB", "D", "A", "C", "D", "BE", "AE", "D", "A", "CE", "CE", "D", "DE", "C", "C",
      "D", "C", "B", "B", "B", "BD", "C", "BE", "D", "B", "AD", "C", "B", "A", "D", "B", "B",
    ],
  },
]) test(`o ${bank.title} (${bank.id}) mantém as questões em ordem com gabarito e cobertura bilíngue`, () => {
  const path = `clf-c02/${bank.difficultyId ?? "hard"}/${bank.id}`;
  const { exam } = resolvePracticeRoute(path);
  assert.ok(exam);
  assert.equal(practiceExamPath(exam), path);
  assert.equal(exam.bankId, bank.id);
  assert.equal(exam.minutes, 90);
  assert.equal(exam.title, bank.title);
  const otherLevel = exam.difficultyId === "intermediate" ? "easy" : "intermediate";
  assert.equal(resolvePracticeRoute(`clf-c02/${otherLevel}/${bank.id}`).exam, undefined);
  const { questions } = exam;
  assert.deepEqual(questions.map(({ id }) => id), Array.from({ length: bank.keys.length }, (_, index) => index + 1));
  assert.deepEqual(questions.map(({ correct }) => correct.join("")), bank.keys);
  assert.equal(questions.flatMap(({ options }) => options).length, bank.optionCount);
  assert.deepEqual(practiceDomains.map(({ id }) => questions.filter(({ domain }) => domain === id).length), bank.domainCounts);
  for (const question of questions) {
    const pt = questionContent(question, "pt-BR"), en = questionContent(question, "en");
    assert.equal(en.lang, "en", question.id);
    assert.notEqual(pt.prompt, en.prompt, question.id);
    assert.ok(pt.note.trim() && en.note.trim(), question.id);
    assert.ok(pt.highlights.length && pt.highlights.length === en.highlights.length, question.id);
    if (exam.difficultyId !== "intermediate") assert.ok(question.concepts.length >= 2, question.id);
    assert.deepEqual(Object.keys(en.options), question.options.map(({ id }) => id));
    assert.doesNotMatch([pt.prompt, en.prompt, ...question.options.map(({ text }) => text)].join(" "),
      /Sua (?:resposta|seleção) está (?:in)?correta|Seleção correta:|^Ignorado$/im);
    for (const { id, references } of question.options) {
      assert.ok(en.options[id].every((entry) => entry.trim()), `${question.id}/${id}`);
      assert.ok(references.every(({ titleEn }) => titleEn.trim()), `${question.id}/${id}`);
    }
  }
  const user = "aluno@example.test";
  for (const { id } of practiceExams.filter(({ id }) => id !== bank.id)) {
    assert.notEqual(practiceKey(user, bank.id), practiceKey(user, id));
  }
});

for (const [exam, tenPoints, twentyPoints] of [
  [thirdIntermediateExamId, [8, 11], [9, 10, 27, 34, 40, 59, 64]],
  [fourthIntermediateExamId, [4, 16, 28], [5, 18, 27, 34, 35, 56, 58, 63]],
  [fifthIntermediateExamId, [40], [1, 19, 38, 44, 59, 65]],
  [sixthIntermediateExamId, [6, 17, 20], [4, 19, 40, 43, 52, 61, 62, 65]],
]) test(`${exam} preserva a pontuação do material de origem`, () => {
  const { questions } = resolvePracticeRoute(`clf-c02/intermediate/${exam}`).exam;
  const pointsById = new Map([...tenPoints.map((id) => [id, 10]), ...twentyPoints.map((id) => [id, 20])]);
  for (const { id, sourcePoints } of questions) assert.equal(sourcePoints, pointsById.get(id) ?? 15, String(id));
  assert.equal(questions.reduce((sum, { sourcePoints }) => sum + sourcePoints, 0), 1000);
});

test("o banco difícil preserva a sequência e os 65 gabaritos, com tradução, dicas e explicações completas", () => {
  const exam = practiceExamsFor("clf-c02", "hard")[0];
  const { questions } = exam;
  assert.equal(exam.minutes, 90);
  assert.equal(exam.bankId, hardExamId);
  assert.equal(practiceExamPath(exam), `clf-c02/hard/${hardExamId}`);
  assert.equal(resolvePracticeRoute(practiceExamPath(exam)).exam, exam);
  assert.equal(resolvePracticeRoute(`clf-c02/unclassified/${hardExamId}`).exam, undefined);
  assert.deepEqual(questions.map(({ id }) => id), Array.from({ length: 65 }, (_, index) => index + 1));
  assert.deepEqual(questions.map(({ correct }) => correct.join("")), [
    "D", "CD", "D", "C", "D", "B", "CD", "AD", "C", "BDF", "B", "C", "AC", "C", "DE", "A",
    "D", "A", "A", "D", "D", "D", "A", "B", "A", "A", "AC", "D", "BDE", "C", "B", "AE",
    "D", "B", "B", "B", "BC", "AC", "C", "AC", "C", "B", "D", "C", "AD", "C", "C", "CD",
    "C", "B", "A", "B", "C", "C", "BD", "B", "BC", "C", "DE", "AD", "B", "C", "B", "B", "D",
  ]);
  assert.deepEqual(practiceDomains.map(({ id }) => questions.filter(({ domain }) => domain === id).length), [13, 16, 25, 11]);
  assert.equal(questions.flatMap(({ options }) => options).length, 280);
  for (const question of questions) {
    const pt = questionContent(question, "pt-BR"), en = questionContent(question, "en");
    assert.equal(en.lang, "en", question.id);
    assert.notEqual(pt.prompt, en.prompt, question.id);
    assert.ok(pt.note.trim() && en.note.trim(), question.id);
    assert.ok(pt.highlights.length && pt.highlights.length === en.highlights.length, question.id);
    assert.ok(question.concepts.length >= 2, question.id);
    assert.deepEqual(Object.keys(en.options), question.options.map(({ id }) => id));
    assert.doesNotMatch([pt.prompt, en.prompt, ...question.options.map(({ text }) => text)].join(" "),
      /Sua (?:resposta|seleção) está (?:in)?correta|Seleção correta:/i);
    for (const { id, text, references } of question.options) {
      assert.ok(text.trim() && en.options[id].every((entry) => entry.trim()), `${question.id}/${id}`);
      assert.ok(references.every(({ titleEn }) => titleEn.trim()), `${question.id}/${id}`);
    }
  }
});

test("a tentativa difícil registra três seleções, pontua por domínio e preserva o banco ao retomar", () => {
  for (const mode of ["study", "exam"]) {
    const model = freshPractice(hardExamId);
    assert.equal(startPractice(model, { mode, questionIds: [10, 29], shuffle: false }, now, () => .25), true);
    const { current } = model;
    assert.deepEqual(current.questionIds, mode === "exam" ? [29, 10] : [10, 29]);
    current.index = current.questionIds.indexOf(10);
    current.contentLanguage = "en";
    current.flagged.push(10);
    for (const id of ["F", "D", "B"]) assert.equal(selectPracticeAnswer(current, id, now), true);
    assert.equal(selectPracticeAnswer(current, "A", now), false);
    assert.equal(checkPracticeAnswer(current), mode === "study");
    const recovered = restorePractice(JSON.stringify(model), hardExamId);
    assert.deepEqual(recovered.current, current);
    assert.equal(recovered.current.deadline - now, 90 * 60000);
    assert.equal(finishPractice(recovered, now + 1200), true);
    const result = practiceResult(recovered.history[0]);
    assert.equal(result.correct, 1);
    assert.equal(result.domains.find(({ id }) => id === "4").correct, 1);
    assert.deepEqual(result.wrongIds, [29]);
  }
  assert.notEqual(practiceKey("aluno@example.test", hardExamId), practiceKey("outra@example.test", hardExamId));
  for (const { id } of legacyExams) assert.notEqual(practiceKey("aluno@example.test", hardExamId), practiceKey("aluno@example.test", id));
});

const fixtureCatalog = () => structuredClone({
  certifications: practiceCertifications.slice(0, 2),
  banks: [{ id: "shared-bank", certificationId: "clf-c02", questions: practiceQuestions.slice(0, 3) }],
  exams: [
    { id: "test-easy", certificationId: "clf-c02", bankId: "shared-bank", difficultyId: "easy", questionIds: [1, 2] },
    { id: "test-intermediate", certificationId: "clf-c02", bankId: "shared-bank", difficultyId: "intermediate", questionIds: [2, 3] },
  ],
});
test("o catálogo resolve subconjuntos de um mesmo banco e conta a questão repetida uma vez", () => {
  const config = fixtureCatalog(), { exams } = createPracticeCatalog(config);
  assert.deepEqual(exams.map(({ difficultyId, questions }) => [difficultyId, questions.map(({ id }) => id)]),
    [["easy", [1, 2]], ["intermediate", [2, 3]]]);
  assert.equal(exams[0].questions[1], exams[1].questions[0]);
  assert.deepEqual(practiceContentCount(exams), { exams: 2, questions: 3 });
});
test("validação recusa referências inválidas, conteúdo vazio e classificação inconsistente", () => {
  for (const [change, expected] of [
    [(data) => data.certifications.push(data.certifications[0]), /Certificação com identificador inválido ou repetido/],
    [(data) => data.banks.push(data.banks[0]), /Banco com identificador inválido ou repetido/],
    [(data) => data.exams.push(data.exams[0]), /Simulado com identificador inválido ou repetido/],
    [(data) => { data.banks[0].questions[1].id = 1; }, /Questão inválida ou repetida/],
    [(data) => { data.banks[0].questions[1].domain = "999"; }, /Questão inválida ou repetida/],
    [(data) => { data.banks[0].certificationId = "inexistente"; }, /Banco sem certificação válida/],
    [(data) => { data.exams[0].certificationId = "aif-c01"; }, /Banco de outra certificação/],
    [(data) => { data.exams[0].bankId = "inexistente"; }, /Banco de outra certificação ou inexistente/],
    [(data) => { data.exams[0].difficultyId = "inexistente"; }, /Dificuldade inválida/],
    [(data) => { data.exams[0].questionIds = [1, 1]; }, /Referências de questões inválidas ou repetidas/],
    [(data) => { data.exams[0].questionIds = [4]; }, /Referências de questões inválidas ou repetidas/],
    [(data) => { data.exams[0].questionIds = []; }, /Simulado disponível sem questões/],
    [(data) => { data.exams[0].alignedWithExam = true; }, /Recomendação incompatível/],
    [(data) => { data.certifications[1].available = true; }, /certificação disponível precisa ter um simulado/],
  ]) {
    const config = fixtureCatalog();
    change(config);
    assert.throws(() => createPracticeCatalog(config), expected);
  }
});
test("rota de simulado é independente de OAuth e recusa certificação, nível e associação inválidos", () => {
  const path = practiceExamPath(practiceExams[0]);
  assert.equal(practicePath("?code=cognito&state=pkce"), null);
  const href = practiceHref(path, "https://portal.test/release/?demo=1#main-content");
  assert.equal(practicePath(new URL(href, "https://portal.test").search), path);
  assert.equal(practiceHref(null, "https://portal.test" + href), "/release/?demo=1");
  assert.equal(resolvePracticeRoute(path).exam.id, defaultPracticeExamId);
  assert.equal(resolvePracticeRoute("clf-c02/easy").exams[0].id, easyExamId);
  assert.deepEqual(resolvePracticeRoute("clf-c02/very-hard").exams.map(({ id }) => id),
    [veryHardExamId, secondVeryHardExamId, thirdVeryHardExamId, fourthVeryHardExamId, fifthVeryHardExamId, sixthVeryHardExamId]);
  for (const [route, screen] of [["aif-c01/easy", "catalog"], ["desconhecida", "catalog"],
    ["clf-c02/desconhecida", "certification"], [`clf-c02/easy/${defaultPracticeExamId}`, "level"], [path + "/extra", "level"]]) {
    const resolved = resolvePracticeRoute(route);
    assert.equal(resolved.screen, screen);
    assert.ok(resolved.message && !resolved.exam);
  }
});

test("links da classificação anterior levam aos mesmos bancos no nível intermediário", () => {
  const fromOldList = resolvePracticeRoute("clf-c02/unclassified");
  assert.equal(fromOldList.screen, "level");
  assert.equal(fromOldList.path, "clf-c02/intermediate");
  assert.deepEqual(fromOldList.exams, practiceExamsFor("clf-c02", "intermediate"));
  for (const exam of legacyExams) {
    const canonical = `clf-c02/intermediate/${exam.id}`;
    const route = resolvePracticeRoute(`clf-c02/unclassified/${exam.id}`);
    assert.equal(practiceExamPath(exam), canonical);
    assert.equal(route.screen, "exam");
    assert.equal(route.path, canonical);
    assert.equal(route.exam, exam);
  }
});

test("1560 questões e 6559 alternativas têm chaves estáveis, explicações e referências oficiais específicas", () => {
  assert.equal(practiceExams.flatMap((exam) => exam.questions).length, 1560);
  const options = practiceExams.flatMap((exam) => exam.questions.flatMap((question) => question.options));
  assert.equal(options.length, 6559);
  for (const exam of practiceExams) for (const question of exam.questions) {
    assert.equal(new Set(question.options.map(({ key }) => key)).size, question.options.length);
    for (const option of question.options) {
      assert.match(option.key, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      assert.ok(option.explanation.trim());
      assert.ok(option.references.length > 0, `${exam.id}/${question.id}/${option.key}`);
      for (const reference of option.references) {
        assert.equal(isOfficialReference(reference), true, reference.url);
        assert.match(new URL(reference.url).pathname, /^\/(?:pt|pt_br)\//);
      }
    }
  }
  assert.match(practiceExams[1].questions[25].options[3].explanation, /camada 3/);
});

test("registro editorial dos bancos anteriores continua cobrindo todas as suas referências", () => {
  const audit = JSON.parse(readFileSync(new URL("../docs/simulados-referencias.json", import.meta.url), "utf8"));
  const used = new Set(legacyExams.flatMap((exam) => exam.questions.flatMap((question) => question.options.flatMap((option) => option.references.map(({ url }) => url)))));
  assert.equal(audit.questions, 130); assert.equal(audit.options, 542);
  assert.equal(audit.sources.length, 179); assert.equal(used.size, 179);
  assert.deepEqual(new Set(audit.sources.map(({ url }) => url)), used);
  for (const source of audit.sources) {
    assert.equal(isOfficialReference(source), true);
    assert.ok(source.section && source.pageTitle && source.excerpt && source.reviewedAt);
    assert.ok(source.excerpt.split(/\s+/).length <= 25);
  }
  assert.deepEqual(audit.sources.filter(({ language }) => language !== "pt-BR").map(({ key }) => key), ["app2container"]);
});

test("reordenar objetos preserva ID, chave, texto, explicação, referência e gabarito", () => {
  const question = structuredClone(practiceQuestions[0]), before = new Map(question.options.map((option) => [option.key, structuredClone(option)]));
  question.options.reverse();
  for (const option of question.options) assert.deepEqual(option, before.get(option.key));
  assert.equal(sameAnswers(question, ["B", "A"]), true);
  assert.notEqual(question.options[0].id, "A");
  const legacy = q(1, "1.1", "Questão legada", "A", ["Primeira", "Segunda"], ["Explicação A", "Explicação B"], "https://aws.amazon.com/pt/ec2/");
  assert.equal(legacy.options[0].references, undefined);
  assert.equal(legacy.options[0].explanation, "Explicação A");
});

test("cartões mantêm estados distintos e revisão legada honesta, escapando textos e recusando links inseguros", async () => {
  globalThis.location = { hostname: "portal.test", search: "" };
  const { alternativeCard } = await import("../frontend/pages/practice.js");
  const question = practiceQuestions[0], option = question.options[0];
  assert.doesNotMatch(alternativeCard(question, option, ["A"]), /<a\s|Sua escolha|Gabarito|practice-option-feedback/);
  assert.match(alternativeCard(question, option, ["A"], { graded: true }), /Sua escolha · Correta/);
  assert.match(alternativeCard(question, option, [], { graded: true }), /Resposta correta · Não selecionada/);
  assert.match(alternativeCard(question, question.options[2], ["C"], { graded: true }), /is-incorrect/);
  assert.doesNotMatch(alternativeCard(question, question.options[2], [], { graded: true }), /is-incorrect/);
  const legacy = { id: "A", text: '<img src=x onerror="alert(1)">', explanation: "<script>unsafe</script>" };
  const html = alternativeCard(question, legacy, ["A"], { graded: true });
  assert.match(html, /Referência específica indisponível/);
  assert.match(html, /&lt;img/); assert.doesNotMatch(html, /<img|<script|<a /);
  const unsafe = alternativeCard(question, { ...legacy, references: [{ title: "Bad", url: "javascript:alert(1)" }] }, [], { graded: true });
  assert.doesNotMatch(unsafe, /href=/);
  for (const url of ["http://aws.amazon.com/", "https://aws.amazon.com.evil.test/", "https://evil.test/aws.amazon.com", "https://user:pass@aws.amazon.com/", "javascript:alert(1)"]) assert.equal(isOfficialReference({ title: "Documento", url }), false);
});
test("banco contém as 65 questões e o gabarito completo, incluindo a correção da questão 7", () => {
  const expected = "AB C AB A B A C C BC A D A D C B A A BD B D A C A B D A A D D B C C C A AC B BD AD A BD B C D B D D C D BE BE D CD B A B B A B B D A A A DE D".split(" ");
  assert.deepEqual(practiceQuestions.map(({ id }) => id), Array.from({ length: 65 }, (_, i) => i + 1));
  assert.deepEqual(practiceQuestions.map(({ correct }) => correct.join("")), expected);
  assert.equal(practiceDomains.reduce((total, domain) => total + domain.weight, 0), 100);
  for (const question of practiceQuestions) {
    assert.ok(question.options.length >= 4);
    assert.equal(question.options.length === 5, question.correct.length === 2);
    assert.ok(question.options.every((option) => option.text && option.explanation && /^[A-E]$/.test(option.id)));
    assert.ok(question.correct.every((id) => question.options.some((option) => option.id === id)));
    assert.match(question.source, /^https:\/\/(?:aws\.amazon\.com|docs\.aws\.amazon\.com)\//);
  }
});
test("múltipla escolha exige o conjunto exato, sem crédito parcial nem duplicatas", () => {
  const question = practiceQuestions[0];
  assert.equal(sameAnswers(question, ["B", "A"]), true);
  for (const selection of [[], ["A"], ["A", "C"], ["A", "A"], ["A", "B", "C"]]) assert.equal(sameAnswers(question, selection), false);
  const model = start(), attempt = model.current;
  selectPracticeAnswer(attempt, "A", now);
  assert.equal(checkPracticeAnswer(attempt), false);
  assert.equal(practiceResult(attempt).unanswered, 65);
  selectPracticeAnswer(attempt, "B", now);
  assert.equal(selectPracticeAnswer(attempt, "C", now), false, "não aceita uma terceira alternativa");
  assert.equal(checkPracticeAnswer(attempt), true);
  assert.equal(selectPracticeAnswer(attempt, "A", now), false, "resposta conferida não é alterada");
  assert.equal(practiceResult(attempt).correct, 1);
});
test("os dois simulados anteriores mantêm 65 questões em PT-BR, gabaritos próprios e referências em português", () => {
  assert.equal(legacyExams.length, 2);
  assert.equal(new Set(legacyExams.map(({ id }) => id)).size, 2);
  const expectedSecond = "D A B A B AC C B B C A C B B A B D C C A B D B D AE C C A B A C C A BE D A D C B AD A D B C CD A B D D AE A A B A D DE B A B A C AD C BC BE".split(" ");
  assert.deepEqual(practiceExams[1].questions.map(({ correct }) => correct.join("")), expectedSecond);
  assert.deepEqual(practiceDomains.map(({ id }) => practiceExams[1].questions.filter((question) => question.domain === id).length), [14, 20, 22, 9]);
  for (const exam of legacyExams) {
    assert.equal(exam.locale, "pt-BR");
    assert.deepEqual(exam.questions.map(({ id }) => id), Array.from({ length: 65 }, (_, i) => i + 1));
    for (const question of exam.questions) {
      assert.match(question.source, /^https:\/\/(?:aws\.amazon\.com\/pt\/|docs\.aws\.amazon\.com\/pt_br\/)/);
      assert.doesNotMatch(question.prompt, /\b(?:Which|What|According to|A company|A user)\b/);
      assert.ok(question.options.every((option) => option.text && option.explanation));
      assert.equal(question.options.length === 5, question.correct.length === 2);
      assert.ok(question.correct.every((answer) => question.options.some(({ id }) => id === answer)));
    }
  }
});
test("IDs iguais em simulados distintos usam o próprio gabarito e não aceitam histórico de outro conjunto", () => {
  const first = freshPractice(defaultPracticeExamId), second = freshPractice(practiceExams[1].id);
  for (const model of [first, second]) startPractice(model, { count: 1, shuffle: false }, now);
  for (const answer of ["A", "B"]) selectPracticeAnswer(first.current, answer, now);
  selectPracticeAnswer(second.current, "D", now);
  assert.equal(practiceResult(first.current).correct, 1);
  assert.equal(practiceResult(second.current).correct, 1);
  assert.deepEqual(questionById(1, first.bank).correct, ["A", "B"]);
  assert.deepEqual(questionById(1, second.bank).correct, ["D"]);
  finishPractice(first, now + 1000); finishPractice(second, now + 1000);
  assert.deepEqual(restorePractice(JSON.stringify(second), second.bank), second);
  assert.deepEqual(restorePractice(JSON.stringify(second), first.bank), freshPractice(first.bank));
  assert.deepEqual(restorePractice(JSON.stringify(first), second.bank), freshPractice(second.bank));
  const tampered = structuredClone(second); tampered.current.examId = first.bank;
  assert.deepEqual(restorePractice(JSON.stringify(tampered), second.bank), freshPractice(second.bank));
  assert.notEqual(practiceKey("one@example.test", first.bank), practiceKey("one@example.test", second.bank));
  assert.equal(practiceKey("one@example.test", first.bank), "avanca.practice.one%40example.test");
});
test("simulado usa todas as questões, não revela respostas e não permite conferir antes do fim", () => {
  const model = start({ mode: "exam", domain: "2", count: 10 });
  assert.equal(model.current.questionIds.length, 65);
  assert.equal(checkPracticeAnswer(model.current), false);
  assert.equal(remainingSeconds(model.current, now), 5400);
  const restored = restorePractice(JSON.stringify(model));
  assert.equal(remainingSeconds(restored.current, now + 60000), 5340);
  assert.equal(selectPracticeAnswer(restored.current, "A", now + 5400000), false);
  assert.equal(expirePractice(restored, now + 5400000), true);
  assert.equal(restored.current.timedOut, true);
  assert.equal(restored.current.completedAt, model.current.deadline);
  assert.equal(practiceResult(restored.current).unanswered, 65);
  assert.equal(expirePractice(restored, now + 5500000), false);
  assert.equal(finishPractice(restored, now + 5600000), false);
  assert.equal(restored.history.length, 1);
});
test("resultados por domínio totalizam o resultado e ausência de questões não vira 100%", () => {
  const model = start();
  for (const question of practiceQuestions) model.current.answers[question.id] = [...question.correct];
  const result = practiceResult(model.current);
  assert.equal(result.correct, 65); assert.equal(result.percent, 100);
  assert.equal(result.domains.reduce((sum, domain) => sum + domain.correct, 0), 65);
  assert.equal(result.unanswered, 0);
  finishPractice(model, now + 10000);
  const filtered = start({ domain: "2", count: 10 });
  assert.equal(filtered.current.questionIds.length, 10);
  assert.equal(practiceResult(filtered.current).domains[0].percent, null);
  assert.equal(practiceResult(filtered.current).domains[1].total, 10);
  assert.equal(startPractice(model, { domain: "invalid" }, now), false);
});
test("os dois modos aceitam 90, 135, 180 minutos ou tempo ilimitado e retomam o mesmo prazo", () => {
  for (const mode of ["study", "exam"]) for (const minutes of [90, 135, 180, null]) {
    const model = start({ mode, timeLimitMinutes: minutes });
    assert.equal(model.current.timeLimitMinutes, minutes);
    assert.equal(model.current.deadline, minutes === null ? null : now + minutes * 60000);
    const restored = restorePractice(JSON.stringify(model));
    assert.deepEqual(restored, model);
    assert.equal(remainingSeconds(restored.current, now + 60000), minutes === null ? null : (minutes - 1) * 60);
    if (minutes === null) {
      assert.equal(expirePractice(restored, now + 86400000), false);
      assert.equal(selectPracticeAnswer(restored.current, "A", now + 86400000), true);
      finishPractice(restored, now + 86400000, true);
      assert.equal(restored.current.timedOut, false);
      assert.equal(restored.current.completedAt, now + 86400000);
    } else {
      assert.equal(expirePractice(restored, now + minutes * 60000 - 1), false);
      assert.equal(expirePractice(restored, now + minutes * 60000), true);
      assert.equal(restored.current.completedAt, model.current.deadline);
    }
  }
  assert.equal(start().current.timeLimitMinutes, 90);
  for (const minutes of [0, 91, -1, "135", Infinity]) {
    const model = freshPractice();
    assert.equal(startPractice(model, { timeLimitMinutes: minutes }, now), false);
    assert.equal(model.current, null);
  }
});
test("tentativas antigas conservam os 90 minutos do exame e a prática sem limite", () => {
  for (const [mode, minutes] of [["exam", 90], ["study", null]]) {
    const model = start({ mode, timeLimitMinutes: minutes });
    finishPractice(model, now + 10000);
    const legacy = structuredClone(model);
    delete legacy.current.timeLimitMinutes; delete legacy.history[0].timeLimitMinutes;
    delete legacy.current.examId; delete legacy.history[0].examId;
    assert.deepEqual(restorePractice(JSON.stringify(legacy)), model);
  }
  const invalid = start({ timeLimitMinutes: 135 }); invalid.current.timeLimitMinutes = 180;
  assert.deepEqual(restorePractice(JSON.stringify(invalid)), freshPractice());
});

test("visibilidade é opcional no legado, pertence à tentativa e não muda prazo, resultado ou expiração", () => {
  const model = start(), original = structuredClone(model.current), result = practiceResult(model.current);
  model.current.timerVisible = false;
  const restored = restorePractice(JSON.stringify(model));
  assert.equal(restored.current.timerVisible, false);
  for (const key of ["id", "startedAt", "deadline", "timeLimitMinutes"]) assert.equal(restored.current[key], original[key]);
  assert.deepEqual(practiceResult(restored.current), result);
  assert.equal(expirePractice(restored, original.deadline), true);
  assert.equal(restored.history[0].timerVisible, false);
  startPractice(restored, {}, original.deadline + 1000);
  assert.equal(restored.current.timerVisible, true);
  delete restored.current.timerVisible;
  assert.equal(restorePractice(JSON.stringify(restored)).current.timerVisible, true);
});
test("não sobrescreve tentativa em andamento; conclusão é idempotente e histórico tem cópias independentes", () => {
  const model = start({ count: 10 });
  const original = model.current;
  assert.equal(startPractice(model, { mode: "exam" }, now), false);
  assert.equal(model.current, original);
  finishPractice(model, now + 1000); finishPractice(model, now + 2000);
  assert.equal(model.history.length, 1);
  model.current.answers[1] = ["A", "B"];
  assert.equal(model.history[0].answers[1], undefined);
  for (let i = 0; i < 25; i++) { startPractice(model, { count: 1 }, now + 3000 + i); finishPractice(model, now + 4000 + i); }
  assert.equal(model.history.length, 20);
});
test("storage corrompido, IDs inválidos e respostas forjadas não chegam à correção", () => {
  for (const serialized of ["invalid", "null", "[]", '{"bank":"antigo"}']) assert.deepEqual(restorePractice(serialized), freshPractice());
  const valid = start({ count: 10 });
  assert.deepEqual(restorePractice(JSON.stringify(valid)), valid);
  const mutations = [
    (model) => { model.current.questionIds = [1, 1]; },
    (model) => { model.current.answers = { 1: ["Z"] }; },
    (model) => { model.current.answers = { 999: ["A"] }; },
    (model) => { model.current.checked = [1]; },
    (model) => { model.current.index = 99; },
    (model) => { model.history = [model.current]; },
  ];
  for (const mutate of mutations) { const model = structuredClone(valid); mutate(model); assert.deepEqual(restorePractice(JSON.stringify(model)), freshPractice()); }
});
test("tentativas ficam separadas por conta; armazenamento indisponível mantém o treino em memória", async () => {
  globalThis.location = { hostname: "portal.test", search: "" };
  const storage = new Map();
  globalThis.localStorage = { getItem: (key) => storage.get(key), setItem: (key, value) => storage.set(key, value) };
  const { state } = await import("../frontend/state.js"), handlers = await import("../frontend/handlers/practice.js");
  handlers.configure({ render() {} });
  Object.assign(state, { view: "practice", studentView: null, practice: null, me: { email: "one@example.test" } });
  const openFirst = () => handlers.navigate(practiceExamPath(practiceExams[0]));
  const begin = () => { handlers.action("setup"); handlers.setting("mode", "study"); handlers.setting("shuffle", false); handlers.action("start"); };
  openFirst(); begin(); handlers.answer("A");
  assert.deepEqual(state.practice.model.current.answers[1], ["A"]);
  state.me = { email: "two@example.test" }; assert.equal(openFirst().model.current, null);
  state.me = { email: "one@example.test" }; assert.deepEqual(openFirst().model.current.answers[1], ["A"]);
  handlers.action("resume");
  assert.equal(state.practice.model.current.checked.length, 0, "não revela explicações com seleção dupla incompleta");
  assert.equal(handlers.answer("B"), undefined);
  assert.deepEqual(state.practice.model.current.checked, [], "seleção completa aguarda confirmação");
  assert.equal(handlers.action("check"), "explanation");
  assert.deepEqual(state.practice.model.current.checked, [1], "a confirmação revela a explicação");
  handlers.action("jump", "1"); assert.equal(handlers.answer("C"), undefined);
  assert.deepEqual(state.practice.model.current.checked, [1]);
  assert.equal(handlers.action("check"), "explanation", "seleção única também exige confirmação");
  assert.ok(storage.has(practiceKey("ONE@example.test")));
  state.studentView = { studentId: "101" }; assert.equal(handlers.view(), null);
  state.studentView = null; state.practice = null;
  globalThis.localStorage = { getItem() { throw new Error("blocked"); }, setItem() { throw new Error("blocked"); } };
  openFirst(); begin(); handlers.answer("A");
  assert.equal(state.practice.storageError, true); assert.deepEqual(state.practice.model.current.answers[1], ["A"]);
});
test("trocar de simulado preserva tentativas, históricos e a seleção da rota na própria conta", async () => {
  globalThis.location = { hostname: "portal.test", search: "" };
  const storage = new Map();
  globalThis.localStorage = { getItem: (key) => storage.get(key), setItem: (key, value) => storage.set(key, value) };
  const { state } = await import("../frontend/state.js"), handlers = await import("../frontend/handlers/practice.js");
  handlers.configure({ render() {} });
  Object.assign(state, { view: "practice", studentView: null, practice: null, me: { email: "multi@example.test" } });
  const openExam = (index) => handlers.navigate(practiceExamPath(practiceExams[index]));
  const begin = () => { handlers.action("setup"); handlers.setting("mode", "study"); handlers.setting("shuffle", false); handlers.action("start"); };
  openExam(0); begin(); handlers.answer("A"); handlers.answer("B");
  const firstId = state.practice.model.current.id;
  openExam(1);
  assert.equal(state.practice.model.current, null);
  begin(); handlers.answer("D");
  assert.equal(practiceResult(state.practice.model.current).correct, 1);
  openExam(0);
  assert.equal(state.practice.model.current.id, firstId);
  assert.deepEqual(state.practice.model.current.answers[1], ["A", "B"]);
  assert.equal(practiceResult(state.practice.model.current).correct, 1);
  handlers.action("resume"); handlers.action("request-finish"); handlers.action("finish");
  assert.equal(state.practice.model.history.length, 1);
  openExam(1);
  assert.deepEqual(state.practice.model.current.answers[1], ["D"]);
  assert.equal(state.practice.model.history.length, 0);
  handlers.action("resume"); handlers.action("request-finish"); handlers.action("finish");
  state.practice = null;
  assert.equal(openExam(1).examId, practiceExams[1].id, "a rota identifica o simulado após recarga");
  assert.equal(state.practice.model.history.length, 1);
  assert.equal(practiceResult(state.practice.model.history[0]).correct, 1);
  openExam(0);
  assert.equal(state.practice.model.history.length, 1);
  assert.equal(practiceResult(state.practice.model.history[0]).correct, 1);
  state.me = { email: "another@example.test" };
  assert.equal(openExam(0).model.history.length, 0);
  assert.equal(state.practice.examId, defaultPracticeExamId);
});


const recordOf = (attempt, version = 1) => ({
  kind: "attempt", id: attempt.id, version, updatedAt: now,
  data: { ...importPracticeData(attempt), status: attempt.completedAt ? "completed" : "active", result: null },
});

test("importa tentativas legadas válidas individualmente e prefere o resultado local já concluído ao rascunho do mesmo ID", () => {
  const current = start({ timeLimitMinutes: null }).current;
  const complete = { ...current, completedAt: now + 1000 };
  const raw = JSON.stringify({ bank: current.examId, current, history: [null, { id: "corrupto" }, complete] });
  const [only] = importablePracticeAttempts(raw, current.examId);
  assert.equal(only.id, current.id);
  assert.equal(only.completedAt, now + 1000);
  assert.equal(importPracticeData(only).bankVersion, current.examId);
  assert.equal(importPracticeData(only).deadline, null);
  assert.equal(createPracticeData(only).startedAt, undefined);
  assert.equal(JSON.parse(raw).history.length, 3);
});

test("preserva IDs independentes, prefere cópia remota do mesmo ID e projeta patches da versão esperada", () => {
  const current = start().current;
  const remote = recordOf(current);
  const local = { ...current, id: "independente", startedAt: now + 100, deadline: current.deadline + 100 };
  const [first, second] = current.questionIds;
  const pending = [{ command: { expectedVersion: 1, action: "patch", data: { answers: { [first]: ["A"] }, index: 1 } }, status: "queued" }];
  const model = buildSyncedPractice(current.examId, [local], [{ ...current, answers: { [second]: ["B"] } }],
    [remote], () => pending, current.id);
  assert.deepEqual(model.activeAttempts.map(({ id }) => id), [local.id, current.id]);
  assert.equal(model.current.id, current.id);
  assert.equal(model.current.deadline, remote.data.deadline);
  assert.equal(model.current.index, 1);
  assert.equal(model.current.syncVersion, 2);
  assert.deepEqual(model.current.answers, { [first]: ["A"] });
  const closed = { ...remote, version: 2, data: { ...remote.data, status: "discarded" } };
  const surviving = buildSyncedPractice(current.examId, [local], [current], [closed], () => pending, current.id);
  assert.deepEqual(surviving.activeAttempts.map(({ id }) => id), [local.id]);
});

test("responder e conferir na projeção editável preserva o snapshot remoto confirmado", () => {
  const current = start({ questionIds: [1, 2], timeLimitMinutes: null }).current;
  const [first] = current.questionIds;
  const question = questionById(first, current.examId);
  const [firstChoice, secondChoice] = question.correct;
  const order = question.options.map(({ id }) => id).reverse();
  const remote = recordOf({
    ...current, answers: { [first]: [firstChoice] }, optionOrder: { [first]: order }, flagged: [first],
  });
  const confirmed = structuredClone(remote);
  const read = () => buildSyncedPractice(current.examId, [], [], [remote], () => [], current.id).current;
  const editing = read();
  assert.equal(selectPracticeAnswer(editing, secondChoice, now + 1), true);
  assert.equal(checkPracticeAnswer(editing), true);
  assert.deepEqual(diffPractice(read(), editing), {
    answers: { [first]: [...question.correct].sort() }, checked: [first],
  });
  editing.answers[first].pop();
  editing.flagged.push(2);
  editing.optionOrder[first].reverse();
  editing.questionIds.reverse();
  assert.deepEqual(remote, confirmed);
  assert.deepEqual(read().answers, { [first]: [firstChoice] });
  assert.deepEqual(read().checked, []);
  const comparable = attemptFromRecord(remote);
  comparable.answers[first].pop();
  assert.deepEqual(remote, confirmed);
});

test("editar duas mudanças projetadas não altera versões nem arrays de operações que aguardam envio", () => {
  const current = start({ questionIds: [1, 2], timeLimitMinutes: null }).current;
  const [first, second] = current.questionIds;
  const firstOptions = [...questionById(first, current.examId).correct];
  const secondOptions = [...questionById(second, current.examId).correct];
  const remote = recordOf(current);
  const pending = [
    { command: { expectedVersion: 1, action: "patch", data: { answers: { [first]: firstOptions }, checked: [first] } }, status: "queued" },
    { command: { expectedVersion: 2, action: "patch", data: { index: 1, answers: { [second]: secondOptions } } }, status: "queued" },
  ];
  const frozenRequest = structuredClone(pending);
  const read = () => buildSyncedPractice(current.examId, [], [], [remote], () => pending, current.id).current;
  const editing = read();
  assert.equal(editing.syncVersion, 3);
  assert.equal(checkPracticeAnswer(editing), true);
  const patch = diffPractice(read(), editing);
  assert.deepEqual(patch, { checked: [first, second] });
  editing.checked.pop();
  editing.answers[first].pop();
  editing.answers[second].pop();
  assert.deepEqual(patch.checked, [first, second]);
  assert.deepEqual(pending, frozenRequest);
  assert.deepEqual(read().checked, [first]);
  assert.deepEqual(read().answers, {
    ...frozenRequest[0].command.data.answers, ...frozenRequest[1].command.data.answers,
  });
});

test("diferenças de ordem em conjuntos não produzem patches nem bloqueiam conciliação", () => {
  const current = start({ questionIds: [1, 2, 3], timeLimitMinutes: null }).current;
  const [first, second, third] = current.questionIds;
  const firstChoices = [...questionById(first, current.examId).correct];
  const secondChoices = [...questionById(second, current.examId).correct];
  const attempt = attemptFromRecord(recordOf(current));
  const base = {
    ...attempt, checked: [second, first], flagged: [second, first], answers: {
      [first]: firstChoices.toReversed(), [second]: secondChoices,
    },
  };
  const latest = {
    ...base, checked: [first, second], flagged: [first, second],
    answers: { ...base.answers, [first]: firstChoices }, syncVersion: base.syncVersion + 1,
  };
  assert.deepEqual(diffPractice(base, latest), {});
  const flagThird = { flagged: [first, second, third] };
  assert.deepEqual(compatiblePracticePatch(base, latest, flagThird, now + 1), flagThird);
  const answerSet = { answers: { [first]: firstChoices.toReversed() } };
  assert.deepEqual(compatiblePracticePatch(base, latest, answerSet, now + 1), answerSet);
  assert.equal(compatiblePracticePatch(base, { ...latest, flagged: [first] }, flagThird, now + 1), null);
});

test("só concilia respostas independentes em tentativa ainda ativa e preserva a ordem das alternativas publicada pelo servidor", () => {
  const current = start().current;
  const [first, second] = current.questionIds;
  const question = questionById(first, current.examId);
  const order = question.options.map(({ id }) => id).reverse();
  const baseline = attemptFromRecord(recordOf({ ...current, optionOrder: { [first]: order } }));
  const latest = { ...baseline, answers: { [second]: ["B"] }, syncVersion: 2 };
  const data = diffPractice(baseline, { ...baseline, answers: { [first]: ["A"] } });
  assert.deepEqual(data, { answers: { [first]: ["A"] } });
  assert.deepEqual(practiceOptions(latest, question).map(({ id }) => id), order);
  assert.deepEqual(compatiblePracticePatch(baseline, latest, data, now + 1), data);
  assert.equal(compatiblePracticePatch(baseline, { ...latest, answers: { [first]: ["C"] } }, data, now + 1), null);
  assert.equal(compatiblePracticePatch(baseline, { ...latest, checked: [first] }, data, now + 1), null);
  const wantsToCheck = { ...baseline, answers: { [first]: ["A", "B"] } };
  const altered = { ...latest, answers: { [first]: ["B", "C"] } };
  assert.equal(compatiblePracticePatch(wantsToCheck, altered, { checked: [first] }, now + 1), null);
  assert.equal(compatiblePracticePatch(baseline, { ...latest, status: "completed" }, data, now + 1), null);
  assert.equal(compatiblePracticePatch(baseline, latest, data, latest.deadline), null);
});

test("resultado confirmado usa totais de domínio do backend e mantém os rótulos do catálogo", () => {
  const model = start({ questionIds: [1], timeLimitMinutes: null });
  finishPractice(model, now + 1000);
  const attempt = model.current;
  const domainOfQuestion = questionById(1, attempt.examId).domain;
  const record = recordOf(attempt, 4);
  record.data.result = {
    total: 1, answered: 1, unanswered: 0, correct: 1, incorrect: 0, percent: 100, wrongIds: [],
    domains: practiceDomains.map(({ id }) => ({ id, total: Number(id === domainOfQuestion),
      correct: Number(id === domainOfQuestion), percent: id === domainOfQuestion ? 100 : null })),
  };
  const result = practiceResult(attemptFromRecord(record));
  assert.equal(result.correct, 1);
  assert.equal(result.domains.find(({ id }) => id === domainOfQuestion).percent, 100);
  assert.equal(result.domains[0].title, practiceDomains[0].title);
});

// D2 (Owner, 14/12/2026): os intermediários 03 a 06 do #210 voltam a todas as superfícies de aluno
// (lista, Jornada, índice da Biblioteca), sem tirar os 20 simulados anteriores.
test("intermediários 03 a 06 aparecem na lista, na Jornada e na Biblioteca", () => {
  const returned = ["clf-c02-03-v1", "clf-c02-04-v1", "clf-c02-05-v1", "clf-c02-06-v1"];
  const earlier = ["clf-c02-65-v1", "clf-c02-02-v1"];
  for (const id of returned) {
    const exam = practiceExams.find((candidate) => candidate.id === id);
    assert.equal(exam?.available, true, id);
    assert.equal(exam.questions.length, 65, id);
    assert.equal(startPractice(freshPractice(id), { mode: "exam" }, now), true, `${id}: inicia`);
  }
  assert.deepEqual(practiceExamsFor("clf-c02", "intermediate").map(({ id }) => id), [...earlier, ...returned]);
  const started = (id) => {
    const model = freshPractice(id);
    assert.equal(startPractice(model, { mode: "study", questionIds: [1], timeLimitMinutes: null, shuffle: false }, now), true);
    return model;
  };
  const models = new Map([...earlier, ...returned].map((id) => [id, started(id)]));
  const certification = practiceCertifications.find(({ id }) => id === "clf-c02");
  const journey = buildStudyJourney({ certification, levels: practiceLevels, exams: practiceExams, models, now });
  assert.deepEqual(journey.exams.active.map(({ examId }) => examId).sort(), [...earlier, ...returned].sort());
  const index = createLearningIndex({ content: { "s:teste": ["Teste", "Resumo", "clf-c02/teste"] },
    questions: Object.fromEntries([earlier[0], returned[0]].map((bank) => [bank, { 1: [["s:teste"], []] }])) });
  assert.deepEqual(index.relatedExams("s:teste").map(({ exam }) => exam.id).sort(), [earlier[0], returned[0]].sort());
});

test("nenhum simulado repete o mesmo enunciado em duas questões, em português e em inglês (#187)", () => {
  const normalize = (text) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/\s+/g, " ").trim();
  const repeated = [];
  for (const exam of practiceExams) {
    for (const locale of ["pt-BR", "en"]) {
      const seen = new Map();
      for (const question of exam.questions) {
        const key = normalize(questionContent(question, locale).prompt);
        if (seen.has(key)) repeated.push(`${exam.id} ${locale}: #${seen.get(key)} e #${question.id}`);
        else seen.set(key, question.id);
      }
    }
  }
  assert.deepEqual(repeated, []);
});
