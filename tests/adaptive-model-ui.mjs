import assert from "node:assert/strict";
import { test } from "node:test";

// As páginas leem `location` ao montar links; o teste só renderiza HTML.
globalThis.location ??= new URL("http://localhost/");
const { createController } = await import("../frontend/adaptive-learning-v2.js");
const { createFixtureAdapter, scenarioNames, scenarios } = await import("../frontend/adaptive-ui-fixtures.js");
const { isAdapter } = await import("../frontend/adaptive-ui-adapter.js");
const { adaptivePanel } = await import("../frontend/adaptive-ui-view.js");
const model = await import("../frontend/adaptive-ui-model.js");

const text = (html) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const memory = () => {
  const map = new Map();
  return { getItem: (k) => map.get(k) ?? null, setItem: (k, v) => map.set(k, String(v)) };
};

function open(name, options = {}) {
  const storage = options.storage ?? memory();
  let time = options.start ?? Date.UTC(2026, 11, 10, 15);
  const adapter = createFixtureAdapter(name, { owner: options.owner ?? "conta-a", clock: () => time, storage, ...options.adapter });
  const controller = createController({ adapter, certificationId: "clf-c02", now: () => time });
  return { adapter, controller, storage, ui: controller.ui, advance: (ms) => { time += ms; }, html: () => controller.html() };
}

async function started(name, mode = "study", count = 10, options = {}) {
  const t = open(name, options);
  await t.controller.load();
  t.ui.form.mode = mode;
  t.ui.form.count = count;
  await t.controller.dispatch("preview");
  await t.controller.dispatch("start");
  return t;
}

test("#106: o adapter de fixtures cumpre o contrato e todos os cenários S00-S11 existem", () => {
  for (const name of ["S00", "S01", "S02", "S02b", "S03a", "S03b", "S03c", "S03d", "S03e", "S04", "S05", "S06", "S07", "S08", "S09", "S10", "S11"]) {
    assert.ok(scenarioNames.includes(name), name);
  }
  assert.ok(isAdapter(createFixtureAdapter("S01", { storage: memory() })));
  assert.ok(!isAdapter({ readiness() {} }));
});

test("#106: prévias respeitam 10/20, cotas ratificadas e o teto de 70% por tema, sem iniciar nada", async () => {
  for (const name of ["S01", "S02", "S03e", "S06", "S07"]) {
    const t = open(name);
    await t.controller.load();
    for (const count of model.sizes) {
      const pv = await t.adapter.preview({ count });
      assert.equal(pv.themes.reduce((sum, { count: n }) => sum + n, 0), pv.effectiveCount, `${name}/${count}`);
      assert.ok(pv.quotas.priority + pv.quotas.review + pv.quotas.consolidation >= 1);
      assert.ok(Math.max(...pv.themes.map(({ count: n }) => n)) <= 0.7 * count, `${name}/${count} teto`);
    }
    assert.equal(t.adapter.stats().creates, 0, `${name}: prévia não grava`);
  }
});

test("#106: a prévia mostra temas, cobertura, quantidade e origem, e só inicia com confirmação explícita", async () => {
  const t = open("S01");
  await t.controller.load();
  assert.match(t.html(), /aria-expanded="false"/);
  await t.controller.dispatch("toggle");
  t.ui.form.count = 20;
  await t.controller.dispatch("preview");
  const body = text(t.html());
  assert.match(body, /Prévia do treino de 20 questões/);
  assert.match(body, /Análise dos seus simulados · Últimos 30 dias/);
  assert.match(body, /sem evidência de exposição no histórico disponível/);
  assert.match(body, /Segurança e conformidade 7 questões/);
  assert.match(body, /14 questões prioritárias, até 4 revisões de erros e 2 de consolidação/);
  assert.doesNotMatch(body, /inédit[ao]s? em absoluto/);
  assert.equal(t.adapter.stats().creates, 0);
  assert.equal(t.ui.stage, "preview");
  await t.controller.dispatch("start");
  assert.equal(t.adapter.stats().creates, 1);
  assert.equal(t.ui.stage, "session");
  assert.equal(t.ui.session.total, 20);
});

