import { challengeCatalog } from "../frontend/data/aws-challenges/catalog.js";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { learningFixture, learner, token, waitFor } from "./fixtures/learning-browser.mjs";
import { leaveLibrary, portalMenu } from "./fixtures/student-navigation.mjs";
import { challengeProgressKey } from "../frontend/aws-challenges-storage.js";
import { applicationIntegration } from "../frontend/data/aws-challenges/application-integration.js";
import { defaultPracticeExamId, practiceExamById } from "../frontend/practice-content.js";
import { practiceExamPath, practiceModePath } from "../frontend/practice-navigation.js";
import { finishPractice, freshPractice, ownedPracticePrefix, practiceKey, questionById, startPractice } from "../frontend/practice.js";
import { importPracticeData } from "../frontend/practice-sync.js";
import { studyJourneyStorageKey } from "../frontend/study-journey-storage.js";

const bank = defaultPracticeExamId;
const route = "?" + new URLSearchParams({ simulados: "clf-c02/intermediate/" + bank });
const attemptList = (url) => url.pathname === "/learning/clf-c02/progress" &&
  url.searchParams.get("kind") === "attempt" && !url.searchParams.has("id");
const resume = (id) => id ? `[data-practice-action="resume"][data-practice-value="${id}"]` : '[data-practice-action="resume"]';
const syncStatus = (page) => page.locator('#learning-sync-status [role="status"]');
const synced = (page) => waitFor(async () => (await syncStatus(page).textContent())?.trim() === "Sincronizado");
const remote = (fixture, sub, id) => fixture.api(sub, { kind: "attempt", ...(id ? { id } : {}) });
const action = (page, name, value) => page.locator(`[data-practice-action="${name}"]${value !== undefined ? `[data-practice-value="${value}"]` : ""}`);
const cachedResult = (page) => page.getByRole("heading", { name: /^Resultado do (treino|simulado completo)$/ });
const sameTimeLimit = (record) => record.data.deadline - record.data.startedAt === 90 * 60_000;

function legacy({ activeId, completeId, questionIds, answers = {} }) {
  const model = freshPractice(bank);
  const start = Date.now() - 60_000;
  startPractice(model, { mode: "study", shuffle: false, questionIds }, start);
  model.current.id = completeId;
  finishPractice(model, start + 1000);
  startPractice(model, { mode: "study", shuffle: false, questionIds }, start + 2000);
  Object.assign(model.current, { id: activeId, answers });
  return model;
}

test("CLF-C02 integrado preserva a participação local e oculta desafios durante um treino em modo exame sincronizado", { timeout: 40_000 }, async (t) => {
  const fixture = await learningFixture(t);
  const subject = "integrated-clf-c02";
  const library = "?" + new URLSearchParams({ biblioteca: "clf-c02/sqs" });
  const { page } = await fixture.open(subject, library);
  const suggestion = (browserPage) => browserPage.locator(".aws-challenge-context").filter({ hasText: applicationIntegration.title });
  await suggestion(page).getByRole("link", { name: applicationIntegration.title }).click();
  await page.getByRole("heading", { name: applicationIntegration.title, exact: true }).waitFor();
  await synced(page);
  const posts = async () => (await fixture.control()).requests.filter(({ method, sub }) => method === "POST" && sub === subject);
  const beforeValidation = await posts();

  await page.getByText("Responder por lista", { exact: true }).click();
  for (const [slot, service] of [["distribuicao", "sns"], ["fila", "sqs"], ["processamento", "lambda"]])
    await page.locator(`[data-challenge-list="${slot}"]`).selectOption(service);
  await page.getByRole("button", { name: "Validar solução", exact: true }).click();
  await page.getByRole("heading", { name: "A solução atende a todos os requisitos", exact: true }).waitFor();
  const progressKey = challengeProgressKey(subject, "clf-c02", applicationIntegration);
  const savedParticipation = (browserPage) => browserPage.evaluate((key) => JSON.parse(localStorage.getItem(key)), progressKey);
  const participation = await waitFor(() => savedParticipation(page));
  assert.equal(participation.attempts, 1);
  assert.deepEqual(participation.metRequirements, ["distribuicao:R1", "distribuicao:R2", "distribuicao:R3", "fila:R4", "processamento:R5"]);
  assert.deepEqual(await posts(), beforeValidation, "Validar o desafio grava apenas a participação local.");

  // #164: dentro da Biblioteca, a seta da barra lateral devolve o menu do perfil.
  await (await portalMenu(page)).getByRole("button", { name: "Simulados AWS", exact: true }).click();
  await page.getByRole("link", { name: "Ver certificação AWS Certified Cloud Practitioner", exact: true }).click();
  await page.getByRole("link", { name: "Treino rápido", exact: true }).click();
  await page.getByRole("combobox", { name: "Modo", exact: true }).selectOption("exam");
  await page.getByRole("button", { name: "Iniciar treino", exact: true }).click();
  await page.getByRole("heading", { name: "Questão 1 de 10", exact: true }).waitFor();
  const [attempt] = (await remote(fixture, subject)).body.items;
  const [question] = attempt.data.questionIds;
  assert.equal(attempt.data.mode, "exam");
  assert.equal(attempt.data.deadline, null);
  assert.equal(attempt.data.timeLimitMinutes, null);
  await page.locator('[data-practice-option="A"]').check();
  await action(page, "flag").click();
  const confirmed = await waitFor(async () => {
    const { record } = (await remote(fixture, subject, attempt.id)).body;
    return record.data.answers[question]?.includes("A") && record.data.flagged.includes(question) && record;
  });

  const local = freshPractice(attempt.data.examId);
  assert.ok(startPractice(local, { mode: "study", timeLimitMinutes: null }, confirmed.data.startedAt - 1000));
  const phoneContext = await fixture.context(subject, {
    [ownedPracticePrefix(subject, local.bank) + local.current.id]: local.current,
    [studyJourneyStorageKey(subject, "clf-c02")]: {
      schema: 1, lastViewed: { key: "f:integracao-e-eventos", at: confirmed.data.startedAt },
    },
  }, { viewport: { width: 390, height: 844 } });
  const phone = await phoneContext.newPage();
  const listRequest = (url) => url.pathname === "/learning/clf-c02/progress" &&
    url.searchParams.get("kind") === "attempt" && !url.searchParams.has("id");
  const { promise: held, resolve: release } = Promise.withResolvers();
  await phone.route(listRequest, async (request) => { await held; await request.continue(); }, { times: 1 });
  const continueExam = phone.getByRole("link", { name: "Retomar simulado", exact: true });
  const nextContent = phone.getByRole("region", { name: "O que estudar hoje", exact: true });
  // Com mais desafios registrados, a leitura recomendada pode apontar para qualquer um deles: o teste exige o link de desafio, não um título.
  const journeySuggestion = nextContent.locator('a[data-aws-library-path*="/desafios/clf-"]');
  try {
    await phone.goto(fixture.origin + "/?jornada=clf-c02");
    await nextContent.waitFor();
    // N5 (#65), G-1 opção A: sem exame local e com o histórico ainda não confirmado, a fila espera, inclusive a retomada da
    // prática local, porque um exame da conta ainda desconhecido pode estar em andamento.
    await nextContent.locator("[data-study-journey-wait]").filter({ hasText: "Confirmando seu histórico de simulados." }).waitFor();
    assert.equal(await continueExam.count(), 0);
    assert.equal(await journeySuggestion.count(), 0,
      "Uma prática local não confirma a ausência de exame ativo na conta.");
  } finally { release(); }
  await synced(phone);
  await continueExam.and(phone.locator(`[data-practice-result="${attempt.id}"]`)).waitFor();
  assert.equal(await journeySuggestion.count(), 0);

  await phone.goto(fixture.origin + "/" + library);
  await synced(phone);
  assert.equal(await suggestion(phone).getAttribute("hidden"), "");
  assert.equal(await savedParticipation(phone), null, "A participação não é transferida ao segundo contexto.");
  await leaveLibrary(phone);
  await phone.getByRole("button", { name: "Minha jornada de estudos", exact: true }).click();
  await continueExam.waitFor();
  assert.equal(await phone.locator('a[data-aws-library-path*="/desafios"]:visible').count(), 0);
  await continueExam.click();
  await phone.getByRole("heading", { name: "Questão 1 de 10", exact: true }).waitFor();
  assert.equal(await phone.locator(".practice-question").getAttribute("data-practice-item"), String(question));
  assert.ok(await phone.locator('[data-practice-option="A"]').isChecked());
  assert.equal(await action(phone, "flag").getAttribute("aria-pressed"), "true");
  assert.equal(await phone.locator("#practice-clock, #practice-hint, #practice-check-answer").count(), 0);
  assert.deepEqual((await remote(fixture, subject, attempt.id)).body.record, confirmed);

  await action(phone, "request-finish").click();
  await action(phone, "finish").click();
  await phone.getByRole("heading", { name: "Resultado do treino", exact: true }).waitFor();
  const { record: finished } = (await remote(fixture, subject, attempt.id)).body;
  assert.equal(finished.data.status, "completed");
  assert.deepEqual(finished.data.questionIds, confirmed.data.questionIds);
  await phone.goto(fixture.origin + "/" + library);
  await suggestion(phone).getByRole("link", { name: applicationIntegration.title }).waitFor();
  await leaveLibrary(phone);
  await phone.getByRole("button", { name: "Minha jornada de estudos", exact: true }).click();
  await journeySuggestion.waitFor();
  // A leitura recomendada decide qual desafio aparece. O teste exige um desafio registrado, com rota e título coerentes.
  const suggestedPath = await journeySuggestion.first().getAttribute("data-aws-library-path");
  const suggested = challengeCatalog.find(({ id }) => suggestedPath === `clf-c02/desafios/${id}`);
  assert.ok(suggested, `desafio sugerido não registrado: ${suggestedPath}`);
  assert.equal((await journeySuggestion.first().textContent()).trim(), suggested.title.toLocaleLowerCase("pt-BR"));
  assert.deepEqual(await savedParticipation(page), participation);
});

