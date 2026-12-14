// #192 (O4) na Jornada: adaptador (histórico, leitura, exposição e estoque → máquina do Codex OP 3) e apresentação
// compacta em «O que estudar hoje». Dados sintéticos; o banco é um simulado real só pela estrutura das questões.
import assert from "node:assert/strict";
import { test } from "node:test";
import { practiceExamById, practiceExamsFor } from "../frontend/practice-content.js";
import { practiceExamPath, practiceModePath } from "../frontend/practice-navigation.js";
import { confirmationPlan, journeyStudyConfirmation } from "../frontend/study-confirmation-journey.js";

globalThis.location ??= new URL("http://localhost/");
const { studyConfirmationPlan } = await import("../frontend/pages/study-journey.js");

const ownerId = "conta-o4-a", certificationId = "clf-c02", topicRef = "f:responsabilidade-compartilhada";
const exam = practiceExamById("clf-c02-easy-01-v1");
const themed = [12, 17, 34, 41, 61];
const learning = { primaryReferences: (bankVersion, id) => bankVersion === exam.bankId && themed.includes(id) ? [{ key: topicRef }] : [] };
const hour = 3_600_000, t0 = Date.parse("2026-12-01T12:00:00.000Z");
const correct = (id) => exam.questions.find((question) => question.id === id).correct;
const wrong = (id) => [exam.questions.find((question) => question.id === id).options.find(({ id: option }) => !correct(id).includes(option)).id];
const attempt = (id, start, end, answers, extra = {}) => ({ id, examId: exam.id, bankVersion: exam.bankId, mode: "study",
  startedAt: t0 + start * hour, completedAt: end === null ? null : t0 + end * hour, questionIds: Object.keys(answers).map(Number),
  answers: Object.fromEntries(Object.entries(answers).map(([qid, pick]) => [qid, pick(Number(qid))])), syncVersion: 1, ...extra });
const errorAttempt = attempt("erro", -1, 0, { 12: wrong });
const studied = (at = 2) => ({ [topicRef]: { studiedAt: t0 + at * hour, studiedVersion: null } });
const derive = ({ now = 3, attempts = [], history = {}, ...input } = {}) => journeyStudyConfirmation({
  ownerId, certificationId, now: t0 + now * hour, learning, exams: practiceExamsFor(certificationId),
  history: { source: "confirmed", status: "ready", pending: 0, conflicts: 0, attempts: [errorAttempt, ...attempts], ...history },
  contents: studied(), readingLoaded: true, practiceAvailable: true, ...input });
const only = (result) => {
  assert.equal(result.status, "ready");
  assert.equal(result.topics.length, 1);
  return result.topics[0];
};

test("adaptador: sem histórico confirmado ou sem índice de temas, a O4 não deriva nada", () => {
  assert.deepEqual(derive({ history: { status: "loading" } }), { status: "loading", topics: [] });
  assert.deepEqual(derive({ history: { status: "unavailable" } }), { status: "unavailable", topics: [] });
  assert.deepEqual(derive({ learning: undefined }), { status: "loading", topics: [] });
  assert.deepEqual(derive({ learning: null }), { status: "unavailable", topics: [] });
  assert.deepEqual(derive({ history: { attempts: [] } }), { status: "ready", topics: [] });
});

test("adaptador: erro → estudo → intervalo → confirmação elegível com questões sem exposição do tema", () => {
  const recent = only(derive({ contents: {} }));
  assert.deepEqual([recent.state, recent.reason, recent.errorAt], ["erro-recente", "need-study", t0]);

  const spacing = only(derive());
  assert.deepEqual([spacing.state, spacing.reason, spacing.studiedAt, spacing.eligibleAt], ["estudado", "spacing", t0 + 2 * hour, t0 + 26 * hour]);
  assert.equal(spacing.action, null);

  const eligible = only(derive({ now: 26 }));
  assert.equal(eligible.state, "elegivel");
  // A questão errada (12) foi exposta; as outras quatro do tema formam a amostra, na ordem do banco.
  assert.deepEqual(eligible.action.questionIds, [17, 34, 41, 61]);
  assert.equal(eligible.action.examId, exam.id);
  assert.equal(eligible.action.path, practiceExamPath(exam));

  // Uma prática anterior que atribuiu 17 e 34 (mesmo sem resposta) reduz a amostra abaixo do mínimo: prática comum.
  const exposed = only(derive({ now: 26, attempts: [attempt("vista", 5, 6, { 17: () => [], 34: wrong, 1: wrong })] }));
  assert.deepEqual([exposed.state, exposed.reason, exposed.action.kind, exposed.action.path],
    ["estudado", "insufficient-stock", "study-confirmation-practice", practiceModePath(certificationId, "quick")]);
});