test("#106: S09 repetir ou recarregar a prévia não cria nada e a mesma semente dá a mesma prévia", async () => {
  const t = open("S09");
  await t.controller.load();
  const first = await t.adapter.preview({ count: 10 });
  const second = await t.adapter.preview({ count: 10 });
  assert.deepEqual(first, second);
  assert.equal(first.seed, "000102030405060708090a0b0c0d0e0f");
  await t.controller.dispatch("preview");
  await t.controller.dispatch("edit");
  await t.controller.dispatch("preview");
  assert.equal(t.adapter.stats().creates, 0);
});

test("#106: S03a 20 cai para nova prévia de 10 com nova confirmação; S03b/c/d oferecem o treino existente", async () => {
  const a = open("S03a");
  await a.controller.load();
  a.ui.form.count = 20;
  await a.controller.dispatch("preview");
  assert.match(text(a.html()), /Há questões para 10, não para 20/);
  assert.match(a.html(), /id="adaptive-v2-preview-10"/);
  assert.doesNotMatch(a.html(), /id="adaptive-v2-start"/);
  await a.controller.dispatch("preview-10");
  assert.match(text(a.html()), /Prévia do treino de 10 questões/);
  assert.equal(a.adapter.stats().creates, 0);
  assert.equal(a.ui.stage, "preview");
  for (const name of ["S03b", "S03c", "S03d"]) {
    const t = open(name);
    await t.controller.load();
    await t.controller.dispatch("preview");
    const html = t.html();
    assert.match(text(html), /Ainda não há questões suficientes/, name);
    assert.match(html, /data-practice-route="clf-c02"/, name);
    assert.doesNotMatch(html, /id="adaptive-v2-start"/, name);
  }
  const d = open("S03d");
  await d.controller.load();
  await d.controller.dispatch("preview");
  assert.match(text(d.html()), /só banco editorial/);
});

test("#106: S02b declara o teto temático relaxado e a concentração", async () => {
  const t = open("S02b");
  await t.controller.load();
  await t.controller.dispatch("preview");
  assert.match(text(t.html()), /limite de 70% por tema foi relaxado\. Segurança e conformidade concentra 9 questões \(90%\)/);
});

test("#106: S00 e S04 e os estados de indisponibilidade não habilitam o início e oferecem o treino existente", async () => {
  const cases = { S00: /pelo menos 3 respostas completas em 2 questões/, "S00-empty": /Ainda não há simulados concluídos/,
    "S00-clean": /Nenhum tema tem erro em aberto/, S04: /histórico de questões já vistas/, legacy: /ainda não está disponível/,
    closed: /pausados/, offline: /Sem conexão/, unavailable: /indisponível agora\. Isso não indica desempenho/ };
  for (const [name, pattern] of Object.entries(cases)) {
    const t = open(name);
    await t.controller.load();
    const html = t.html();
    assert.match(text(html), pattern, name);
    assert.doesNotMatch(html, /id="adaptive-v2-open"|id="adaptive-v2-start"|data-adaptive-form/, name);
    assert.match(html, /data-practice-route="clf-c02"/, name);
    assert.doesNotMatch(text(html), /\d+%/, name);
  }
  const loading = open("loading");
  await loading.controller.load();
  assert.match(loading.html(), /role="status">Preparando a leitura/);
});

test("#106: prática sem cronômetro com verificação por questão; exame com 90/135/180 e sem verificação", async () => {
  const study = await started("S01", "study");
  assert.equal(study.ui.session.deadline, null);
  assert.doesNotMatch(study.html(), /data-adaptive-timer/);
  assert.match(study.html(), /id="adaptive-v2-check"/);
  await study.controller.dispatch("field", { field: "answer", values: ["b"] });
  await study.controller.dispatch("check");
  assert.match(text(study.html()), /Resposta correta\./);

  assert.deepEqual(model.examMinutes, [90, 135, 180]);
  for (const minutes of model.examMinutes) {
    const exam = open("S01");
    await exam.controller.load();
    Object.assign(exam.ui.form, { mode: "exam", minutes, count: 10 });
    await exam.controller.dispatch("preview");
    assert.match(text(exam.html()), new RegExp(`Exame · ${minutes} minutos`));
    await exam.controller.dispatch("start");
    assert.equal(exam.ui.session.deadline - exam.ui.session.startedAt, minutes * 60_000);
    assert.match(exam.html(), /data-adaptive-timer[^>]*>(\d+:)?\d\d:\d\d</);
    assert.doesNotMatch(exam.html(), /id="adaptive-v2-check"/);
  }
});