test("modalidades sincronizam o subconjunto sem prazo e só revisam conclusões confirmadas da conta", { timeout: 40_000 }, async (t) => {
  const f = await learningFixture(t);
  const sub = "practice-modes-confirmed";
  const reviewPath = "?" + new URLSearchParams({ simulados: practiceModePath("clf-c02", "review") });
  const context = await f.context(sub);
  const page = await context.newPage();
  const { promise: held, resolve: release } = Promise.withResolvers();
  await page.route((url) => url.pathname === "/learning/clf-c02/progress" && url.searchParams.get("kind") === "attempt" &&
    !url.searchParams.has("id"), async (request) => { await held; await request.continue(); }, { times: 1 });
  try {
    await page.goto(f.origin + "/" + reviewPath);
    await page.getByText(/Carregando o histórico confirmado da conta/).waitFor();
    assert.equal(await page.getByText(/Nenhum erro pendente/).count(), 0);
    assert.equal(await page.locator(".practice-review-groups li").count(), 0);
  } finally { release(); }
  await page.getByText(/Nenhum erro pendente/).waitFor();
  await page.getByRole("link", { name: "Começar um treino rápido" }).click();
  await page.locator("#practice-shortcut-difficulty").selectOption("hard");
  await page.locator("#practice-shortcut-domain").selectOption("4");
  await page.locator("#practice-shortcut-limit").selectOption("20");
  assert.match(await page.locator("#practice-quick-summary").innerText(), /Difícil · Simulado 4 · 17 questões/);
  await page.getByRole("button", { name: "Iniciar treino" }).click();
  await page.getByRole("heading", { name: "Questão 1 de 17", exact: true }).waitFor();
  const [attempt] = (await remote(f, sub)).body.items;
  const { id, data: { bankVersion, examId, mode, questionIds, timeLimitMinutes, deadline } } = attempt;
  const exam = practiceExamById(examId);
  assert.equal(exam.id, "clf-c02-hard-04-v1");
  assert.equal(bankVersion, exam.bankId);
  assert.equal(mode, "study");
  assert.equal(timeLimitMinutes, null);
  assert.equal(deadline, null);
  assert.deepEqual(new Set(questionIds), new Set(exam.questions.filter(({ domain }) => domain === "4").map(({ id }) => id)));
  const [first] = questionIds;
  const question = questionById(first, examId);
  const wrong = [question.options.find(({ id }) => !question.correct.includes(id)).id, ...question.correct.slice(1)];
  for (const choice of wrong) await page.locator(`[data-practice-option="${choice}"]`).check();
  await synced(page);

  const continuation = "?" + new URLSearchParams({ simulados: practiceExamPath(exam) });
  const { page: peer } = await f.open(sub, continuation, {}, { viewport: { width: 390, height: 844 } });
  await peer.locator(resume(id)).click();
  await peer.getByRole("heading", { name: "Questão 1 de 17", exact: true }).waitFor();
  assert.ok(await peer.getByText("Sem limite de tempo", { exact: true }).isVisible());
  assert.equal(await peer.locator("#practice-clock-region").count(), 0);
  for (const choice of wrong) assert.ok(await peer.locator(`[data-practice-option="${choice}"]`).isChecked());

  await context.setOffline(true);
  await action(page, "request-finish").click();
  await action(page, "finish").click();
  await page.goBack();
  await page.getByRole("heading", { name: "Treino rápido", exact: true }).waitFor();
  await page.goBack();
  await page.getByRole("heading", { name: "Revisar meus erros", exact: true }).waitFor();
  await page.getByText(/alteração pendente de sincronização/).waitFor();
  assert.equal(await page.locator(".practice-review-groups li").count(), 0);
  assert.equal((await remote(f, sub, id)).body.record.data.status, "active");
  const oldStorage = await page.evaluate(() => Object.fromEntries(Object.entries(localStorage).map(([key, value]) => {
    try { return [key, JSON.parse(value)]; } catch { return [key, value]; }
  }).filter(([key]) => key.startsWith("avanca.learning-sync.") || key.startsWith("avanca.practice-"))));
  const { page: other } = await f.open("practice-modes-other-account", reviewPath, oldStorage);
  await other.getByText(/Nenhum erro pendente/).waitFor();
  assert.equal(await other.getByText(/alteração pendente de sincronização/).count(), 0);

  await context.setOffline(false);
  await page.locator('[data-action="refresh-learning-sync"]').click();
  const group = page.locator(".practice-review-groups li");
  await group.getByText(/1 resposta incorreta completa\s*·\s*16 questões sem resposta completa/).waitFor();
  const closed = (await remote(f, sub, id)).body.record;
  assert.equal(closed.data.status, "completed");
  assert.equal(closed.data.result.total, 17);
  await peer.goto(f.origin + "/" + reviewPath);
  await peer.locator(".practice-review-groups li").waitFor();
  assert.equal(await peer.locator(".practice-review-groups li p").first().innerText(), await group.locator("p").first().innerText());
  await f.control({ advance: 5000 });
  const corrected = freshPractice(exam.id);
  assert.ok(startPractice(corrected, { questionIds: [first], shuffle: false, timeLimitMinutes: null }, closed.data.completedAt));
  corrected.current.answers = { [first]: question.correct };
  assert.ok(finishPractice(corrected, closed.data.completedAt + 1000));
  const accepted = await f.api(sub, null, { kind: "attempt", id: corrected.current.id, action: "import",
    operationId: randomUUID(), expectedVersion: 0, data: importPracticeData(corrected.current) });
  assert.equal(accepted.status, 200);
  await page.locator('[data-action="refresh-learning-sync"]').click();
  await group.getByText(/0 respostas incorretas completas\s*·\s*16 questões sem resposta completa/).waitFor();
  const selected = JSON.parse(await group.locator("button").getAttribute("data-practice-value"))[4];
  assert.deepEqual(selected, questionIds.slice(1).sort((a, b) => a - b).slice(0, 10));
  await page.getByText(/1 questão saiu da lista porque você acertou depois/).waitFor();
  await peer.locator('[data-action="refresh-learning-sync"]').click();
  await peer.getByText(/1 questão saiu da lista porque você acertou depois/).waitFor();
  for (const browserPage of [page, peer]) {
    await browserPage.goto(f.origin + "/" + continuation);
    const history = browserPage.locator("#practice-history-title + ol");
    await history.getByText(/Treino · Cobrança, preços e suporte · 17 de 65 questões · Modo de prática · Sem limite de tempo/).waitFor();
  }
  assert.equal(await other.locator(".practice-review-groups li").count(), 0);
});

