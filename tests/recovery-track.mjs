import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { recoveryStepKey, renderRecoveryTrack } from "../frontend/recovery-track.js";

// Somente IDs sintéticos.
const plan = () => ({
  schemaVersion: 1,
  certification: "clf-c02",
  planId: "plan-synthetic-01",
  revision: 3,
  topics: [
    {
      topicId: "topic-a", title: "Tema sintético A", reason: "Reforçar a decisão entre dois serviços.", estimateMinutes: 30,
      steps: [
        { kind: "read", ref: "s:ec2", gap: null },
        { kind: "challenge", ref: null, gap: { code: "no-challenge" } },
        { kind: "training", ref: "clf-c02/treino-rapido", gap: null },
      ],
    },
    {
      topicId: "topic-b", title: "Tema sintético B", reason: "Revisar custos.", estimateMinutes: 20,
      steps: [{ kind: "flashcards", ref: "f:well-architected", gap: null }],
    },
  ],
});
const resolveHref = ({ kind, ref }) => (kind === "training" ? `?simulados=${ref}` : `#/biblioteca/${ref.replace(":", "-")}`);

test("fonte ausente ou plano inválido não renderiza", () => {
  assert.equal(renderRecoveryTrack(), "");
  assert.equal(renderRecoveryTrack({}), "");
  assert.equal(renderRecoveryTrack({ plan: null }), "");
  assert.equal(renderRecoveryTrack({ plan: { ...plan(), schemaVersion: 2 } }), "");
  assert.equal(renderRecoveryTrack({ plan: { ...plan(), email: "x" } }), "");
  const broken = plan(); broken.topics[0].steps[0].ref = "javascript:alert(1)";
  assert.equal(renderRecoveryTrack({ plan: broken }), "");
});

test("plano válido: tópicos em ordem, motivo, estimativa, próxima ação e links", () => {
  const html = renderRecoveryTrack({ plan: plan(), resolveHref });
  assert.match(html, /<h2 id="recovery-track-title">Minha trilha de recuperação<\/h2>/u);
  assert.ok(html.indexOf("Tema sintético A") < html.indexOf("Tema sintético B"));
  assert.match(html, /Reforçar a decisão entre dois serviços\./u);
  assert.match(html, /Tempo indicativo: 30 min/u);
  assert.match(html, /data-recovery-step="topic-a:0"[^>]*data-state="next"/u);
  assert.match(html, /<a class="recovery-link" href="#\/biblioteca\/s-ec2" aria-label="Ler: s:ec2, tema Tema sintético A" data-recovery-ref="s:ec2">/u);
  assert.match(html, /href="\?simulados=clf-c02\/treino-rapido"/u);
  assert.match(html, /data-recovery-plan="plan-synthetic-01" data-recovery-revision="3"/u);
  assert.equal((html.match(/data-state="next"/gu) ?? []).length, 1);
});

test("sem resolveHref só o treino ganha href; os demais ficam sem link", () => {
  const html = renderRecoveryTrack({ plan: plan() });
  assert.match(html, /href="\?simulados=clf-c02%2Ftreino-rapido"/u);
  assert.doesNotMatch(html, /<a [^>]*data-recovery-ref="s:ec2"/u);
  assert.match(html, /<span class="recovery-link" data-recovery-ref="s:ec2">/u);
});

test("href perigoso devolvido pelo resolvedor é descartado", () => {
  const html = renderRecoveryTrack({ plan: plan(), resolveHref: () => "javascript:alert(1)" });
  assert.doesNotMatch(html, /javascript:/iu);
});

test("lacuna aparece como texto fixo, sem link e sem virar próxima ação", () => {
  const html = renderRecoveryTrack({ plan: plan(), resolveHref });
  const gap = html.match(/<li [^>]*data-recovery-gap="no-challenge">.*?<\/li>/su)[0];
  assert.match(gap, /Ainda não há desafio para este tema\./u);
  assert.doesNotMatch(gap, /<a |href=/u);
  assert.doesNotMatch(gap, /data-state="next"/u);
  const done = { studyProgress: { doneSteps: [recoveryStepKey("topic-a", 0)] } };
  assert.match(renderRecoveryTrack({ plan: plan(), progress: done, resolveHref }), /data-recovery-step="topic-a:2"[^>]*data-state="next"/u);
});

test("exame ativo mostra só o retorno à tentativa", () => {
  const html = renderRecoveryTrack({ plan: plan(), activeAttempt: { path: "clf-c02/basico/simulado-1" }, resolveHref });
  assert.match(html, /data-recovery-return="clf-c02\/basico\/simulado-1"/u);
  assert.match(html, /Voltar à tentativa em andamento/u);
  assert.match(html, /role="status"/u);
  assert.doesNotMatch(html, /data-recovery-step=|data-recovery-ref=|Tema sintético/u);
  const bad = renderRecoveryTrack({ plan: plan(), activeAttempt: { path: "http://x/y" }, resolveHref });
  assert.doesNotMatch(bad, /<a |href=|data-recovery-step=/u);
  assert.match(bad, /tentativa em andamento/u);
});

test("estudo concluído não infere domínio nem nota", () => {
  // topic-a:2 (treino) e topic-b:0 (flashcards) não têm registro: não entram na contagem nem a inflam.
  const all = ["topic-a:0", "topic-a:1", "topic-a:2", "topic-b:0"];
  const html = renderRecoveryTrack({ plan: plan(), progress: { studyProgress: { doneSteps: all } }, resolveHref });
  assert.match(html, /1 de 1 leituras e comparações estudadas/u);
  assert.match(html, /Flashcards, desafios e treinos ainda não entram nesta contagem\./u);
  assert.match(html, /Isso não conclui a trilha nem mede domínio do tema\./u);
  assert.doesNotMatch(html, /Passos de estudo concluídos|trilha concluída/u);
  assert.match(html, /data-recovery-step="topic-a:2"[^>]*data-state="next"/u, "passos sem registro continuam como próxima ação");
  assert.doesNotMatch(html, /%|nota|aprovad|dominad|acertos?\b/iu);
});