test("#106: sessão personalizada grava o progresso e é retomada sem estender o prazo", async () => {
  const t = await started("S01", "exam", 10);
  const { storage } = t;
  await t.controller.dispatch("field", { field: "answer", values: ["b"] });
  await t.controller.dispatch("next");
  await t.controller.dispatch("flag");
  await t.controller.dispatch("field", { field: "lang", value: "en" });
  const deadline = t.ui.session.deadline;
  await new Promise((resolve) => setTimeout(resolve, 0));
  t.advance(60_000);
  // Nova aba: nova instância sobre o mesmo armazenamento.
  const again = open("S01", { storage, start: Date.UTC(2026, 11, 10, 15, 1) });
  await again.controller.load();
  assert.match(text(again.html()), /Exame · 2 de 10 questões/);
  assert.match(again.html(), /Retomar treino personalizado/);
  await again.controller.dispatch("resume", { id: again.ui.readiness.sessions[0].id });
  assert.equal(again.ui.session.index, 1);
  assert.deepEqual(again.ui.session.answers, { 1: ["b"] });
  assert.deepEqual(again.ui.session.flagged, [2]);
  assert.equal(again.ui.session.lang, "en");
  assert.equal(again.ui.session.deadline, deadline);
  assert.match(again.html(), /Synthetic question 2/);
  // Isolamento por conta: outra conta no mesmo navegador não vê o treino.
  const other = open("S01", { storage, owner: "conta-b" });
  await other.controller.load();
  assert.deepEqual(other.ui.readiness.sessions, []);
});

test("#106: tempo encerrado leva ao resultado com as respostas confirmadas, sem retomar edição", async () => {
  const t = await started("S01", "exam", 10);
  await t.controller.dispatch("field", { field: "answer", values: ["b"] });
  await new Promise((resolve) => setTimeout(resolve, 0));
  t.advance(90 * 60_000 + 1);
  assert.equal(t.controller.tick(), null);
  await new Promise((resolve) => setTimeout(resolve, 5));
  assert.equal(t.ui.stage, "result");
  assert.match(text(t.html()), /O tempo do exame terminou/);
  assert.equal(t.ui.result.correct, 1);
  assert.equal(t.ui.result.omitted, 9);
  // Treino semeado já vencido ao abrir.
  const expired = open("expired");
  await expired.controller.load();
  await expired.controller.dispatch("resume", { id: expired.ui.readiness.sessions[0].id });
  assert.equal(expired.ui.stage, "result");
});

test("#106: concluir exige confirmação, avisa questões sem resposta e mostra o resultado separado dos simulados", async () => {
  const t = await started("S01", "study");
  await t.controller.dispatch("field", { field: "answer", values: ["b"] });
  await new Promise((resolve) => setTimeout(resolve, 0));
  await t.controller.dispatch("finish");
  assert.match(text(t.html()), /9 questões estão sem resposta\. Concluir mesmo assim\?/);
  await t.controller.dispatch("finish-cancel");
  assert.equal(t.ui.stage, "session");
  await t.controller.dispatch("finish");
  await t.controller.dispatch("finish-confirm");
  const body = text(t.html());
  assert.equal(t.ui.stage, "result");
  assert.match(body, /separado dos simulados completos/);
  assert.match(body, /não altera a contagem de simulados, as metas semanais nem as notas/);
  assert.match(body, /Acertos 1 de 10 questões/);
  assert.match(body, /Erros completos 0 Parciais 0 Em branco 9/);
  // O resultado permanece acessível depois de fechar.
  await t.controller.dispatch("close-result");
  assert.match(text(t.html()), /Resultados anteriores do treino personalizado/);
});

test("#106: estados de sincronização aparecem sem perder a resposta local", async () => {
  for (const sync of ["pending", "offline", "conflict", "unavailable"]) {
    const t = await started("S01", "study", 10, { adapter: { sync } });
    await t.controller.dispatch("field", { field: "answer", values: ["b"] });
    await new Promise((resolve) => setTimeout(resolve, 0));
    assert.equal(t.ui.session.sync.status, sync);
    assert.match(t.html(), new RegExp(`data-adaptive-sync="${sync}"`));
    assert.deepEqual(t.ui.session.answers, { 1: ["b"] }, sync);
    assert.match(t.html(), /role="status" data-adaptive-sync/);
  }
  const ok = await started("S01");
  await ok.controller.dispatch("field", { field: "answer", values: ["b"] });
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(ok.ui.session.sync.status, "confirmed");
});