test("B9: histórico indisponível permite treino e não afirma que faltam erros ou que as questões são inéditas", { timeout: 35_000 }, async (t) => {
  const f = await learningFixture(t);
  const context = await f.context("practice-review-unavailable");
  const page = await context.newPage();
  const isAttemptList = (url) => url.pathname === "/learning/clf-c02/progress" &&
    url.searchParams.get("kind") === "attempt" && !url.searchParams.has("id");
  await page.route(isAttemptList, (request) => request.abort());
  const review = "?" + new URLSearchParams({ simulados: practiceModePath("clf-c02", "review") });
  await page.goto(f.origin + "/" + review);
  await page.getByText("Não foi possível carregar seu histórico agora.", { exact: true }).waitFor();
  assert.equal(await page.getByText(/Nenhum erro pendente/).count(), 0);
  await page.getByRole("link", { name: "Começar um treino rápido" }).click();
  const preview = page.locator("#practice-quick-summary");
  assert.match(await preview.innerText(), /10 questões/);
  assert.doesNotMatch(await preview.innerText(), /inédit/);
  assert.ok(await page.getByRole("button", { name: "Iniciar treino" }).isEnabled());
  await page.goBack();
  await page.unroute(isAttemptList);
  await page.getByRole("button", { name: "Tentar novamente", exact: true }).click();
  await page.getByText(/Nenhum erro pendente/).waitFor();
});

test("#358: com histórico indisponível, a revisão acompanha um exame de outro banco em outra aba", { timeout: 40_000 }, async (t) => {
  const f = await learningFixture(t);
  const sub = "practice-result-pending-history";
  const reviewed = practiceExamById("clf-c02-02-v1");
  const model = freshPractice(reviewed.id);
  const start = Date.now() - 60_000;
  // As duas amostras permitem classificação assim que o histórico for confirmado.
  const sample = (domain) => reviewed.questions.filter((question) => question.domain === domain).slice(0, 8);
  const one = sample("1"), two = sample("2");
  const questionIds = [...one, ...two].map(({ id }) => id);
  assert.ok(startPractice(model, { mode: "study", shuffle: false, questionIds }, start));
  const incomplete = one.at(-1);
  for (const [questions, hits] of [[one, 6], [two, 5]]) {
    questions.forEach(({ id, correct, options }, index) => {
      if (id === incomplete.id) return;
      model.current.answers[id] = index < hits ? correct :
        [options.find((option) => !correct.includes(option.id)).id, ...correct.slice(1)];
    });
  }
  assert.ok(finishPractice(model, start + 1000));
  const saved = await f.api(sub, null, { kind: "attempt", action: "import", id: model.current.id,
    operationId: randomUUID(), expectedVersion: 0, data: importPracticeData(model.current) });
  assert.equal(saved.status, 200);

  // As duas abas compartilham o resultado em cache. Só a aba da revisão não consegue consultar a lista.
  const { page: exam, context } = await f.open(sub, route);
  await synced(exam);
  const reader = await context.newPage();
  await reader.route(attemptList, (request) => request.fulfill({ status: 503, json: { error: "history_unavailable" } }));
  await reader.goto(f.origin + "/?" + new URLSearchParams({ simulados: practiceExamPath(reviewed) }));
  await syncStatus(reader).filter({ hasText: "Sincronização indisponível" }).waitFor();
  await action(reader, "open-result", model.current.id).click();
  const openedAt = await reader.evaluate(() => performance.timeOrigin);
  const review = reader.locator(".practice-review");
  const states = () => reader.locator("[data-domain-state]").evaluateAll((nodes) => nodes.map((node) => node.dataset.domainState));
  const highlights = reader.locator(".practice-domain-highlights");
  const checkPending = async () => {
    assert.deepEqual(await reader.locator("[data-domain-state] progress").evaluateAll((bars) =>
      bars.map((bar) => [bar.value, bar.max])), [[6, 8], [5, 8]]);
    assert.deepEqual(await states(), Array(4).fill("measured"));
    assert.equal((await highlights.textContent()).trim(), "");
  };
  const checkSupport = async () => {
    await review.waitFor();
    await reader.locator("[data-learning-plan] a").first().waitFor();
    await reader.locator("[data-learning-domain] a").first().waitFor();
    const item = review.locator(`[data-practice-item="${incomplete.id}"]`);
    if (!await item.evaluate((details) => details.open)) await item.locator(":scope > summary").click();
    await item.locator(".practice-answer-summary").waitFor();
    await item.locator("[data-learning-question] a").first().waitFor();
    await checkPending();
  };
  const counts = reader.locator(".practice-result-details > summary");
  const checkCounts = async () => {
    assert.ok(await counts.evaluate((node) => document.activeElement === node && node.parentElement.open &&
      node.getBoundingClientRect().top >= 0 && node.getBoundingClientRect().bottom <= innerHeight));
  };
  const checkSuspended = async () => {
    await review.waitFor({ state: "detached" });
    await reader.locator("[data-learning-recovery-notice]").filter({ hasText: /exame/ }).waitFor();
    for (const page of [reader, exam])
      assert.equal(await page.locator(".practice-review, .practice-answer-summary, .practice-option-feedback, [data-learning-plan], [data-learning-domain], [data-learning-question]").count(), 0);
    await checkPending();
    await checkCounts();
  };
  await checkSupport();
  await counts.press("Enter");
  await checkCounts();

  await action(exam, "setup").click();
  await exam.locator("#practice-mode-exam").check();
  // A criação pendente já suspende a revisão, sem servir como confirmação da lista.
  const { promise: held, resolve: release } = Promise.withResolvers();
  const creation = exam.waitForRequest((request) => request.method() === "POST" && request.postDataJSON()?.action === "create");
  await exam.route(f.origin + "/learning/clf-c02/progress", async (request) => {
    await held;
    await request.continue();
  }, { times: 1 });
  try {
    await action(exam, "start").click();
    await creation;
    await exam.locator("[data-practice-sync-wait]").waitFor();
    await checkSuspended();
  } finally { release(); }
  await exam.locator("#practice-question-title").waitFor();
  await checkSuspended();

  await action(exam, "request-finish").click();
  await action(exam, "finish").click();
  await cachedResult(exam).waitFor();
  await review.waitFor();
  await checkCounts();
  await checkSupport();

  await reader.unroute(attemptList);
  const restored = reader.waitForResponse((response) => response.ok() && attemptList(new URL(response.url())));
  await reader.locator('[data-action="refresh-learning-sync"]').click();
  await restored;
  await synced(reader);
  assert.deepEqual(await states(), ["meets", "needs_improvement", "not_evaluated", "not_evaluated"]);
  assert.deepEqual(await highlights.locator("strong").allInnerTexts(), ["Pontos fortes", "Para reforçar"]);
  assert.equal(await reader.evaluate(() => performance.timeOrigin), openedAt);
});

