// #192 (O4) na Jornada: adaptador (histórico, leitura, exposição e estoque → máquina do Codex OP 3) e apresentação
// compacta em «O que estudar hoje». Dados sintéticos; o banco é um simulado real só pela estrutura das questões.
import assert from "node:assert/strict";
import { test } from "node:test";
import { practiceExamById, practiceExamsFor } from "../frontend/practice-content.js";
import { practiceExamPath, practiceModePath } from "../frontend/practice-navigation.js";
import { confirmationPlan, journeyStudyConfirmation, studyConfirmationPolicy } from "../frontend/study-confirmation-journey.js";
import { studyConfirmationPolicyD2 } from "../frontend/study-confirmation.js";
import { createStudyJourneyStorage } from "../frontend/study-journey-storage.js";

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

test("adaptador: usa a política D2 aprovada (24 h, 3 a 5 questões, 80%)", () => {
  assert.equal(studyConfirmationPolicy, studyConfirmationPolicyD2);
  assert.deepEqual([studyConfirmationPolicy.intervalMs, studyConfirmationPolicy.minQuestions, studyConfirmationPolicy.maxQuestions,
    studyConfirmationPolicy.passingNumerator / studyConfirmationPolicy.passingDenominator], [24 * hour, 3, 5, .8]);
});