test("#106: S11 rollback com revisão indisponível bloqueia a edição visual e permite concluir", async () => {
  const t = open("S11");
  await t.controller.load();
  await t.controller.dispatch("resume", { id: t.ui.readiness.sessions[0].id });
  const html = t.html();
  assert.match(text(html), /conteúdo exato desta questão não está disponível/);
  assert.doesNotMatch(html, /name="adaptive-v2-answer"/);
  assert.match(html, /id="adaptive-v2-finish"/);
  await t.controller.dispatch("finish");
  await t.controller.dispatch("finish-confirm");
  assert.equal(t.ui.result.correct, 1);
});

test("#106: S08 o resultado separa a origem da análise da data da prática", async () => {
  const t = await started("S08");
  await t.controller.dispatch("finish");
  await t.controller.dispatch("finish-confirm");
  assert.match(text(t.html()), /Origem da análise: Análise de novembro de 2026\. Praticado em/);
});

test("#106: início suspenso ou conteúdo mudado não inicia e explica; respostas multi-seleção usam caixas", async () => {
  const open2 = open("S01");
  await open2.controller.load();
  await open2.controller.dispatch("preview");
  open2.adapter.confirm = async () => ({ status: "suspended" });
  await open2.controller.dispatch("start");
  assert.equal(open2.ui.stage, "idle");
  assert.match(text(open2.html()), /Nada foi iniciado/);
  const conflict = open("S01");
  await conflict.controller.load();
  await conflict.controller.dispatch("preview");
  conflict.adapter.confirm = async () => ({ status: "catalog-conflict" });
  await conflict.controller.dispatch("start");
  assert.match(text(conflict.html()), /Monte uma nova prévia/);
  const retry = open("S01");
  await retry.controller.load();
  await retry.controller.dispatch("preview");
  retry.adapter.confirm = async () => ({ status: "offline" });
  await retry.controller.dispatch("start");
  assert.equal(retry.ui.stage, "preview");
  const id = retry.ui.operationId;
  await retry.controller.dispatch("start");
  assert.equal(retry.ui.operationId, id, "o mesmo UUID de operação é conservado ao repetir");

  const multi = await started("S01");
  for (let i = 0; i < 4; i += 1) await multi.controller.dispatch("next");
  assert.match(multi.html(), /type="checkbox"/);
  assert.match(text(multi.html()), /Escolha duas alternativas/);
});

test("#106: texto vindo do adapter é escapado", () => {
  const html = adaptivePanel({ certificationId: "clf-c02", stage: "preview", form: { count: 10, mode: "study", minutes: 90 }, now: 0,
    readiness: { status: "ready", sessions: [] },
    preview: { requestedCount: 10, effectiveCount: 10, eligible: 10, banks: 2, offer: null, period: { label: "<b>x</b>" },
      coverage: { text: "<img src=x>" }, themes: [{ title: "<script>1</script>", count: 10 }], quotas: null, themeCapRelaxed: false } });
  assert.doesNotMatch(html, /<script>|<img|<b>x/);
});

test("#106: o relógio formata o tempo restante e nunca fica negativo", () => {
  assert.equal(model.clock(90 * 60_000), "1:30:00");
  assert.equal(model.clock(59_001), "01:00");
  assert.equal(model.clock(-5), "00:00");
  assert.equal(model.remaining({ deadline: null }, 5), null);
  assert.ok(scenarios.S01);
});

test("#106: o tema do slot não aparece em nenhum ponto do exame ativo, mesmo quando o adapter o devolve", async () => {
  const exam = await started("S01", "exam", 10);
  const themes = exam.ui.session.slots.map(({ theme }) => theme);
  assert.ok(themes.every(Boolean), "o adapter devolve o tema do slot");
  for (let i = 0; i < 10; i += 1) {
    const html = exam.html();
    for (const theme of new Set(themes)) assert.ok(!html.includes(theme), `slot ${i + 1} expõe "${theme}" no exame`);
    assert.doesNotMatch(html, /adaptive-v2-theme/);
    await exam.controller.dispatch("next");
  }
  // Na prática o tema continua visível, e o dado do slot é preservado para a revisão posterior.
  const study = await started("S01", "study", 10);
  assert.match(study.html(), /adaptive-v2-theme">Segurança e conformidade</);
  assert.ok(exam.ui.session.slots.every(({ theme }) => theme));
});