test("dois contextos retomam respostas, idioma, ordem e prazo de servidor, inclusive após perda da resposta de criação", async (t) => {
  const f = await learningFixture(t);
  const sub = "practice-resume";
  await f.control({ fault: { mode: "after", remaining: 1, when: { method: "POST", sub, kind: "attempt", action: "create" } } });
  const { page: laptop } = await f.open(sub, route);
  await synced(laptop);
  await action(laptop, "setup").click();
  const initialPrompt = laptop.locator("[data-practice-prompt]");
  await laptop.locator("[data-practice-sync-start]").click();
  await laptop.locator("[data-practice-sync-wait]").waitFor();
  assert.equal(await initialPrompt.count(), 0);
  await initialPrompt.waitFor();
  const first = (await remote(f, sub)).body.items[0];
  assert.equal(first.version, 1);
  assert.ok(sameTimeLimit(first));
  const requests = (await f.control()).requests.filter(({ sub: who, action }) => who === sub && action === "create");
  assert.equal(requests.length, 2);
  assert.equal(requests[0].operationId, requests[1].operationId);

  await laptop.locator('[data-practice-option="A"]').check();
  await action(laptop, "jump", "1").first().click();
  await action(laptop, "flag").click();
  await laptop.locator('[data-practice-display="language"]').click();
  await laptop.locator("#practice-show-time").uncheck();
  await waitFor(async () => {
    const { body } = await remote(f, sub, first.id);
    const { index, timerVisible, contentLanguage, answers, flagged } = body.record.data;
    return index === 1 && !timerVisible && contentLanguage === "en" &&
      answers[first.data.questionIds[0]]?.[0] === "A" && flagged.includes(first.data.questionIds[1]);
  });

  const { page: phone } = await f.open(sub, route);
  await phone.locator(resume(first.id)).click();
  assert.equal(await phone.locator("[data-practice-prompt]").getAttribute("lang"), "en");
  assert.equal(await phone.locator("#practice-clock-region").isHidden(), true);
  assert.equal(await action(phone, "flag").getAttribute("aria-pressed"), "true");
  await action(phone, "jump", "0").first().click();
  assert.equal(await phone.locator('[data-practice-option="A"]').isChecked(), true);
  await synced(phone);

  await f.control({ advance: 91 * 60_000 });
  await phone.locator('[data-action="refresh-learning-sync"]').click();
  await cachedResult(phone).waitFor();
  const closed = (await remote(f, sub, first.id)).body.record;
  assert.equal(closed.data.deadline, first.data.deadline);
  assert.equal(closed.data.completedAt, first.data.deadline);
  assert.equal(closed.data.status, "expired");
  assert.equal(closed.data.result.total, closed.data.questionIds.length);
  assert.equal(closed.data.result.domains.length, 4);
  await laptop.locator('[data-action="refresh-learning-sync"]').click();
  await cachedResult(laptop).waitFor();
});

test("históricos legados de dois aparelhos só são importados após confirmação e as tentativas ativas continuam separadas", async (t) => {
  const f = await learningFixture(t);
  const sub = "practice-legacy";
  const sourceKey = practiceKey(learner(sub).email, bank);
  const desktopSource = legacy({ activeId: "legado-desktop-ativo", completeId: "legado-desktop-final", questionIds: [1, 2], answers: { 1: ["A"] } });
  const mobileSource = legacy({ activeId: "legado-mobile-ativo", completeId: "legado-mobile-final", questionIds: [2, 1], answers: { 2: ["C"] } });
  const reordered = questionById(2, bank).options.map(({ id }) => id).reverse();
  mobileSource.current.optionOrder = { 2: reordered };
  const [desktop, mobile] = await Promise.all([
    f.open(sub, route, { [sourceKey]: desktopSource }),
    f.open(sub, route, { [sourceKey]: mobileSource }),
  ]);
  await Promise.all([synced(desktop.page), synced(mobile.page)]);
  assert.deepEqual((await remote(f, sub)).body.items, []);
  for (const { page } of [desktop, mobile]) {
    await action(page, "request-legacy-import").click();
    await page.getByRole("heading", { name: "Este histórico é seu?" }).waitFor();
    await action(page, "confirm-legacy-import").click();
  }
  await waitFor(async () => (await remote(f, sub)).body.items.length === 4);
  for (const { page } of [desktop, mobile]) await page.locator('[data-action="refresh-learning-sync"]').click();
  await desktop.page.getByRole("heading", { name: "Escolha uma tentativa para continuar" }).waitFor();
  assert.equal(await action(desktop.page, "open-result").count(), 2);
  await desktop.page.locator(resume("legado-mobile-ativo")).click();
  assert.equal(await desktop.page.locator('[data-practice-option="C"]').isChecked(), true);
  assert.equal(await desktop.page.locator('[data-practice-item="2"]').count(), 1);
  assert.deepEqual(await desktop.page.locator('[data-practice-option-id]').evaluateAll((options) =>
    options.map((option) => option.dataset.practiceOptionId)), reordered);
  await action(desktop.page, "home").click();
  await desktop.page.locator(resume("legado-desktop-ativo")).click();
  assert.equal(await desktop.page.locator('[data-practice-option="A"]').isChecked(), true);
  const { body } = await remote(f, sub, "legado-desktop-ativo");
  assert.equal(body.record.data.deadline, desktopSource.current.deadline);
  assert.deepEqual(JSON.parse(await desktop.page.evaluate((key) => localStorage.getItem(key), sourceKey)), desktopSource);
  const before = (await f.control()).requests.filter(({ action }) => action === "import").length;
  await desktop.page.reload();
  await synced(desktop.page);
  assert.equal((await f.control()).requests.filter(({ action }) => action === "import").length, before);
});