test("estudo e evidência de reavaliação ficam em seções separadas, com 'Sem dados' por padrão", () => {
  const html = renderRecoveryTrack({ plan: plan(), resolveHref });
  const study = html.match(/<section class="recovery-study".*?<\/section>/su)[0];
  const evidence = html.match(/<section class="recovery-evidence".*?<\/section>/su)[0];
  assert.match(evidence, /Sem dados/u);
  assert.doesNotMatch(study, /Sem dados|reavalia/iu);
  assert.doesNotMatch(evidence, /estudados/u);
  const withEvidence = renderRecoveryTrack({ plan: plan(), progress: { reassessmentEvidence: { attempts: 2, score: 90 } }, resolveHref });
  assert.match(withEvidence, /2 reavaliação\(ões\) registrada\(s\)/u);
  assert.doesNotMatch(withEvidence, /90/u);
  assert.match(renderRecoveryTrack({ plan: plan(), progress: { reassessmentEvidence: { attempts: -1 } } }), /Sem dados/u);
});

test("progresso com chaves desconhecidas é ignorado e não altera o plano", () => {
  const html = renderRecoveryTrack({ plan: plan(), progress: { studyProgress: { doneSteps: [5, null, "x:9"] } } });
  assert.match(html, /0 de 1 leituras e comparações estudadas/u);
});

test("sem campos pessoais: só campos do contrato chegam à saída", () => {
  const html = renderRecoveryTrack({
    plan: plan(), resolveHref,
    progress: { studyProgress: { doneSteps: [] }, name: "Nome Sintético", email: "x@exemplo.test", sub: "sub-sintetico", score: 77 },
  });
  assert.doesNotMatch(html, /Nome Sintético|exemplo\.test|sub-sintetico|77/u);
  assert.doesNotMatch(html, /\son[a-z]+=|<script|style=/iu);
});

test("escapa HTML mesmo se o resolvedor devolver aspas", () => {
  const html = renderRecoveryTrack({ plan: plan(), resolveHref: () => '#x" onclick="y' });
  assert.doesNotMatch(html, /onclick="y/u);
});

test("não lê nem escreve storage ou rede", () => {
  const trap = new Proxy({}, { get() { throw new Error("acesso proibido"); }, set() { throw new Error("acesso proibido"); } });
  const saved = Object.getOwnPropertyDescriptors(globalThis);
  for (const name of ["localStorage", "sessionStorage", "indexedDB", "document"]) Object.defineProperty(globalThis, name, { value: trap, configurable: true });
  const fetchSaved = globalThis.fetch;
  globalThis.fetch = () => { throw new Error("rede proibida"); };
  try {
    assert.ok(renderRecoveryTrack({ plan: plan(), resolveHref }).length > 0);
  } finally {
    for (const name of ["localStorage", "sessionStorage", "indexedDB", "document"]) {
      if (saved[name]) Object.defineProperty(globalThis, name, saved[name]); else delete globalThis[name];
    }
    globalThis.fetch = fetchSaved;
  }
  const source = readFileSync(new URL("../frontend/recovery-track.js", import.meta.url), "utf8");
  assert.doesNotMatch(source, /localStorage|sessionStorage|indexedDB|fetch\(|XMLHttpRequest|document\.|location\./u);
});

test("CSS usa só variáveis de tema, sem cores fixas", () => {
  const css = readFileSync(new URL("../frontend/recovery-track.css", import.meta.url), "utf8");
  assert.doesNotMatch(css.replace(/\/\*.*?\*\//gsu, ""), /#[0-9a-f]{3,8}\b|rgb\(|hsl\(/iu);
  assert.match(css, /var\(--color-action\)/u);
});

test("lacuna sem treino por tema mantém o link do treino geral e o aviso", () => {
  const withTraining = plan();
  withTraining.topics[0].steps.push({ kind: "training", ref: "clf-c02/treino-rapido", gap: { code: "no-theme-filter" } });
  const html = renderRecoveryTrack({ plan: withTraining });
  const item = html.match(/<li [^>]*data-recovery-gap="no-theme-filter">.*?<\/li>/su)[0];
  assert.match(item, /href="\?simulados=clf-c02%2Ftreino-rapido"/u);
  assert.match(item, /Ainda não há treino filtrado por este tema\./u);
});

test("hierarquia de títulos, alvos de toque e nome acessível por tópico", () => {
  const html = renderRecoveryTrack({ plan: plan(), resolveHref });
  const order = [...html.matchAll(/<h([234])[ >]/gu)].map(([, level]) => level).join("");
  assert.equal(order, "233344", "h2, h3 progresso, h3 evidência, h3 tópicos, um h4 por tópico");
  assert.match(html, /<h3 id="recovery-topics-title">Tópicos da trilha<\/h3>\s*<ol class="recovery-topics" aria-labelledby="recovery-topics-title">/u);
  const training = html.match(/<a [^>]*data-recovery-ref="clf-c02\/treino-rapido"[^>]*>/u)[0];
  assert.match(training, /aria-label="Treino: clf-c02\/treino-rapido, tema Tema sintético A"/u);
  assert.match(readFileSync(new URL("../frontend/recovery-track.css", import.meta.url), "utf8"), /\.recovery-link \{[^}]*min-block-size: 24px/u);
});
