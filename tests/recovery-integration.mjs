// Integração da trilha de recuperação (#165, parte D): rotas reais, exame ativo, progresso só de registros existentes,
// e a garantia de que nenhuma fixture sintética chega ao bundle nem é ativada por URL, query ou localStorage.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";
import { awsLibraryHref } from "../frontend/aws-library-navigation.js";
import { syntheticPlans } from "./fixtures/recovery-synthetic-plans.mjs";

// practiceHref e awsLibraryHref leem location; o módulo da página é importado depois de defini-lo.
globalThis.location = new URL("http://localhost/");
const { recoveryHref, recoveryPanel, recoveryProgress } = await import("../frontend/pages/study-journey.js");

const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
const build = read("scripts/build_frontend.py");
const stepsOf = (plan) => plan.topics.flatMap((topic) => topic.steps);
const href = (value) => { try { return recoveryHref(value); } catch { return "erro"; } };

test("sem fonte autorizada o cartão não é montado", () => {
  assert.equal(recoveryPanel(undefined, { contents: {}, exams: { active: [] } }), "");
  assert.equal(recoveryPanel({ planId: "plan-x" }, { contents: {}, exams: { active: [] } }), "");
});

test("nenhum código de produção referencia fixtures nem lê a trilha de URL, query ou storage", () => {
  const forbidden = /recovery-synthetic|fixtures\/|syntheticPlans|recovery_private_plans/;
  for (const file of ["handlers/study-journey.js", "pages/study-journey.js", "app.js", "recovery-contract.js", "recovery-content.js", "recovery-track.js"]) {
    assert.doesNotMatch(read(`frontend/${file}`), forbidden, file);
  }
  assert.doesNotMatch(build, forbidden);
  const handler = read("frontend/handlers/study-journey.js");
  assert.doesNotMatch(handler, /recoveryPlan|recoveryContents/, "o handler não tem fonte de plano nesta fatia");
  assert.doesNotMatch(read("frontend/pages/study-journey.js"), /(localStorage|sessionStorage|searchParams|location\.)[^\n]*recovery|recovery[^\n]*(localStorage|sessionStorage|searchParams)/i);
  const files = [...build.matchAll(/"((?:[\w.-]+\/)*[\w.-]+\.(?:js|css|json|mjs))"/g)].map(([, name]) => name);
  for (const name of ["recovery-contract.js", "recovery-content.js", "recovery-track.js", "recovery-track.css"]) assert.ok(files.includes(name), name);
  assert.ok(!files.some((name) => /recovery.*(fixture|synthetic|private)/.test(name) || name.startsWith("tests/")));
});

test("o bundle não contém nenhum identificador de plano sintético", () => {
  const ids = syntheticPlans.map(({ planId }) => planId);
  for (const file of readdirSync(new URL("../frontend", import.meta.url), { recursive: true })) {
    if (!/\.(js|css|html|json)$/.test(file) || file.startsWith("dist") || file.startsWith("node_modules")) continue;
    const text = read(`frontend/${file}`);
    for (const id of ids) assert.ok(!text.includes(id), `${file} contém ${id}`);
  }
});

test("resolveHref usa as rotas reais e não inventa link", () => {
  const read1 = href({ kind: "read", ref: "f:responsabilidade-compartilhada" });
  assert.match(read1, /biblioteca=/);
  assert.equal(read1, awsLibraryHref("clf-c02/fundamentos/responsabilidade-compartilhada"));
  assert.match(href({ kind: "flashcards", ref: "f:responsabilidade-compartilhada" }), /flashcards/);
  assert.match(href({ kind: "challenge", ref: "clf-armazenamento-custos" }), /biblioteca=/);
  assert.match(href({ kind: "training", ref: "clf-c02/treino-rapido" }), /simulados=clf-c02(%2F|\/)treino-rapido/);
  for (const bad of [{ kind: "read", ref: "s:inexistente" }, { kind: "challenge", ref: "clf-inventado" }, { kind: "training", ref: "clf-c02/outra" }, { kind: "x", ref: "s:s3" }]) {
    assert.equal(href(bad), null);
  }
  const all = syntheticPlans.flatMap(stepsOf).filter(({ ref }) => ref !== null);
  for (const step of all) assert.match(recoveryHref(step), /^\S*\?(biblioteca|simulados)=|[?&](biblioteca|simulados)=/, JSON.stringify(step));
});