test("uma resposta divergente fica no navegador e um patch comprovadamente independente é conciliado", async (t) => {
  const f = await learningFixture(t);
  const sub = "practice-competing";
  const model = freshPractice(bank);
  startPractice(model, { mode: "exam", timeLimitMinutes: null, shuffle: false, questionIds: [2] }, Date.now() - 1000);
  const id = model.current.id;
  const received = await f.api(sub, null, { kind: "attempt", id, action: "import",
    operationId: randomUUID(), expectedVersion: 0, data: importPracticeData(model.current) });
  assert.equal(received.status, 200);
  const [desktop, mobile] = await Promise.all([f.open(sub, route), f.open(sub, route)]);
  await Promise.all([desktop.page.locator(resume(id)).click(), mobile.page.locator(resume(id)).click()]);

  // A marcação de revisão do computador não altera o campo de resposta que o celular ainda vê.
  await action(desktop.page, "flag").click();
  await waitFor(async () => (await remote(f, sub, id)).body.record.data.flagged.length === 1);
  await mobile.page.locator('[data-practice-option="A"]').check();
  await waitFor(async () => {
    const { data, version } = (await remote(f, sub, id)).body.record;
    return version === 3 && data.answers[2]?.[0] === "A" && data.flagged.includes(2);
  });
  await synced(mobile.page);

  // O computador ainda via a resposta vazia. Uma edição dessa mesma questão não pode substituir a mais nova.
  await desktop.page.locator('[data-practice-option="B"]').click();
  const conflict = desktop.page.locator("[data-practice-attempt-conflict]");
  await conflict.waitFor();
  await desktop.page.locator(".practice-focus").waitFor();
  await syncStatus(desktop.page).filter({ hasText: /Conflito/ }).waitFor();
  assert.ok((await desktop.page.locator("#learning-sync-description").boundingBox())?.width > 20);
  assert.ok(await desktop.page.getByText("Revisar alterações em conflito", { exact: true }).isVisible());
  await conflict.locator("summary").click();
  assert.match(await conflict.textContent(), /Neste navegador: B · Sincronizada: A/);
  assert.deepEqual((await remote(f, sub, id)).body.record.data.answers, { 2: ["A"] });
});


test("uma tentativa local pode ser promovida após voltar online com o mesmo prazo e as respostas", async (t) => {
  const f = await learningFixture(t);
  const sub = "practice-local-promotion";
  const { page, context } = await f.open(sub, route);
  await synced(page);
  await context.setOffline(true);
  await waitFor(async () => (await syncStatus(page).textContent())?.trim() === "Sem conexão");
  await action(page, "setup").click();
  await action(page, "start-local").click();
  await page.locator(".practice-focus").waitFor();
  await syncStatus(page).filter({ hasText: /^Sem conexão$/ }).waitFor();
  assert.ok((await page.locator("#learning-sync-description").boundingBox())?.width > 20);
  await page.locator('[data-practice-option="A"]').check();
  const local = await page.evaluate(() => JSON.parse(
    localStorage.getItem(Object.keys(localStorage).find((key) => key.startsWith("avanca.practice-owned.v1."))),
  ));
  assert.ok(local.deadline > local.startedAt);
  assert.deepEqual((await remote(f, sub)).body.items, []);
  await context.setOffline(false);
  await action(page, "sync-local-attempt").click();
  await synced(page);
  const saved = (await remote(f, sub, local.id)).body.record;
  assert.equal(saved.data.deadline, local.deadline);
  assert.deepEqual(saved.data.answers, local.answers);
  const { page: elsewhere } = await f.open(sub, route);
  await elsewhere.locator(resume(local.id)).click();
  assert.equal(await elsewhere.locator('[data-practice-option="A"]').isChecked(), true);
});

test("#328: precedência do exame local ilegível com histórico remoto sincronizado e vazio", async (t) => {
  const fixture = await learningFixture(t);
  const sub = "practice-owned-exam-unreadable";
  const local = freshPractice(bank);
  assert.ok(startPractice(local, { mode: "exam", timeLimitMinutes: practiceExamById(bank).minutes }));
  const attemptId = local.current.id;
  const key = ownedPracticePrefix(sub, bank) + attemptId;
  const training = "?" + new URLSearchParams({ simulados: practiceModePath("clf-c02", "quick", "3") });
  const library = "?" + new URLSearchParams({ biblioteca: "clf-c02/ec2" });
  const root = fixture.origin + "/";
  const { page, context } = await fixture.open(sub, training, { [key]: local.current });
  const continueExam = page.getByRole("link", { name: "Continuar simulado", exact: true });
  await synced(page);
  await continueExam.waitFor();
  assert.equal(await continueExam.getAttribute("data-practice-result"), attemptId);
  assert.deepEqual((await remote(fixture, sub)).body.items, []);

  await page.addInitScript((blockedKey) => {
    const getItem = Storage.prototype.getItem;
    Storage.prototype.getItem = function (name) {
      if (this === localStorage && name === blockedKey) throw new DOMException("Tentativa local ilegível na fixture", "SecurityError");
      return getItem.call(this, name);
    };
  }, key);
  await page.reload();
  await synced(page);
  assert.ok(await page.evaluate((blockedKey) => Object.keys(localStorage).includes(blockedKey), key));
  await page.getByRole("heading", { name: "Treino rápido", exact: true }).waitFor();
  assert.equal(await page.locator('#practice-quick-settings, [data-practice-action="launch-mode"]').count(), 0,
    "sem concluir a leitura local, o acesso direto não configura nem inicia treino");
  await page.locator('[data-practice-quick-wait="unavailable"]').waitFor();
  assert.equal(await continueExam.count(), 0);

  await page.goto(root + library);
  await synced(page);
  const invitation = page.locator("[data-study-guidance][data-learning-quick-domain]");
  await invitation.waitFor({ state: "attached" });
  assert.equal(await invitation.isVisible(), false, "histórico remoto vazio não libera o convite com a tentativa local ilegível");

  await page.evaluate((blockedKey) => localStorage.removeItem(blockedKey), key);
  const recovered = await context.newPage();
  await recovered.goto(root + training);
  await synced(recovered);
  assert.equal(await recovered.evaluate((bankKey) => localStorage.getItem(bankKey), key), null);
  const launch = recovered.getByRole("button", { name: "Iniciar treino", exact: true });
  await launch.waitFor();
  assert.ok(await launch.isEnabled());
});

