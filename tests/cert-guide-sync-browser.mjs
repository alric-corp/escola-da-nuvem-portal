// #168 / QA-168-01: com a sincronização de aprendizagem ativa (servidor Moto local), o Guia da certificação e o atalho
// da Jornada esperam o histórico de tentativas confirmado. Com a leitura retida, nada do guia aparece; depois dela, a
// prova ativa oferece só a retomada e a conta sem prova abre o guia. Leitura indisponível é informada. Dados sintéticos.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { learningFixture } from "./fixtures/learning-browser.mjs";
import { practiceExamsFor } from "../frontend/practice-content.js";
import { practiceExamPath, practiceGuidePath } from "../frontend/practice-navigation.js";
import { freshPractice, startPractice } from "../frontend/practice.js";
import { importPracticeData } from "../frontend/practice-sync.js";

const guideRoute = practiceGuidePath("clf-c02");
const voucherLink = "?" + new URLSearchParams({ simulados: guideRoute }) + "#guia-scheduling-voucher";
const attemptList = (url) => url.pathname === "/learning/clf-c02/progress" &&
  url.searchParams.get("kind") === "attempt" && !url.searchParams.has("id");
const guideHeading = (page) => page.getByRole("heading", { name: "Guia da certificação", level: 1, exact: true });
const journeyHeading = (page) => page.getByRole("heading", { name: "Minha jornada de estudos", level: 1 });
const guideShortcut = (page) => page.getByRole("link", { name: /Guia da certificação: prova, agendamento/ });
const guideContent = (page) => page.locator(".cert-guide, [data-guide-quiz], [data-guide-checklist]").count();

async function seedExam(fixture, subject) {
  const [exam] = practiceExamsFor("clf-c02", "easy");
  const model = freshPractice(exam.id);
  assert.equal(startPractice(model, { mode: "exam" }, Date.now() - 60_000), true);
  const payload = { kind: "attempt", id: model.current.id, action: "import", operationId: randomUUID(),
    expectedVersion: 0, data: importPracticeData(model.current) };
  assert.equal((await fixture.api(subject, null, payload)).status, 200);
  return { exam, attempt: model.current };
}

// Abre a página com o GET da lista de tentativas retido até `release()`. `errors` recebe exceções da página.
async function heldPage(fixture, subject, suffix, errors) {
  const context = await fixture.context(subject);
  const page = await context.newPage();
  page.on("pageerror", (error) => errors.push(error.message));
  const { promise: held, resolve: release } = Promise.withResolvers();
  await page.route(attemptList, async (route) => { await held; await route.continue(); }, { times: 1 });
  await Promise.all([
    page.waitForRequest((request) => request.method() === "GET" && attemptList(new URL(request.url()))),
    page.goto(fixture.origin + "/" + suffix),
  ]);
  return { page, release };
}

test("QA-168-01: prova ativa com histórico retido — guia e atalho só depois da leitura, que oferece a retomada", async (t) => {
  const fixture = await learningFixture(t);
  const subject = "guide-held-exam", errors = [];
  t.after(() => assert.deepEqual(errors, []));
  const { exam, attempt } = await seedExam(fixture, subject);

  const direct = await heldPage(fixture, subject, voucherLink, errors);
  const journey = await heldPage(fixture, subject, "?jornada=clf-c02", errors);
  try {
    await guideHeading(direct.page).waitFor();
    await direct.page.locator('[data-practice-guide-wait="loading"]').waitFor();
    assert.equal(await guideContent(direct.page), 0, "URL direta: nada do guia antes da leitura");
    await journeyHeading(journey.page).waitFor();
    assert.equal(await guideShortcut(journey.page).count(), 0, "Jornada: sem atalho antes da leitura");
    assert.equal(await journey.page.locator("[data-study-guide-wait]").count(), 0, "carregando não é indisponível");
    // A janela de leitura retida dura alguns ciclos de renderização sem expor o guia.
    await direct.page.waitForTimeout(300);
    assert.equal(await guideContent(direct.page), 0);
    assert.equal(await guideShortcut(journey.page).count(), 0);
  } finally { direct.release(); journey.release(); }

  await direct.page.getByRole("heading", { name: "Simulado em andamento", exact: true }).waitFor();
  assert.equal(await guideContent(direct.page), 0, "nenhum conteúdo do guia durante a avaliação");
  assert.equal(await direct.page.locator("[data-practice-guide-wait]").count(), 0);
  const resume = direct.page.getByRole("link", { name: "Continuar simulado", exact: true });
  assert.equal(await resume.getAttribute("data-practice-result"), attempt.id);
  assert.equal(new URL(await resume.getAttribute("href"), fixture.origin).searchParams.get("simulados"), practiceExamPath(exam));
  await journey.page.getByRole("region", { name: "O que estudar hoje" }).waitFor();
  assert.equal(await guideShortcut(journey.page).count(), 0, "Jornada: sem atalho durante a avaliação");
});

test("QA-168-01: conta sem prova com histórico retido — o guia abre e o atalho aparece depois da leitura", async (t) => {
  const fixture = await learningFixture(t);
  const subject = "guide-held-free", errors = [];
  t.after(() => assert.deepEqual(errors, []));

  const direct = await heldPage(fixture, subject, voucherLink, errors);
  const journey = await heldPage(fixture, subject, "?jornada=clf-c02", errors);
  try {
    await direct.page.locator('[data-practice-guide-wait="loading"]').waitFor();
    assert.equal(await guideContent(direct.page), 0);
    await journeyHeading(journey.page).waitFor();
    assert.equal(await guideShortcut(journey.page).count(), 0);
  } finally { direct.release(); journey.release(); }

  await direct.page.locator(".cert-guide").waitFor();
  await direct.page.locator("#guia-scheduling-voucher > details > summary:focus").waitFor();
  assert.ok(await direct.page.locator("#guia-scheduling-voucher .cert-guide-section-body").isVisible());
  assert.equal(await direct.page.locator("[data-guide-quiz]").count(), 2, "exemplos montados depois da leitura");
  assert.equal(await direct.page.locator("[data-practice-guide-wait]").count(), 0);
  await guideShortcut(journey.page).click();
  await guideHeading(journey.page).waitFor();
  await journey.page.locator(".cert-guide").waitFor();
});

test("QA-168-01: histórico de tentativas indisponível — guia e Jornada informam, sem mostrar o guia", async (t) => {
  const fixture = await learningFixture(t);
  const subject = "guide-unavailable", errors = [];
  t.after(() => assert.deepEqual(errors, []));
  await seedExam(fixture, subject);
  const context = await fixture.context(subject);
  await context.route((url) => attemptList(url),
    (route) => route.fulfill({ status: 503, json: { error: "fixture indisponível" } }));
  const page = await context.newPage();
  page.on("pageerror", (error) => errors.push(error.message));

  await page.goto(fixture.origin + "/" + voucherLink);
  const notice = page.locator('[data-practice-guide-wait="unavailable"]');
  await notice.waitFor();
  assert.equal(await notice.getAttribute("role"), "status");
  assert.match(await notice.innerText(), /Não foi possível confirmar se há um simulado em andamento/);
  assert.equal(await guideContent(page), 0);

  await page.goto(fixture.origin + "/?jornada=clf-c02");
  await page.locator("[data-study-guide-wait]").waitFor();
  assert.equal(await guideShortcut(page).count(), 0);
});