test("progresso vem só de leituras concluídas existentes e a evidência fica sem dados", () => {
  const [plan] = syntheticPlans;
  const ref = plan.topics[0].steps[0].ref;
  const none = recoveryProgress(plan, {});
  assert.deepEqual(none, { studyProgress: { doneSteps: [] }, reassessmentEvidence: null });
  const some = recoveryProgress(plan, { [ref]: { studied: true }, "s:fora-do-plano": { studied: true } });
  assert.deepEqual(some.studyProgress.doneSteps, [`${plan.topics[0].topicId}:0`]);
  assert.equal(recoveryProgress(plan, { [ref]: { studied: false } }).studyProgress.doneSteps.length, 0);
  const html = recoveryPanel(plan, { contents: { [ref]: { studied: true } }, exams: { active: [] } });
  const trackable = plan.topics.flatMap((t) => t.steps).filter(({ kind, ref }) => ["read", "compare"].includes(kind) && ref !== null).length;
  assert.match(html, new RegExp(`1 de ${trackable} leituras e comparações estudadas`));
  assert.match(html, /Flashcards, desafios e treinos ainda não entram/);
  assert.doesNotMatch(html, /Leituras e comparações concluídas/);
  assert.match(html, /data-recovery-evidence[\s\S]*Sem dados/);
});

test("exame em andamento pausa a trilha e só oferece o retorno", () => {
  const exams = { active: [{ mode: "study", path: "clf-c02/treino-rapido" }, { mode: "exam", path: "clf-c02/basico/simulado-1" }] };
  const html = recoveryPanel(syntheticPlans[0], { contents: {}, exams });
  assert.match(html, /data-recovery-return="clf-c02\/basico\/simulado-1"/);
  assert.doesNotMatch(html, /data-recovery-step|data-recovery-topic|biblioteca=/);
  const study = recoveryPanel(syntheticPlans[0], { contents: {}, exams: { active: [{ mode: "study", path: "clf-c02/treino-rapido" }] } });
  assert.match(study, /data-recovery-step/);
});

test("troca de conta: renderização é função pura, sem estado entre planos", () => {
  const exams = { active: [] };
  const a = recoveryPanel(syntheticPlans[0], { contents: {}, exams });
  const b = recoveryPanel(syntheticPlans[1], { contents: {}, exams });
  const none = recoveryPanel(undefined, { contents: {}, exams });
  assert.notEqual(a, b);
  assert.ok(!b.includes(syntheticPlans[0].planId));
  assert.ok(!b.includes(`data-recovery-topic="${syntheticPlans[0].topics[0].topicId}"`) || syntheticPlans[1].topics.some(({ topicId }) => topicId === syntheticPlans[0].topics[0].topicId));
  assert.equal(none, "");
  assert.equal(recoveryPanel(syntheticPlans[0], { contents: {}, exams }), a);
});

test("títulos legíveis aparecem no lugar do slug quando o recurso existe", () => {
  const html = recoveryPanel(syntheticPlans[0], { contents: {}, exams: { active: [] } });
  assert.doesNotMatch(html, /<span class="recovery-ref">[sfc]:/);
});

test("leitura só conta quando a versão registrada é a atual (se houver versão)", () => {
  const [plan] = syntheticPlans;
  const ref = plan.topics[0].steps[0].ref;
  const key = `${plan.topics[0].topicId}:0`;
  const done = (contents, versions) => recoveryProgress(plan, contents, versions).studyProgress.doneSteps.includes(key);
  assert.equal(done({ [ref]: { studied: true, studiedVersion: "v1" } }, { [ref]: "v1" }), true);
  assert.equal(done({ [ref]: { studied: true, studiedVersion: "v1" } }, { [ref]: "v2" }), false);
  assert.equal(done({ [ref]: { studied: true } }, { [ref]: "v2" }), false);
  assert.equal(done({ [ref]: { studied: true } }, {}), true, "sem versão atual, vale o registro");
});

test("o frontend/dist gerado não contém identificadores nem textos de planos sintéticos", () => {
  const dist = new URL("../frontend/dist/", import.meta.url);
  let files;
  try { files = readdirSync(dist, { recursive: true }); } catch { return; } // sem build local; a CI roda o build antes
  const markers = [...syntheticPlans.map(({ planId }) => planId), "Perfil sintético", "recovery_private_plans", "recovery-synthetic"];
  for (const file of files) {
    if (!/\.(js|css|html|json|mjs)$/.test(file)) continue;
    const text = readFileSync(new URL(file, dist), "utf8");
    for (const marker of markers) assert.ok(!text.includes(marker), `${file} contém ${marker}`);
  }
});