test("#328: exame local conserva seu prazo com o relógio do servidor adiantado", async (t) => {
  const fixture = await learningFixture(t);
  const sub = "practice-owned-exam-device-clock";
  const local = freshPractice(bank);
  const timeLimitMinutes = practiceExamById(bank).minutes;
  assert.ok(startPractice(local, { mode: "exam", timeLimitMinutes }));
  const { id, deadline } = local.current;
  const key = ownedPracticePrefix(sub, bank) + id;

  await fixture.control({ advance: (timeLimitMinutes + 30) * 60_000 });
  const training = "?" + new URLSearchParams({ simulados: practiceModePath("clf-c02", "quick", "3") });
  const { page } = await fixture.open(sub, training, { [key]: local.current });
  await synced(page);
  const { deviceNow, serverNow } = await page.evaluate(async (subject) => {
    const { learningSession } = await import("/learning-sync.js");
    return { deviceNow: Date.now(), serverNow: learningSession(subject).now() };
  }, sub);
  assert.ok(deviceNow < deadline && deadline < serverNow, "o prazo separa os relógios do dispositivo e da sessão");
  assert.deepEqual((await remote(fixture, sub)).body.items, []);

  const launch = page.getByRole("button", { name: "Iniciar treino", exact: true });
  await page.locator('[data-practice-quick-wait="loading"]').waitFor({ state: "detached" });
  assert.equal(await launch.count(), 0, "o relógio do servidor não encerra a prova que existe só no dispositivo");
  const continueExam = page.getByRole("link", { name: "Continuar simulado", exact: true });
  await continueExam.waitFor();
  assert.equal(await continueExam.getAttribute("data-practice-result"), id);

  await page.evaluate((bankKey) => localStorage.removeItem(bankKey), key);
  await page.reload();
  await synced(page);
  await launch.waitFor();
  assert.ok(await launch.isEnabled());
});

test("renovação e novo login mantêm tentativa, prazo e fila; só o dono reenvia o progresso", { timeout: 40_000 }, async (t) => {
  const f = await learningFixture(t);
  const sub = "attempt-session-owner", other = "attempt-other-owner";
  const model = freshPractice(bank);
  startPractice(model, { mode: "exam", shuffle: false, questionIds: [2, 1] }, Date.now() - 60_000);
  const { id, deadline, questionIds } = model.current;
  const firstQuestion = questionIds[0];
  assert.equal((await f.api(sub, null, { kind: "attempt", id, action: "import", operationId: randomUUID(),
    expectedVersion: 0, data: importPracticeData(model.current) })).status, 200);

  const context = await f.context(sub);
  const page = await context.newPage();
  const config = { apiUrl: f.origin, authDomain: f.origin, userPoolClientId: "fixture-client",
    redirectUri: f.origin + "/", logoutUri: f.origin + "/" + route, scopes: ["openid"], learningSync: true };
  await context.route(f.origin + "/config.json", (request) => request.fulfill({ json: config }));
  let refuse = false, revoked = false, refreshes = 0, loginSubject, nonce;
  const patches = [];
  await context.route(f.origin + "/learning/clf-c02/progress", async (request) => {
    const body = request.request().postDataJSON();
    if (body?.kind !== "attempt" || body.action !== "patch") return request.continue();
    const header = request.request().headers().authorization;
    const [issue, claims] = header.slice("Bearer ".length).split(".");
    const { sub: owner } = JSON.parse(Buffer.from(claims, "base64url").toString());
    patches.push({ operationId: body.operationId, owner, issue, refused: refuse });
    if (!refuse) return request.continue();
    refuse = false;
    await request.fulfill({ status: 401, json: { message: "Unauthorized" } });
  });
  await context.route(f.origin + "/oauth2/authorize?**", (request) => {
    const query = new URL(request.request().url()).searchParams;
    nonce = query.get("nonce");
    const next = new URL(query.get("redirect_uri"));
    next.search = new URLSearchParams({ code: "fixture-code", state: query.get("state") });
    return request.fulfill({ status: 302, headers: { location: next.toString() } });
  });
  await context.route(f.origin + "/oauth2/token", (request) => {
    const body = new URLSearchParams(request.request().postData());
    if (body.get("grant_type") === "refresh_token") {
      assert.equal(body.get("refresh_token"), "owner-refresh");
      refreshes++;
      if (revoked) return request.fulfill({ status: 400, json: { error: "invalid_grant" } });
      return request.fulfill({ json: { access_token: token(sub).replace("fixture.", "renewed."), expires_in: 900 } });
    }
    const encoded = Buffer.from(JSON.stringify({ aud: config.userPoolClientId, nonce, sub: loginSubject })).toString("base64url");
    return request.fulfill({ json: { id_token: "fixture." + encoded + ".fixture", access_token: token(loginSubject),
      expires_in: 900, refresh_token: loginSubject + "-refresh" } });
  });
  await context.route(f.origin + "/logout?**", (request) => request.fulfill({ status: 302, headers: { location: config.logoutUri } }));
  await page.goto(f.origin + "/" + route);
  await page.locator(resume(id)).click();
  await synced(page);
  await page.evaluate(() => {
    const auth = JSON.parse(localStorage.getItem("avanca.session"));
    localStorage.setItem("avanca.session", JSON.stringify({ ...auth, sessionId: "owner-session", refreshToken: "owner-refresh" }));
  });

  refuse = true;
  await page.locator('[data-practice-option="A"]').check();
  await waitFor(async () => (await remote(f, sub, id)).body.record.data.answers[firstQuestion]?.[0] === "A");
  assert.equal(refreshes, 1);
  assert.deepEqual(patches.slice(0, 2), [
    { operationId: patches[0].operationId, owner: sub, issue: "fixture", refused: true },
    { operationId: patches[0].operationId, owner: sub, issue: "renewed", refused: false },
  ]);
  assert.equal(await page.locator('[data-practice-option="A"]').isChecked(), true);
  assert.equal((await remote(f, sub, id)).body.record.data.deadline, deadline);

  refuse = revoked = true;
  await action(page, "flag").click();
  const enter = page.getByRole("button", { name: "Entrar no meu portal" });
  await enter.waitFor();
  const queued = patches.at(-1).operationId;
  const queueKey = "avanca.learning-sync.v1." + sub + ".clf-c02.queue." + queued;
  assert.equal(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)).status, queueKey), "queued");
  assert.equal(await page.evaluate(() => localStorage.getItem("avanca.session")), null);

  loginSubject = other;
  await enter.click();
  await synced(page);
  assert.equal(await page.locator(resume(id)).count(), 0);
  assert.deepEqual((await remote(f, other)).body.items, []);
  assert.equal(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)).status, queueKey), "queued");
  await page.getByRole("button", { name: "Sair da conta" }).click();
  await enter.waitFor();

  loginSubject = sub;
  await enter.click();
  await synced(page);
  await page.locator(resume(id)).click();
  const actual = (await remote(f, sub, id)).body.record;
  assert.equal(actual.data.deadline, deadline);
  assert.deepEqual(actual.data.answers, { [firstQuestion]: ["A"] });
  assert.deepEqual(actual.data.flagged, [firstQuestion]);
  assert.deepEqual(patches.filter(({ operationId }) => operationId === queued).map(({ owner, refused }) => [owner, refused]),
    [[sub, true], [sub, false]]);
  assert.equal(await page.evaluate((key) => localStorage.getItem(key), queueKey), null);
});

