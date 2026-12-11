// #106 Product UI: fixtures sintéticas S00-S11 (comentários 7597750135 e 7597656419) e um adapter de fixtures.
// Só dados fictícios. O adapter de fixtures substitui o Selection Engine e o servidor em desenvolvimento e teste:
// ele devolve prévias prontas conforme os oráculos e usa um gabarito fictício para a correção que, em produção,
// é autoritativa no servidor. A UI não importa este arquivo, exceto o ponto de entrada de desenvolvimento.
import { examMinutes, sizes } from "./adaptive-ui-model.js";

const T = {
  A: "Segurança e conformidade", B: "Tecnologia e serviços de nuvem", C: "Cobrança, preços e suporte", D: "Conceitos de nuvem",
};
const themes = (pairs) => Object.entries(pairs).map(([key, count]) => ({ key, title: T[key], count }));
const quota = { 10: { priority: 7, review: 2, consolidation: 1 }, 20: { priority: 14, review: 4, consolidation: 2 } };
const base = { policyVersion: "clf-adaptive-selection/1", catalogRevision: "fixture-1", origin: "local-analytics", banks: 2 };

function preview(count, pairs, extra = {}) {
  return {
    ...base, requestedCount: count, effectiveCount: count, offer: null, eligible: count,
    period: { label: "Últimos 30 dias" },
    coverage: { text: "Questões sem evidência de exposição no histórico disponível, em pelo menos dois bancos." },
    themes: themes(pairs), quotas: quota[count], themeCapRelaxed: false, ...extra,
  };
}

const ready = { status: "ready", canStart: true, startGeneration: 1, sessions: [] };
const standard = {
  10: preview(10, { A: 4, B: 3, C: 2, D: 1 }),
  20: preview(20, { A: 7, B: 6, C: 5, D: 2 }),
};
const existing = (count, eligible, banks = 2) => ({
  ...base, requestedCount: count, effectiveCount: 0, offer: "existing-training", eligible, banks,
  period: { label: "Últimos 30 dias" }, coverage: { text: "Estoque insuficiente para uma sessão válida." }, themes: [], quotas: null,
  themeCapRelaxed: false,
});

export const scenarios = {
  S00: { label: "Sem tema priorizado", readiness: { status: "no-priority", reason: "small-sample", canStart: false, sessions: [] } },
  "S00-empty": { label: "Histórico vazio", readiness: { status: "no-priority", reason: "empty-history", canStart: false, sessions: [] } },
  "S00-clean": { label: "Sem erros em aberto", readiness: { status: "no-priority", reason: "no-open-errors", canStart: false, sessions: [] } },
  S01: { label: "A > B > C", readiness: ready, previews: standard },
  S02: { label: "Concentração dentro do teto", readiness: ready, previews: { 10: preview(10, { A: 7, B: 2, C: 1 }), 20: standard[20] } },
  S02b: { label: "Teto temático relaxado", readiness: ready,
    previews: { 10: preview(10, { A: 9, B: 1 }, { themeCapRelaxed: true }), 20: standard[20] } },
  S03a: { label: "Estoque para 10, não para 20", readiness: ready,
    previews: { 10: preview(10, { A: 5, B: 4, C: 1 }, { eligible: 11 }),
      20: { ...preview(20, { A: 5, B: 4, C: 1 }), effectiveCount: 10, eligible: 11, offer: "preview-10", quotas: quota[10] } } },
  S03b: { label: "Apenas 4 elegíveis", readiness: ready, previews: { 10: existing(10, 4), 20: existing(20, 4) } },
  S03c: { label: "9 elegíveis", readiness: ready, previews: { 10: existing(10, 9), 20: existing(20, 9) } },
  S03d: { label: "11 elegíveis em um só banco", readiness: ready, previews: { 10: existing(10, 11, 1), 20: existing(20, 11, 1) } },
  S03e: { label: "Sem erro com 24 horas", readiness: ready,
    previews: { 10: preview(10, { A: 5, B: 4, C: 1 }, { quotas: { priority: 9, review: 0, consolidation: 1 },
      notes: ["Nenhum erro anterior atingiu 24 horas. A revisão de erros ficou de fora desta prévia."] }), 20: standard[20] } },
  S04: { label: "Leitura de exposição indisponível", readiness: { status: "exposure-unavailable", canStart: false, sessions: [] } },
  S05: { label: "Recência de 24 horas", readiness: ready, previews: standard },
  S06: { label: "Identidade editorial", readiness: ready,
    previews: { 10: preview(10, { A: 4, B: 3, C: 2, D: 1 }, { notes: ["Questões repetidas entre bancos foram contadas uma vez."] }), 20: standard[20] } },
  S07: { label: "Melhora observada", readiness: ready,
    previews: { 10: preview(10, { B: 7, A: 3 }, { notes: ["Inclui 3 questões de consolidação em um tema com melhora observada."] }), 20: standard[20] } },
  S08: { label: "Mês de origem separado da conclusão", readiness: ready, previews: standard,
    origin: { label: "Análise de novembro de 2026" } },
  S09: { label: "Reprodução com a mesma semente", readiness: ready, previews: { 10: { ...standard[10], seed: "000102030405060708090a0b0c0d0e0f" }, 20: standard[20] } },
  S10: { label: "Manifesto confirmado", readiness: ready, previews: standard },
  S11: { label: "Rollback com revisão indisponível", readiness: ready, previews: standard, seed: "rollback" },
  loading: { label: "Carregando", readiness: { status: "loading", canStart: false, sessions: [] } },
  legacy: { label: "API sem suporte", readiness: { status: "legacy-api", canStart: false, sessions: [] } },
  closed: { label: "Novos inícios pausados", readiness: { status: "start-closed", canStart: false, sessions: [] }, seed: "resume" },
  offline: { label: "Sem conexão", readiness: { status: "offline", canStart: false, sessions: [] } },
  unavailable: { label: "Indisponível", readiness: { status: "unavailable", canStart: false, sessions: [] } },
  resume: { label: "Treino em andamento", readiness: ready, previews: standard, seed: "resume" },
  expired: { label: "Tempo encerrado", readiness: ready, previews: standard, seed: "expired" },
};