test("adaptador: histórico em carga ou sem índice de temas não deriva nada", () => {
  assert.deepEqual(derive({ history: { status: "loading" } }), { status: "loading", topics: [] });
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

test("adaptador: histórico de tentativas indisponível mantém a leitura confirmada e oferece só a prática comum", () => {
  const output = derive({ now: 30, history: { status: "unavailable", attempts: [] }, learning: undefined });
  assert.equal(output.status, "ready");
  assert.equal(output.history, "unavailable");
  const topic = only(output);
  assert.deepEqual([topic.state, topic.reason, topic.studiedAt, topic.result, topic.action.kind, topic.action.path],
    [null, "history-unavailable", t0 + 2 * hour, null, "study-confirmation-practice", practiceModePath(certificationId, "quick")]);
  assert.equal(topic.action.questionIds, undefined, "sem amostra nem confirmação");
  assert.equal(only(derive({ history: { status: "unavailable" }, practiceAvailable: false })).action, null);
  // A leitura confirmada da última sincronização vale mesmo que a consulta atual de leituras também tenha falhado.
  assert.equal(only(derive({ history: { status: "unavailable" }, readingLoaded: false, readingStatus: "unavailable" })).studiedAt, t0 + 2 * hour);
  // Sem leitura confirmada conhecida (pendente ou nenhuma), nada a dizer por tema.
  for (const input of [{ pendingReading: () => true }, { contents: {} }, { readingLoaded: false, readingStatus: "loading", contents: {} }]) {
    assert.deepEqual(derive({ history: { status: "unavailable" }, ...input }).topics, [], JSON.stringify(input));
  }
});

// Mesmo caminho do handler: a leitura gravada por study-journey-storage.js e lida pelo snapshot, que não expõe a versão.
async function storedContents(writtenVersion, currentVersion) {
  const versions = new Map(writtenVersion ? [[topicRef, writtenVersion]] : []);
  const store = createStudyJourneyStorage({ ownerId, certificationId, memoryOnly: true, clock: () => t0 + 2 * hour, contentVersions: versions });
  assert.equal((await store.setStudied(topicRef, true)).status, "saved");
  if (currentVersion) versions.set(topicRef, currentVersion); else versions.delete(topicRef);
  return { contents: store.read().contents, versions };
}

test("adaptador: leitura confirmada da versão vigente conta; de versão anterior, não; sem versão publicada, conta", async () => {
  assert.equal(only(derive(await storedContents("v2", "v2"))).state, "estudado");
  assert.equal(only(derive(await storedContents("v2", "v3"))).state, "erro-recente");
  assert.equal(only(derive(await storedContents(null, null))).state, "estudado");
  assert.equal(only(derive({ versions: new Map([[topicRef, "v2"]]), contents: {} })).state, "erro-recente");
  assert.equal(only(derive({ pendingReading: () => true })).state, "erro-recente", "leitura não confirmada não conta como estudo");
  assert.equal(only(derive({ readingLoaded: false, readingStatus: "offline", contents: {} })).reason, "reading-unavailable");
});

test("adaptador: exposição incerta (pendência, conflito ou atribuição sem início) cai na prática comum", () => {
  // Conclusão sem início datado depois do intervalo: a máquina não confirma nem abre nova amostra.
  const noStart = only(derive({ now: 30, attempts: [attempt("sem-inicio-tema", 27, 28, { 17: correct }, { startedAt: null })] }));
  assert.deepEqual([noStart.state, noStart.reason, noStart.result, noStart.action?.kind],
    ["estudado", "start-time-unavailable", null, "study-confirmation-practice"]);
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
  assert.match(action.reason, /^Estudo registrado em \d{2}\/\d{2}, após o erro de \d{2}\/\d{2}\. Já se passaram pelo menos 24 horas\./);
  assert.match(action.reason, /Encontramos 4 questões que não aparecem no seu histórico disponível/);
  assert.doesNotMatch(action.reason, /inédit|exposição|domínio/i);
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
  const beforeStudy = present([only(derive({ contents: {} }))]).cycle;
  assert.match(beforeStudy, /<h3>Do erro à confirmação<\/h3>/);
  assert.match(beforeStudy, /data-study-confirmation-state="erro"/);
  assert.doesNotMatch(text(beforeStudy), /você estudou|Leitura concluída|Compreensão confirmada/);
  const spacing = only(derive());
  const html = present([spacing]).cycle;
  assert.match(text(html), /Responsabilidade compartilhada Erro em \d{2}\/\d{2} · Estudo registrado em \d{2}\/\d{2} A confirmação exige pelo menos 24 horas após o estudo/);
  assert.match(text(html), /vamos verificar se há questões/);
  assert.match(text(html), /02\/12\/2026, 11:00/);
  assert.match(text(present([{ ...spacing, eligibleAt: spacing.eligibleAt + 1 }]).cycle), /02\/12\/2026, 11:01/,
    "o minuto indicado para voltar não pode antecipar o prazo");
  const confirmation = (picks) => attempt("c", 27, 28, Object.fromEntries([17, 34, 41, 61].map((id, i) => [id, picks[i]])));
  const failed = only(derive({ now: 29, attempts: [confirmation([correct, correct, wrong, wrong])] }));
  const reestudo = present([failed]).cycle;
  assert.match(text(reestudo), /Em \d{2}\/\d{2}\/\d{4}, você acertou 2 de 4 questões\. Vale revisar o tema/);
  assert.doesNotMatch(reestudo, /Compreensão confirmada/);
  assert.match(reestudo, /data-aws-library-path="clf-c02\/fundamentos\/responsabilidade-compartilhada"/);
  const passed = only(derive({ now: 29, attempts: [confirmation([correct, correct, correct, correct])] }));
  assert.match(text(present([passed]).cycle), /Compreensão confirmada nessas questões\. Em \d{2}\/\d{2}\/\d{4}, você acertou 4 de 4 questões/);
  const many = Array.from({ length: 5 }, () => spacing);
  assert.equal((present(many).cycle.match(/<li /g) ?? []).length, 3);
  for (const output of [html, reestudo]) assert.doesNotMatch(text(output), /inédit|domínio|fraco/i);
});

test("#356 · o instante validado distingue leitura, prática e origem desconhecida sem antecipar a confirmação", () => {
  const reading = only(derive());
  const practice = only(derive({ contents: {}, attempts: [attempt("pratica", 1, 2, { 17: correct })] }));
  assert.equal(practice.studiedAt, reading.studiedAt);
  const rendered = (topic, recoveryContents) => text(present([topic], { recoveryContents }).cycle);
  assert.match(rendered(reading, studied()), /Leitura concluída/);
  assert.match(rendered(practice, {}), /Prática registrada/);
  assert.match(rendered(practice, studied(3)), /Prática registrada/);
  assert.match(rendered(practice), /Estudo registrado/);
  for (const line of [rendered(reading, studied()), rendered(practice, {})]) {
    assert.match(line, /A confirmação exige pelo menos 24 horas após o estudo/);
    assert.doesNotMatch(line, /Compreensão confirmada|acertou|inédit/);
  }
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

test("apresentação: exposição não verificável não é dita como falta de questões; estoque verificado, sim", () => {
  const pending = only(derive({ now: 30, history: { pending: 1 } }));
  const unverified = present([pending]);
  assert.match(text(unverified.cycle), /Estudo registrado em \d{2}\/\d{2} Ainda não conseguimos verificar quais questões aparecem no seu histórico\. Você pode usar o Treino rápido para praticar, sem confirmar o tema\./);
  assert.match(unverified.cycle, /data-study-confirmation-state="nao-verificado"/);
  for (const output of [unverified.cycle, ...unverified.recommendations.map(({ reason }) => reason)]) {
    assert.doesNotMatch(text(output), /suficientes/);
  }
  const noStart = only(derive({ now: 30, attempts: [attempt("sem-inicio-tema", 27, 28, { 17: correct }, { startedAt: null })] }));
  assert.match(present([noStart]).cycle, /data-study-confirmation-state="nao-verificado"/);
  assert.match(present([noStart]).cycle, /Falta a hora de início/);
  // Plano com vaga livre: a prática comum entra com o motivo correto.
  const short = studyConfirmationPlan([plan[0]], { studyConfirmation: { status: "ready", topics: [pending] }, examActive: false, contentEntry: entry });
  assert.equal(short.recommendations[1].kind, "study-confirmation-practice");
  assert.match(short.recommendations[1].reason, /^Ainda não conseguimos verificar quais questões aparecem no seu histórico/);

  const stock = only(derive({ now: 26, attempts: [attempt("vista", 5, 6, { 17: () => [], 34: wrong, 1: wrong })] }));
  assert.match(text(present([stock]).cycle), /Ainda não há questões suficientes sobre este tema que não apareçam no seu histórico disponível\./);
  assert.match(text(present([stock]).cycle), /Treino rápido para praticar, sem confirmar o tema/);
  assert.doesNotMatch(present([{ ...stock, action: null }]).cycle, /Treino rápido|Compreensão confirmada/);
  assert.match(present([stock]).cycle, /data-study-confirmation-state="pratica-comum"/);
});

test("apresentação: histórico indisponível mostra a leitura confirmada e a prática comum, sem amostra", () => {
  const unavailable = derive({ now: 30, history: { status: "unavailable" } });
  const { recommendations, cycle } = studyConfirmationPlan(plan, { studyConfirmation: unavailable, examActive: false, contentEntry: entry });
  assert.deepEqual(recommendations, plan, "o Treino rápido do plano já é a prática comum; nada é duplicado");
  assert.match(cycle, /data-study-confirmation-state="historico-indisponivel"/);
  assert.match(text(cycle), /Você concluiu a leitura de Responsabilidade compartilhada em \d{2}\/\d{2}\s*\. Para confirmar o que aprendeu, precisamos consultar suas tentativas\./);
  assert.doesNotMatch(text(cycle), /prática comum|Treino rápido/);
  assert.doesNotMatch(cycle, /data-practice-plan|com acerto|suficientes/);
  const short = studyConfirmationPlan([plan[0]], { studyConfirmation: unavailable, examActive: false, contentEntry: entry });
  assert.deepEqual(short.recommendations.map(({ kind }) => kind), ["review", "study-confirmation-practice"]);
  assert.match(short.recommendations[1].reason, /^Não foi possível consultar suas tentativas agora/);
  assert.equal(studyConfirmationPlan(plan, { studyConfirmation: unavailable, contentEntry: entry, examActive: true }).cycle, "");
  // A mesma falha costuma impedir a prescrição da #165: a linha informativa fica, sem nenhuma ação nova no plano.
  for (const recoveryState of ["loading", "error"]) {
    const output = studyConfirmationPlan([plan[0]], { studyConfirmation: unavailable, contentEntry: entry, recoveryState });
    assert.deepEqual(output.recommendations, [plan[0]], recoveryState);
    assert.match(output.cycle, /data-study-confirmation-state="historico-indisponivel"/);
    assert.doesNotMatch(output.cycle, /prática comum continua/, "sem prática no plano, a linha não a promete");
  }
  const prescribed = { topics: [{ topicId: "t1", steps: [{ kind: "read", ref: topicRef }] }] };
  assert.equal(studyConfirmationPlan(plan, { studyConfirmation: unavailable, contentEntry: entry, recoveryState: "ready",
    recoveryPlan: prescribed }).cycle, "", "tema prescrito pela #165 não aparece");
});

// FAIL residual (Codex OP 3, confirmado pela Codex OP 1): o limite de temas vem depois do descarte das leituras pendentes.
test("adaptador: leituras otimistas recentes, em qualquer quantidade, não escondem a leitura confirmada mais antiga", () => {
  const confirmedRef = topicRef, at = t0;
  const refs = Array.from({ length: 20 }, (_, index) => `s:pendente-${String(index).padStart(2, "0")}`);
  const confirmed = { id: confirmedRef, version: 1, data: { studied: true, studiedAt: at } };
  for (const count of [11, 12, 13, 20]) {
    const queue = refs.slice(0, count).map((id, index) => ({ status: "pending",
      command: { id, action: "set", data: { studied: true }, expectedVersion: 0 }, optimistic: { studiedAt: at + index + 1 } }));
    const sync = {
      records: (kind) => kind === "reading" ? [confirmed] : [],
      record: (kind, id) => kind === "reading" && id === confirmedRef ? confirmed : null,
      pending: (kind, id) => kind === "reading" ? queue.filter((entry) => !id || entry.command.id === id) : [],
      nextVersion: () => 0,
    };
    const { contents } = createStudyJourneyStorage({ ownerId, certificationId, sync, memoryOnly: true }).read();
    assert.equal(Object.keys(contents).length, count + 1);
    const output = derive({ now: 30, history: { status: "unavailable" }, contents,
      pendingReading: (ref) => sync.pending("reading", ref).length > 0 });
    assert.deepEqual(output.topics.map(({ topicRef: ref }) => ref), [confirmedRef], `${count} pendentes`);
    const { cycle } = studyConfirmationPlan(plan, { studyConfirmation: output, examActive: false, contentEntry: entry });
    assert.match(text(cycle), /Você concluiu a leitura de Responsabilidade compartilhada em \d{2}\/\d{2}\./, `${count} pendentes`);
    assert.equal(studyConfirmationPlan(plan, { studyConfirmation: output, examActive: true, contentEntry: entry }).cycle, "");
  }
});

test("adaptador: o limite de doze temas conta só leituras confirmadas, da mais recente para a mais antiga", () => {
  const contents = Object.fromEntries(Array.from({ length: 14 }, (_, index) =>
    [`s:lido-${String(index).padStart(2, "0")}`, { studiedAt: t0 + index * hour }]));
  const output = derive({ now: 30, history: { status: "unavailable" }, contents });
  assert.equal(output.topics.length, 12);
  assert.deepEqual(output.topics.map(({ topicRef: ref }) => ref).slice(0, 2), ["s:lido-13", "s:lido-12"]);
  assert.equal(output.topics.at(-1).topicRef, "s:lido-02");
});

test("N5: o erro sem estudo de um tema que já é ação da fila não se repete como linha do ciclo", () => {
  const recent = only(derive({ contents: {} }));
  assert.equal(recent.state, "erro-recente");
  assert.match(present([recent]).cycle, /data-study-confirmation-state="erro"/, "sem a ação do tema, a linha orienta o estudo");
  const withReading = [plan[0], { key: topicRef, kind: "difficulty", area: "library", path: "p", title: "t", reason: "r" }];
  const output = studyConfirmationPlan(withReading, { studyConfirmation: { status: "ready", topics: [recent] }, examActive: false, contentEntry: entry });
  assert.equal(output.cycle, "");
  const spacing = only(derive());
  assert.match(studyConfirmationPlan(withReading, { studyConfirmation: { status: "ready", topics: [spacing] }, examActive: false,
    contentEntry: entry }).cycle, /data-study-confirmation-state="intervalo"/, "os demais estados do ciclo continuam");
});