test("com a sincronização desativada, um e-mail vinculado a outro sub conserva o histórico antigo isolado", async (t) => {
  const f = await learningFixture(t, { enabled: false });
  const sub = "reassigned-email-owner";
  const email = learner(sub).email;
  const sourceKey = practiceKey(email, bank);
  const old = legacy({ activeId: "original-active", completeId: "original-history", questionIds: [1, 2] });
  const context = await f.context(sub, { [sourceKey]: old });
  await context.addInitScript(({ key }) => localStorage.setItem(key, "original-sub"), {
    key: `avanca.practice-owner.v1.${encodeURIComponent(email)}`,
  });
  const page = await context.newPage();
  await page.goto(f.origin + "/" + route);
  await action(page, "setup").waitFor();
  assert.equal(await action(page, "open-result").count(), 0);
  assert.equal(await page.locator(resume()).count(), 0);
  await action(page, "setup").click();
  await action(page, "start").click();
  assert.equal(await page.locator("[data-practice-prompt]").isVisible(), true);
  const [retained, privateRecord] = await page.evaluate(({ sourceKey, sub, bank }) => [
    JSON.parse(localStorage.getItem(sourceKey)),
    JSON.parse(localStorage.getItem(`avanca.practice-sub.v1.${sub}.${bank}`)),
  ], { sourceKey, sub, bank });
  assert.deepEqual(retained, old);
  assert.notEqual(privateRecord.current.id, old.current.id);
  assert.deepEqual(privateRecord.history, []);
  await page.reload();
  await page.locator(resume()).waitFor();
  assert.equal(await action(page, "open-result").count(), 0);
});

test("uma expiração precoce não é repetida antes do prazo confirmado e pode ser encerrada depois", async (t) => {
  const f = await learningFixture(t);
  const sub = "practice-expiry-clock";
  const model = freshPractice(bank);
  startPractice(model, { mode: "exam", shuffle: false, questionIds: [2] }, Date.now() - 89 * 60_000);
  const id = model.current.id;
  const posted = await f.api(sub, null, { kind: "attempt", id, action: "import",
    operationId: randomUUID(), expectedVersion: 0, data: importPracticeData(model.current) });
  assert.equal(posted.status, 200);
  const context = await f.context(sub);
  const page = await context.newPage();
  await page.clock.install({ time: Date.now() });
  await page.goto(f.origin + "/" + route);
  await page.locator(resume(id)).click();
  await synced(page);
  await page.clock.fastForward(61_000);
  const expiryPosts = async () => (await f.control()).requests.filter(({ action }) => action === "expire");
  await waitFor(async () => (await expiryPosts()).some(({ status }) => status === 409));
  await page.clock.runFor(2_000);
  assert.deepEqual((await expiryPosts()).map(({ status }) => status), [409]);
  await f.control({ advance: 61_000 });
  await page.clock.fastForward(16_000);
  await page.locator('[data-action="refresh-learning-sync"]').click();
  await cachedResult(page).waitFor();
  assert.deepEqual((await expiryPosts()).map(({ status }) => status), [409, 200]);
  assert.equal((await remote(f, sub, id)).body.record.data.completedAt, model.current.deadline);
});

async function examNearDeadline(t, sub) {
  const f = await learningFixture(t);
  const context = await f.context(sub);
  const page = await context.newPage();
  await page.clock.install({ time: Date.now() });
  await page.goto(f.origin + "/" + route);
  await synced(page);
  await action(page, "setup").click();
  await page.locator("#practice-mode-exam").check();
  await page.locator("[data-practice-sync-start]").click();
  await page.locator("[data-practice-prompt]").waitFor();
  const { id, data: { deadline, questionIds } } = (await remote(f, sub)).body.items[0];
  const [first, second] = questionIds;
  const accepted = questionById(first, bank).correct;
  for (const choice of accepted) await page.locator(`[data-practice-option="${choice}"]`).check();
  await action(page, "jump", "1").first().click();
  const confirmation = await waitFor(async () => {
    const { record } = (await remote(f, sub, id)).body;
    return record.data.index === 1 && record.data.answers[first]?.length === accepted.length && record;
  });
  await synced(page);

  await f.control({ advance: 89 * 60_000 });
  await page.locator('[data-action="refresh-learning-sync"]').click();
  await waitFor(() => page.evaluate(async (deadline) => {
    const { learningSession } = await import("/learning-sync.js");
    const left = deadline - learningSession().now();
    return left > 0 && left <= 65_000;
  }, deadline), "O navegador deve confirmar o relógio remoto antes de ficar offline.");
  await synced(page);

  const peer = await f.open(sub, route, {}, { viewport: { width: 390, height: 844 } });
  await synced(peer.page);
  await peer.page.locator(resume(id)).click();
  assert.equal(await peer.page.locator(".practice-question").getAttribute("data-practice-item"), String(second));

  await context.setOffline(true);
  const late = questionById(second, bank).options[0].id;
  await page.locator(`[data-practice-option="${late}"]`).check();
  const pending = () => page.evaluate(async (id) => {
    const { learningSession } = await import("/learning-sync.js");
    return learningSession().pending("attempt", id);
  }, id);
  const rejected = await waitFor(async () => (await pending()).find(({ command }) => command.action === "patch"));
  assert.deepEqual(rejected.command.data.answers, { [second]: [late] });
  return { f, sub, page, context, peer, id, deadline, questionIds, first, second, accepted, late, pending, confirmation };
}

async function reconnectAfterDeadline({ f, page, context, pending }) {
  await f.control({ advance: 65_000 });
  await page.clock.fastForward(65_000);
  await waitFor(async () => (await pending()).some(({ after, command }) => after && command.action === "expire"),
    "A expiração offline deve ficar atrás da alteração ainda pendente.");
  await context.setOffline(false);
  await page.clock.runFor(1500);
}

function readConfirmed(page, id) {
  return page.evaluate(async (id) => {
    const { learningSession } = await import("/learning-sync.js");
    const record = learningSession().record("attempt", id);
    return { version: record.version, answers: record.data.answers };
  }, id);
}

function rejectedAnswer(page, question, choice) {
  return page.locator("[data-practice-attempt-conflict] details").filter({
    has: page.getByText(`Questão ${question} · Neste navegador: ${choice} · Sincronizada: Sem resposta.`, { exact: true }),
  });
}

async function showDivergence(page, question, choice) {
  const row = rejectedAnswer(page, question, choice);
  await row.waitFor({ state: "attached" });
  const summary = row.locator("summary");
  if (!(await row.evaluate((entry) => entry.open))) await summary.click();
  await row.getByText(`Questão ${question} · Neste navegador: ${choice} · Sincronizada: Sem resposta.`, { exact: true }).waitFor();
  return row;
}