export const scenarioNames = Object.keys(scenarios);

const labels = ["a", "b", "c", "d", "e"];
const optionText = (slot, id) => ({ pt: `Alternativa ${id.toUpperCase()} da questão ${slot}`, en: `Option ${id.toUpperCase()} of question ${slot}` });

function buildSlots(total, themeList) {
  const pool = themeList.flatMap(({ title, count }) => Array(count).fill(title));
  return Array.from({ length: total }, (_, index) => {
    const slot = index + 1;
    const multi = slot % 5 === 0;
    return {
      slot, theme: pool[index] ?? T.A, multi,
      stem: { pt: `Questão sintética ${slot}${multi ? ". Escolha duas alternativas." : "."}`, en: `Synthetic question ${slot}${multi ? ". Choose two options." : "."}` },
      options: labels.slice(0, multi ? 5 : 4).map((id) => ({ id, ...optionText(slot, id) })),
    };
  });
}
// Gabarito fictício: em produção a correção é autoritativa no servidor.
const keyFor = (slot) => (slot % 5 === 0 ? ["a", "c"] : ["b"]);
const sameSet = (a, b) => a.length === b.length && a.every((x) => b.includes(x));

function grade(session) {
  const out = { correct: 0, incorrect: 0, partial: 0, omitted: 0 };
  session.slots.forEach(({ slot }) => {
    const given = session.answers[slot] ?? [], key = keyFor(slot);
    if (!given.length) out.omitted += 1;
    else if (sameSet(given, key)) out.correct += 1;
    else if (given.length < key.length && given.every((id) => key.includes(id))) out.partial += 1;
    else out.incorrect += 1;
  });
  return out;
}