test("adaptador: leitura sem versão editorial vale; com versão publicada, só a leitura dessa versão", () => {
  assert.equal(only(derive({ versions: new Map([[topicRef, "v2"]]) })).state, "erro-recente");
  const current = { [topicRef]: { studiedAt: t0 + 2 * hour, studiedVersion: "v2" } };
  assert.equal(only(derive({ versions: new Map([[topicRef, "v2"]]), contents: current })).state, "estudado");
  assert.equal(only(derive({ pendingReading: () => true })).state, "erro-recente", "leitura não confirmada não conta como estudo");
  assert.equal(only(derive({ readingLoaded: false, readingStatus: "offline", contents: {} })).reason, "reading-unavailable");
});

test("adaptador: exposição incerta (pendência, conflito ou atribuição sem início) cai na prática comum", () => {
  for (const history of [{ pending: 1 }, { conflicts: 1 },
    { attempts: [errorAttempt, attempt("sem-inicio", 5, 6, { 1: wrong }, { startedAt: null })] }]) {
    const topic = only(derive({ now: 26, history }));
    assert.deepEqual([topic.state, topic.reason, topic.action?.kind], ["estudado", "exposure-unavailable", "study-confirmation-practice"]);
  }
  assert.equal(only(derive({ now: 26, history: { pending: 1 }, practiceAvailable: false })).action, null);
});

test("adaptador: resultado observado com data e amostra; abaixo de 4/5 orienta reestudo", () => {
  const confirmation = (picks) => attempt("confirmacao", 27, 28, Object.fromEntries([17, 34, 41, 61].map((id, i) => [id, picks[i]])));
  const passed = only(derive({ now: 29, attempts: [confirmation([correct, correct, correct, correct])] }));
  assert.equal(passed.state, "resultado-posterior");
  assert.deepEqual([passed.reason, passed.result.correct, passed.result.total, passed.result.passed], [null, 4, 4, true]);
  assert.match(passed.result.date, /^\d{2}\/\d{2}\/\d{4}$/);
  const failed = only(derive({ now: 29, attempts: [confirmation([correct, correct, wrong, wrong])] }));
  assert.deepEqual([failed.state, failed.reason, failed.result.correct, failed.result.passed], ["resultado-posterior", "reestudo", 2, false]);
  // Iniciada antes do intervalo, a tentativa não confirma: vale como novo erro.
  const early = only(derive({ now: 29, attempts: [attempt("cedo", 20, 21, { 17: correct, 34: correct, 41: wrong, 61: correct })] }));
  assert.equal(early.result, null);
});

test("plano de confirmação: só questões do simulado, no modo estudo e sem tempo", () => {
  const plan = confirmationPlan(exam.id, [17, 34, 41]);
  assert.deepEqual([plan.exam.id, plan.mode, plan.questionIds, plan.timeLimitMinutes], [exam.id, "study", [17, 34, 41], null]);
  assert.equal(confirmationPlan(exam.id, [17, 9999]), null);
  assert.equal(confirmationPlan("inexistente", [1]), null);
  assert.equal(confirmationPlan(exam.id, []), null);
});

// Apresentação: a página só descreve o que a máquina devolveu.
const entry = (key) => key === topicRef ? { key, title: "Responsabilidade compartilhada", path: "clf-c02/fundamentos/responsabilidade-compartilhada" } : null;
const plan = [
  { key: "flashcards", kind: "review", area: "library", path: "x", title: "Revisar Flashcards", reason: "r" },
  { key: "quick", kind: "quick", area: "practice", path: practiceModePath(certificationId, "quick"), title: "Treino rápido", reason: "r" },
];
const present = (topics, options = {}) => studyConfirmationPlan(plan, { studyConfirmation: { status: "ready", topics }, examActive: false,
  recoveryState: "absent", contentEntry: entry, ...options });