test("expiração após resposta offline rejeitada consolida o exame e preserva a divergência após recarregar", { timeout: 40_000 }, async (t) => {
  const s = await examNearDeadline(t, "practice-offline-expiry");
  const { f, sub, page, peer, id, deadline, questionIds, first, second, accepted, late, pending, confirmation } = s;
  const reconnectTrace = [];
  page.on("response", (response) => {
    const url = new URL(response.url());
    if (url.pathname !== "/learning/clf-c02/progress") return;
    const request = response.request();
    if (request.method() === "GET" && url.searchParams.get("id") === id) {
      reconnectTrace.push({ action: "read", status: response.status() });
    } else if (request.method() === "POST") {
      const { id: target, action, data, expectedVersion } = request.postDataJSON();
      if (target === id) reconnectTrace.push({ action, status: response.status(), data, expectedVersion });
    }
  });
  const confirmedBeforeReconnect = await readConfirmed(page, id);
  assert.deepEqual(confirmedBeforeReconnect, { version: confirmation.version, answers: { [first]: accepted } });
  await reconnectAfterDeadline(s);

  const attempt = await waitFor(async () => {
    const { record } = (await remote(f, sub, id)).body;
    return record.data.status === "expired" && record;
  }, "O backend deve encerrar sem resolver manualmente o conflito de resposta.");
  assert.equal(attempt.data.deadline, deadline);
  assert.equal(attempt.data.completedAt, deadline);
  assert.deepEqual(attempt.data.answers, { [first]: accepted });
  assert.deepEqual(attempt.data.questionIds, questionIds);
  assert.equal(attempt.data.result.correct, 1);
  assert.equal(attempt.data.result.answered, 1);
  assert.equal(attempt.data.result.unanswered, questionIds.length - 1);
  assert.equal(attempt.data.result.total, questionIds.length);
  assert.equal(attempt.version, confirmation.version + 1);
  await cachedResult(page).waitFor();

  const patchIndex = reconnectTrace.findIndex(({ action, status }) => action === "patch" && status === 409);
  const expireIndex = reconnectTrace.findIndex(({ action }) => action === "expire");
  assert.ok(patchIndex >= 0 && expireIndex > patchIndex);
  assert.ok(reconnectTrace.slice(patchIndex + 1, expireIndex).some(({ action, status }) => action === "read" && status === 200));
  assert.deepEqual(reconnectTrace[expireIndex], { action: "expire", status: 200, data: {}, expectedVersion: confirmation.version });

  const conflicts = await pending();
  assert.deepEqual(conflicts.map(({ command, status, reason }) => [command.action, status, reason]),
    [["patch", "conflict", "attempt_expired"]]);
  assert.deepEqual(conflicts[0].command.data.answers, { [second]: [late] });
  const divergence = await showDivergence(page, second, late);

  await peer.page.locator('[data-action="refresh-learning-sync"]').click();
  await cachedResult(peer.page).waitFor();
  assert.equal(await peer.page.locator("[data-practice-attempt-conflict]").count(), 0);

  if (process.env.PRACTICE_RECONNECT_EVIDENCE) {
    await divergence.screenshot({ path: process.env.PRACTICE_RECONNECT_EVIDENCE, animations: "disabled" });
  }
  await page.reload();
  await showDivergence(page, second, late);
  await action(page, "open-result", id).click();
  await cachedResult(page).waitFor();
  assert.equal(await page.locator(resume(id)).count(), 0);
  assert.deepEqual(await readConfirmed(page, id), { version: attempt.version, answers: { [first]: accepted } });
  assert.deepEqual((await remote(f, sub, id)).body.record, attempt);
  const operations = (await f.control()).requests.filter(({ method, action }) => method === "POST" && action === "expire");
  assert.deepEqual(operations.map(({ status }) => status), [200]);
});

test("reconexão conserva a conclusão confirmada no outro contexto e a resposta offline divergente", { timeout: 40_000 }, async (t) => {
  const s = await examNearDeadline(t, "practice-expiry-already-completed");
  const { f, sub, page, peer, id, deadline, first, second, accepted, late } = s;
  await action(peer.page, "request-finish").click();
  await action(peer.page, "finish").click();
  await cachedResult(peer.page).waitFor();
  const completed = (await remote(f, sub, id)).body.record;
  assert.equal(completed.data.status, "completed");
  assert.equal(completed.data.deadline, deadline);
  assert.ok(completed.data.completedAt < deadline);

  await reconnectAfterDeadline(s);
  await cachedResult(page).waitFor();
  await showDivergence(page, second, late);
  await page.reload();
  await showDivergence(page, second, late);
  assert.equal(await page.locator(resume(id)).count(), 0);
  assert.deepEqual(completed.data.answers, { [first]: accepted });
  assert.deepEqual((await remote(f, sub, id)).body.record, completed);
  assert.equal((await f.control()).requests.filter(({ method, action }) => method === "POST" && action === "expire").length, 0);
});

test("V3: o guia e o aviso editorial aguardam a leitura e ficam ocultos durante o exame remoto", { timeout: 40_000 }, async (t) => {
  const f = await learningFixture(t);
  const sub = "assessment-excellence-remote-exam";
  const quickPath = "?" + new URLSearchParams({ simulados: practiceModePath("clf-c02", "quick") });
  const { page } = await f.open(sub, quickPath);
  await synced(page);
  await page.locator("[data-practice-preparation]").waitFor();
  await page.getByRole("combobox", { name: "Modo", exact: true }).selectOption("exam");
  await page.getByRole("button", { name: "Iniciar treino", exact: true }).click();
  await page.getByRole("heading", { name: "Questão 1 de 10", exact: true }).waitFor();
  assert.equal(await page.locator("[data-practice-preparation]").count(), 0);

  const context = await f.context(sub);
  const reader = await context.newPage();
  const guide = reader.getByRole("region", { name: "Como funciona o exame CLF-C02" });
  const tips = guide.locator(".practice-study-guide");
  const preparation = reader.locator("[data-practice-preparation]");
  const { promise: held, resolve: release } = Promise.withResolvers();
  const request = reader.waitForRequest((request) => attemptList(new URL(request.url())));
  await reader.route(attemptList, async (intercepted) => { await held; await intercepted.continue(); }, { times: 1 });
  try {
    await reader.goto(f.origin + "/?simulados=clf-c02");
    await request;
    await guide.waitFor();
    assert.equal(await tips.count(), 0);
    assert.equal(await preparation.count(), 0);
  } finally { release(); }
  await reader.getByRole("region", { name: "Em andamento" }).waitFor();
  assert.equal(await tips.count(), 0);
  assert.equal(await preparation.count(), 0);

  const other = practiceExamById("clf-c02-easy-01-v1");
  await reader.goto(f.origin + "/?" + new URLSearchParams({ simulados: practiceExamPath(other) }));
  await synced(reader);
  await action(reader, "setup").click();
  await reader.getByRole("heading", { name: "Escolha seu modo de teste" }).waitFor();
  assert.equal(await preparation.count(), 0);
  await action(page, "request-finish").click();
  await action(page, "finish").click();
  await cachedResult(page).waitFor();
  await reader.goto(f.origin + "/?simulados=clf-c02");
  await tips.waitFor();
  await preparation.waitFor();
  assert.equal(await tips.locator("li").count(), 6);
});

test("SIM-01: a configuração aberta durante a carga recebe o aviso sem perder tempo ou foco", { timeout: 40_000 }, async (t) => {
  const f = await learningFixture(t);
  const context = await f.context("assessment-clarity-setup-loading");
  const page = await context.newPage();
  const { promise: held, resolve: release } = Promise.withResolvers();
  const request = page.waitForRequest((entry) => attemptList(new URL(entry.url())));
  await page.route(attemptList, async (intercepted) => { await held; await intercepted.continue(); }, { times: 1 });
  const preparation = page.locator("[data-practice-preparation]");
  const extendedTime = page.locator("#practice-time-135");
  try {
    await page.goto(f.origin + "/" + route);
    await request;
    await action(page, "setup").click();
    await page.getByRole("switch", { name: "Estender tempo" }).check();
    await extendedTime.check();
    await extendedTime.focus();
    assert.equal(await preparation.count(), 0);
  } finally { release(); }
  await preparation.waitFor();
  assert.ok(await extendedTime.isChecked());
  assert.ok(await extendedTime.evaluate((node) => node === document.activeElement));
});