export function createFixtureAdapter(name, { owner = "fixture", clock = () => Date.now(), examMs, sync = "confirmed", storage } = {}) {
  const scenario = scenarios[name];
  if (!scenario) throw new Error(`Cenário desconhecido: ${name}`);
  const key = `adaptive-v2-fixture.${owner}.${name}`;
  let store = { sessions: {}, creates: 0, next: 1, seeded: false };
  try { store = { ...store, ...JSON.parse(storage?.getItem(key) ?? "null") }; } catch { /* estado de fixture inválido: recomeçar */ }
  const save = () => { try { storage?.setItem(key, JSON.stringify(store)); } catch { /* sem armazenamento: só memória */ } };
  const stats = () => ({ creates: store.creates, sessions: Object.keys(store.sessions).length });

  function create({ mode, minutes, count }, id, seedKind) {
    const pv = scenario.previews?.[count] ?? standard[count];
    const slots = buildSlots(count, pv.themes);
    const startedAt = clock();
    store.sessions[id] = {
      id, mode, version: 1, index: 0, total: count, startedAt, lang: "pt", answers: {}, flagged: [], checked: [],
      deadline: mode === "exam" ? startedAt + (examMs ?? minutes * 60_000) : null, sync: { status: "confirmed", pending: 0 },
      assetState: seedKind === "rollback" ? "unavailable" : "ok", terminal: null, slots,
    };
    return store.sessions[id];
  }

  function seed() {
    if (store.seeded || !scenario.seed) return;
    store.seeded = true;
    if (scenario.seed === "resume") {
      const s = create({ mode: "study", count: 10 }, `seed-${name}`);
      s.answers = { 1: ["b"], 2: ["a"], 3: ["b"] };
      s.index = 3;
    } else if (scenario.seed === "expired") {
      create({ mode: "exam", minutes: 90, count: 10 }, `seed-${name}`, "").deadline = clock() - 1000;
    } else if (scenario.seed === "rollback") {
      const s = create({ mode: "exam", minutes: 90, count: 10 }, `seed-${name}`, "rollback");
      s.answers = { 1: ["b"] };
    }
    save();
  }

  const pub = (s) => ({ ...s, slots: s.slots.map((slot) => ({ ...slot })), sync: { ...s.sync } });
  const summary = (s) => ({ id: s.id, mode: s.mode, index: s.index, total: s.total, deadline: s.deadline, completedAt: s.terminal?.at, sync: s.sync });
  const resultOf = (s) => {
    const parts = grade(s);
    return { id: s.id, mode: s.mode, total: s.total, ...parts, percent: Math.round((100 * parts.correct) / s.total),
      origin: scenario.origin ?? { label: "Análise dos últimos 30 dias" }, practicedAt: s.terminal?.at ?? clock() };
  };
  const wait = () => Promise.resolve();

  return {
    id: `fixture:${name}`, stats, scenario: name,
    async readiness() {
      await wait();
      seed();
      const active = Object.values(store.sessions).filter((s) => !s.terminal).map(summary);
      const done = Object.values(store.sessions).filter((s) => s.terminal).map(summary);
      return { ...scenario.readiness, sessions: active, completed: done };
    },
    async preview({ count }) {
      await wait();
      // Prévia pura: nenhuma criação, nenhum relógio.
      return scenario.previews?.[count] ?? existing(count, 0);
    },
    async confirm(pv, { mode, timeLimitMinutes, operationId }) {
      await wait();
      if (scenario.readiness.status !== "ready") return { status: "suspended" };
      if (store.sessions[operationId]) return { status: "confirmed", session: pub(store.sessions[operationId]) };
      store.creates += 1;
      const s = create({ mode, minutes: timeLimitMinutes, count: pv.effectiveCount }, operationId);
      save();
      return { status: "confirmed", session: pub(s) };
    },
    async read(id) { await wait(); return store.sessions[id] ? pub(store.sessions[id]) : null; },
    async patch(id, changes, expectedVersion) {
      await wait();
      const s = store.sessions[id];
      if (!s || s.terminal) return { status: "expired", session: s ? pub(s) : null };
      if (s.deadline != null && clock() >= s.deadline) return { status: "expired", session: pub(s) };
      if (expectedVersion !== s.version) return { status: "conflict", session: pub(s) };
      if (sync === "offline" || sync === "unavailable") return { status: sync, session: pub(s) };
      if (sync === "conflict") { s.sync = { status: "conflict", pending: 1 }; return { status: "conflict", session: pub(s) }; }
      Object.assign(s, changes, { version: s.version + 1 });
      s.sync = { status: sync === "pending" ? "pending" : "confirmed", pending: sync === "pending" ? 1 : 0 };
      save();
      return { status: sync === "pending" ? "pending" : "saved", session: pub(s) };
    },
    async check(id, slot) {
      await wait();
      const s = store.sessions[id];
      if (!s || s.mode !== "study") return { slot, correct: null };
      const given = s.answers[slot] ?? [];
      if (!s.checked.includes(slot)) s.checked = [...s.checked, slot];
      save();
      return { slot, correct: given.length ? sameSet(given, keyFor(slot)) : null, explanation: "Explicação sintética da correção." };
    },
    async finalize(id) {
      await wait();
      const s = store.sessions[id];
      if (!s) return { status: "unavailable-recoverable" };
      s.terminal ??= { at: clock(), how: "finalize" };
      save();
      return { status: "completed", result: resultOf(s) };
    },
    async expire(id) {
      await wait();
      const s = store.sessions[id];
      s.terminal ??= { at: s.deadline ?? clock(), how: "expire" };
      save();
      return { status: "completed", result: resultOf(s) };
    },
  };
}

// Verificações de consistência usadas pelos testes: cotas e tamanhos coerentes com a política ratificada.
export const policy = { sizes, examMinutes, quota };