const text = (html) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

test("apresentação: a confirmação elegível entra no plano e leva as questões escolhidas", () => {
  const eligible = only(derive({ now: 26 }));
  const { recommendations, cycle } = present([eligible]);
  assert.equal(recommendations.length, 3);
  const action = recommendations[2];
  assert.equal(action.kind, "study-confirmation");
  assert.equal(action.title, "Confirmar o estudo de Responsabilidade compartilhada");
  assert.match(action.reason, /^4 questões deste tema, sem evidência de exposição no histórico disponível\. Estudo em \d{2}\/\d{2}/);
  assert.equal(cycle, "", "o tema oferecido como ação não se repete na lista");
  const full = [...plan, { key: "s:x", kind: "difficulty", area: "library", path: "y", title: "t", reason: "r" }];
  const swapped = studyConfirmationPlan(full, { studyConfirmation: { status: "ready", topics: [eligible] }, examActive: false,
    contentEntry: entry }).recommendations;
  assert.deepEqual(swapped.map(({ kind }) => kind), ["review", "quick", "difficulty"], "plano cheio sem Treino rápido na terceira vaga fica igual");
  const quickLast = [plan[0], full[2], plan[1]];
  const replaced = studyConfirmationPlan(quickLast, { studyConfirmation: { status: "ready", topics: [eligible] }, examActive: false,
    contentEntry: entry }).recommendations;
  assert.deepEqual(replaced.map(({ kind }) => kind), ["review", "difficulty", "study-confirmation"], "ocupa o lugar do Treino rápido genérico");
});

test("apresentação: ciclo compacto com intervalo, resultado, reestudo e erro; no máximo três linhas", () => {
  const spacing = only(derive());
  const html = present([spacing]).cycle;
  assert.match(text(html), /Responsabilidade compartilhada : estudado em \d{2}\/\d{2}\. A confirmação fica disponível a partir de /);
  const confirmation = (picks) => attempt("c", 27, 28, Object.fromEntries([17, 34, 41, 61].map((id, i) => [id, picks[i]])));
  const failed = only(derive({ now: 29, attempts: [confirmation([correct, correct, wrong, wrong])] }));
  const reestudo = present([failed]).cycle;
  assert.match(text(reestudo), /2 de 4 questões com acerto na confirmação de \d{2}\/\d{2}\/\d{4}\. Reestude o tema/);
  assert.match(reestudo, /data-aws-library-path="clf-c02\/fundamentos\/responsabilidade-compartilhada"/);
  const passed = only(derive({ now: 29, attempts: [confirmation([correct, correct, correct, correct])] }));
  assert.match(text(present([passed]).cycle), /confirmado em \d{2}\/\d{2}\/\d{4}, 4 de 4 questões com acerto/);
  const many = Array.from({ length: 5 }, () => spacing);
  assert.equal((present(many).cycle.match(/<li /g) ?? []).length, 3);
  for (const output of [html, reestudo]) assert.doesNotMatch(text(output), /inédit|domínio|fraco/i);
});

test("apresentação: exame ativo, prescrição em resolução ou tema prescrito suprimem a O4", () => {
  const eligible = only(derive({ now: 26 }));
  const spacing = only(derive());
  for (const options of [{ examActive: true }, { recoveryState: "loading" }, { recoveryState: "error" },
    { recoveryState: "idle", recoverySynced: true }, { studyConfirmation: { status: "loading", topics: [] } }]) {
    const output = present([eligible, spacing], options);
    assert.deepEqual([output.recommendations, output.cycle], [plan, ""], JSON.stringify(options));
  }
  const prescribed = { topics: [{ topicId: "t1", steps: [{ kind: "read", ref: topicRef }] }] };
  const output = present([eligible], { recoveryState: "ready", recoveryPlan: prescribed });
  assert.deepEqual([output.recommendations, output.cycle], [plan, ""]);
  assert.equal(present([spacing], { recoveryState: "idle", recoverySynced: false }).cycle === "", false, "sem fonte da #165 ativa, a O4 segue");
});
