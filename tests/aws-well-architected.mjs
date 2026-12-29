import assert from "node:assert/strict";
import { test } from "node:test";
import { awsLibraryCertifications } from "../frontend/data/aws-library/index.js";
import { fundamentals } from "../frontend/data/aws-library/clf-c02/fundamentals/index.js";
import {
  wellArchitectedScenarios as cases, wellArchitectedPillars, wellArchitectedPrinciples,
  wellArchitectedWaveAScenarios, wellArchitectedWaveBScenarios, wellArchitectedWaveCScenarios,
  validateWellArchitectedScenarios as validate,
} from "../frontend/data/aws-library/visual/well-architected-v2.js";
import { wellArchitectedFlows as diagrams } from "../frontend/data/aws-library/visual/well-architected-flows.js";

globalThis.location ??= { hostname: "portal.test", search: "", href: "https://portal.test/" };
const { e } = await import("../frontend/ui.js");
const { parseVisual } = await import("../frontend/aws-visual-flows.js");
const { fundamentalsPage } = await import("../frontend/pages/aws-fundamentals.js");

const [certification] = awsLibraryCertifications;
const topic = "well-architected";
const render = (id, visible) => fundamentalsPage(certification, id, {}, undefined, undefined, visible);
// Gabarito independente dos dados do laboratório, na ordem da matriz #329.
const decisions = {
  A01: ["Excelência operacional", "B", "OP2 REL5"],
  A02: ["Excelência operacional", "A", "OP1 OP3 REL5"],
  A03: ["Segurança", "C", "SEG1 SEG4 SEG6"],
  A04: ["Segurança", "A", "SEG3 SEG5"],
  A05: ["Confiabilidade", "B", "REL1 REL2 REL3"],
  A06: ["Confiabilidade", "C", "REL3"],
  B01: ["Eficiência de desempenho", "B", "PERF2 PERF5"],
  B02: ["Eficiência de desempenho", "A", "PERF1 PERF3 PERF6 OP7"],
  B03: ["Otimização de custos", "B", "CUS2 CUS4"],
  B04: ["Otimização de custos", "A", "CUS1 CUS3 CUS5"],
  B05: ["Sustentabilidade", "C", "SUS1 SUS3 SUS5"],
  B06: ["Sustentabilidade", "A", "SUS2 SUS6"],
  C01: ["Excelência operacional", "C", "OP3 OP4 REL5"],
  C02: ["Excelência operacional", "B", "OP1 OP4 OP5 OP6 OP7"],
  C03: ["Segurança", "C", "SEG2 SEG6 SEG7"],
  C04: ["Segurança", "A", "SEG1 SEG3 SEG4 REL2"],
  C05: ["Confiabilidade", "B", "REL1 REL2 REL3"],
  C06: ["Confiabilidade", "C", "REL2 REL5 OP5"],
  C07: ["Eficiência de desempenho", "A", "PERF3 PERF6 REL4"],
  C08: ["Eficiência de desempenho", "B", "PERF4 PERF5 CUS3"],
  C09: ["Otimização de custos", "C", "CUS1 CUS3 SUS1"],
  C10: ["Otimização de custos", "B", "CUS3 CUS4 SEG3"],
  C11: ["Sustentabilidade", "A", "SUS1 SUS2 SUS3 SUS4"],
  C12: ["Sustentabilidade e Otimização de custos", "AB", "SUS2 SUS4 SUS5 CUS3"],
};

test("#327 · a matriz aprovada sustenta as decisões, consequências e princípios bilíngues", () => {
  const editorialCodes = new Set(["OP4", "REL5", "PERF1", "PERF2", "PERF3", "PERF6", "CUS3", "CUS4", "CUS5", "SUS5", "SUS6"]);
  assert.deepEqual(cases, [...wellArchitectedWaveAScenarios, ...wellArchitectedWaveBScenarios, ...wellArchitectedWaveCScenarios]);
  assert.deepEqual(cases.map(({ id }) => id), Object.keys(decisions));
  assert.deepEqual(Object.keys(diagrams).sort(), wellArchitectedWaveAScenarios.map(({ id }) => id));
  assert.deepEqual(new Set(cases.flatMap(({ primaryPillars }) => primaryPillars)), new Set(Object.keys(wellArchitectedPillars)));
  assert.equal(validate(cases), cases);
  assert.equal(Object.keys(wellArchitectedPrinciples).length, 36);
  assert.deepEqual(new Set(cases.flatMap(({ principles }) => principles)), new Set(Object.keys(wellArchitectedPrinciples)));
  for (const item of cases) {
    const { id, title, requirement, options, principles, secondaryEffects: contrast, tradeoff, sources } = item;
    const pillars = item.primaryPillars.map((key) => wellArchitectedPillars[key].portuguese);
    const [expected, answer, codes] = decisions[id];
    assert.equal(pillars.join(" e "), expected, id);
    assert.deepEqual(options.map((o) => o.id), ["A", "B", "C"], id);
    assert.equal(new Set(options.map(({ label }) => label)).size, 3, id);
    assert.deepEqual(item.accepted, [...answer], id);
    assert.equal(new Set(options.map(({ feedback }) => feedback)).size, 3, id);
    assert.ok(options.every(({ feedback }) => feedback && !feedback.startsWith("Aceita")), id);
    for (const pillar of pillars) {
      assert.ok(![title, requirement, ...options.map((o) => o.label)].some((text) => text.includes(pillar)), id);
    }
    assert.deepEqual(principles, codes.split(" "), id);
    for (const code of principles) {
      const { portuguese, english, editorial } = wellArchitectedPrinciples[code];
      assert.ok(portuguese && english && portuguese !== english && item.applications[code], code);
      assert.equal(editorial, editorialCodes.has(code), code);
    }
    assert.ok(contrast && tradeoff && item.relatedRefs.length, id);
    for (const pillar of pillars) assert.ok(contrast.includes(pillar), id);
    assert.ok(sources.length && sources.every(({ url }) => new URL(url).origin === "https://docs.aws.amazon.com"), id);
  }
});

test("#327 · todos os percursos têm texto equivalente e referências visuais reais, sem fallback silencioso", () => {
  for (const { id, beforeArchitecture, afterArchitecture } of cases) {
    assert.notDeepEqual(beforeArchitecture, afterArchitecture, id);
    for (const segments of [beforeArchitecture, afterArchitecture]) {
      for (const { caption, nodes, steps: flow } of [segments, ...(segments.continuations ?? [])]) {
        assert.ok(caption && nodes.length > 1, id);
        for (const { visual: value } of nodes) {
          const [kind, ref] = parseVisual(value) ?? [];
          assert.ok(kind && ref, id + " " + value);
          if (kind !== "result") assert.equal(/^(services|resources)\//.test(ref), ["service", "resource"].includes(kind), value);
        }
        assert.ok(flow.length && flow.every(Boolean), id);
      }
    }
  }
});

test("#327 · o laboratório só aparece na ficha correta e a primeira renderização não entrega as respostas", () => {
  for (const { id } of fundamentals) {
    const html = render(id, true);
    assert.equal(html.includes("data-wa-case"), id === topic, id);
  }
  for (const visible of [true, false]) {
    const html = render(topic, visible);
    const lab = html.match(/<section [^>]*aria-labelledby="aws-library-foundation-explore"[^>]*>[\s\S]*?<\/section>/)[0];
    assert.equal((lab.match(/data-challenge-hints/g) ?? []).length, cases.length);
    assert.equal((lab.match(/data-challenge-hints hidden/g) ?? []).length, visible ? 0 : cases.length);
    assert.doesNotMatch(lab, /data-wa-after|data-wa-accepted|aria-checked| checked|Ainda não|Correto\.|https:\/\//);
    for (const item of cases) {
      const { id, options, principles } = item;
      assert.equal(lab.split('name="wa-' + id + '"').length - 1, 3);
      assert.ok(lab.includes(e(item.requirement)), id);
      for (const { label } of options) assert.ok(lab.includes(e(label)), id);
      const hidden = [...item.primaryPillars.map((key) => wellArchitectedPillars[key].portuguese), item.secondaryEffects, item.tradeoff,
        ...principles.flatMap((key) => {
          const { english, portuguese } = wellArchitectedPrinciples[key];
          return [portuguese, english, item.applications[key]];
        }),
        ...options.map(({ feedback }) => feedback), item.afterArchitecture.caption, item.afterArchitecture.verification,
        ...item.sources.map(({ url }) => url)];
      for (const text of hidden) assert.ok(!lab.includes(e(text)), id + " antecipou " + text);
    }
  }
});

test("#327 · o contrato permite duas decisões na onda C, sem exigir uma troca de topologia", () => {
  const example = { ...cases[0], wave: "C", id: "C12", accepted: ["A", "B"], afterArchitecture: undefined,
    primaryPillars: ["excelencia-operacional", "confiabilidade"] };
  assert.deepEqual(validate([example]), [example]);
  assert.throws(() => validate([example, example]), /repetido/);
  for (const delta of [
    { wave: "B" }, { accepted: [] }, { accepted: ["D"] }, { accepted: ["A", "A"] }, { principles: ["XX1"] },
    { relatedRefs: ["s:inexistente"] }, { sources: [{ label: "Externa", url: "https://example.org/" }] },
    { beforeArchitecture: {} }, { afterArchitecture: undefined }, { reviewedAt: "2026-02-30" },
  ]) assert.throws(() => validate([{ ...cases[0], ...delta }]), /inválido/);
});

test("#327 · A05 mantém toda a carga de pico em cada zona antes da falha", () => {
  const item = cases.find(({ id }) => id === "A05");
  const option = item.options.find(({ id }) => item.accepted.includes(id));
  assert.match(option.label, /cada uma pronta para toda a carga/);
  assert.match(option.feedback, /pico exige dez instâncias EC2, mantenha dez prontas em cada zona/);
  assert.match(item.afterArchitecture.steps[0], /Cada AZ já tem dez instâncias EC2 prontas para um pico que exige dez/);
  assert.match(item.afterArchitecture.verification, /carga de pico.*uma zona por vez.*cinco minutos/);
});

test("#327 · B03 mantém o EBS na conta e B05/B06 delimitam o indicador ambiental", () => {
  const { options } = cases.find(({ id }) => id === "B03");
  assert.match(options[1].feedback, /52.*EBS.*30.*198.*82/);
  assert.match(options[2].feedback, /155/);
  for (const item of cases.filter(({ id }) => ["B05", "B06"].includes(id))) {
    assert.match(item.secondaryEffects, /emiss[õã]/iu, item.id);
    assert.match(item.tradeoff, item.id === "B05" ? /403/ : /versões/iu, item.id);
  }
});

test("#327 · C05, C07, C09 e C11 mudam a prioridade mantendo a arquitetura do acervo", () => {
  const archive = cases.filter(({ id }) => ["C05", "C07", "C09", "C11"].includes(id));
  assert.equal(new Set(archive.map(({ requirement }) => requirement)).size, 4);
  assert.equal(new Set(archive.flatMap(({ primaryPillars }) => primaryPillars)).size, 4);
  for (const item of archive) assert.deepEqual(item.beforeArchitecture, archive[0].beforeArchitecture, item.id);
});

test("#327 · o piloto rejeita tabelas vazias ou com métricas incompletas", () => {
  const item = cases.find(({ id }) => id === "C08");
  const { columns, rows } = item.pilot;
  for (const pilot of [
    null, {}, { columns: ["Tempo"], rows: [["600 ms"]] }, { columns, rows: [] },
    { columns, rows: [rows[0].slice(1)] }, { columns, rows: [rows[0].map(() => "")] },
    { columns: columns.map(() => ""), rows },
  ]) assert.throws(() => validate([{ ...item, pilot }]), /inválido/);
});

test("#327 · C08 e C12 aceitam toda opção que satisfaz os dois limites do piloto", () => {
  const number = (measure) => Number.parseFloat(measure.replaceAll(".", "").replace(",", "."));
  for (const [id, limit, costLimit] of [["C08", 600, 100], ["C12", 0.30, 80]]) {
    const { options, accepted, pilot } = cases.find((item) => item.id === id);
    // Em C12 a primeira linha é a situação atual, antes de aplicar A, B ou C.
    const rows = id === "C12" ? pilot.rows.slice(1) : pilot.rows;
    assert.equal(rows.length, options.length, id);
    const passing = options.filter((_, i) => {
      const [, measure, cost] = rows[i];
      return number(measure) <= limit && number(cost) <= costLimit;
    });
    assert.deepEqual(passing.map((option) => option.id), accepted, id);
  }
});

test("#327 · histórico ausente difere de tentativa ilegível, inclusive nas fontes locais com sync", async (t) => {
  const { state } = await import("../frontend/state.js");
  const { setLearningSession } = await import("../frontend/learning-sync.js");
  const { canVerifyStudyDecision } = await import("../frontend/handlers/practice.js");
  const { freshPractice, finishPractice, startPractice, practiceKey, ownedPracticePrefix } = await import("../frontend/practice.js");
  const userId = "wa-synthetic";
  const local = new Map();
  let blocked = "";
  const previous = { me: state.me, practice: state.practice, storage: Object.getOwnPropertyDescriptor(globalThis, "localStorage") };
  t.after(() => {
    setLearningSession(null);
    state.me = previous.me;
    state.practice = previous.practice;
    if (previous.storage === undefined) delete globalThis.localStorage;
    else Object.defineProperty(globalThis, "localStorage", previous.storage);
  });
  state.me = { userId, email: "wa@example.test", roles: ["student"] };
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: {
    get length() {
      if (blocked === "enumeration") throw new DOMException("indisponível", "SecurityError");
      return local.size;
    },
    key: (i) => [...local.keys()][i] ?? null,
    getItem(key) {
      if (blocked === key) throw new DOMException("indisponível", "SecurityError");
      return local.get(key) ?? null;
    },
  } });
  const ready = () => canVerifyStudyDecision("clf-c02");
  const model = freshPractice();
  const now = Date.now();
  assert.ok(startPractice(model, { mode: "exam" }, now - 1000));
  const bank = model.bank;
  const legacy = practiceKey(state.me.email, bank);
  const binding = "avanca.practice-owner.v1." + encodeURIComponent(state.me.email);
  const verify = (key, value) => {
    assert.ok(ready(), "chave ausente");
    for (const invalid of ["{", "", "null", JSON.stringify({ bank, current: {}, history: [] })]) {
      local.set(key, invalid);
      assert.equal(ready(), false, key + " inválida");
    }
    local.set(key, JSON.stringify(value));
    assert.equal(ready(), false, "exame existente");
    blocked = key;
    assert.equal(ready(), false, "falha de leitura");
    blocked = "";
    assert.equal(ready(), false, "a leitura voltou, o exame ainda está ativo");
    local.delete(key);
    assert.ok(ready(), "histórico confirmado sem exame");
  };
  verify(legacy, model);
  setLearningSession({ subject: userId, hasLoaded: () => true, records: () => [], pending: () => [], now: () => now, stop() {} });
  local.set(binding, userId);
  verify(legacy, model);
  verify("avanca.practice-sub.v1." + userId + "." + bank, model);
  verify(ownedPracticePrefix(userId, bank) + model.current.id, model.current);
  blocked = "enumeration";
  assert.equal(ready(), false);
  blocked = "";
  assert.ok(ready());
  const localKey = ownedPracticePrefix(userId, bank) + model.current.id;
  local.set(localKey, JSON.stringify(model.current));
  const sync = { subject: userId, hasLoaded: () => true, records: () => [], pending: () => [],
    now: () => model.current.deadline + 60000, stop() {} };
  setLearningSession(sync);
  assert.equal(ready(), false, "o relógio remoto adiantado não encerra a tentativa local");
  state.practice = { owner: userId, sync, localModels: new Map([[localKey, model.current]]), selected: new Map() };
  const terminal = structuredClone(model);
  assert.ok(finishPractice(terminal));
  local.set(localKey, JSON.stringify(terminal.current));
  assert.ok(ready(), "o disco confirmou a conclusão da tentativa local da sessão sincronizada");
  assert.equal(model.current.completedAt, null, "a guarda não altera o rascunho");
  local.delete(localKey);
  assert.equal(ready(), false, "uma tentativa apenas em memória continua protegida");
  state.practice = null;
  local.clear();
  assert.ok(ready());
});

test("#327 · a guarda acompanha o banco e a conta através de falhas locais", async (t) => {
  const { state } = await import("../frontend/state.js");
  const { action, navigate, onStorage, canVerifyStudyDecision } = await import("../frontend/handlers/practice.js");
  const { practiceExamsFor } = await import("../frontend/practice-content.js");
  const { practiceExamPath } = await import("../frontend/practice-navigation.js");
  const { finishPractice, practiceKey } = await import("../frontend/practice.js");
  const [a, b] = practiceExamsFor("clf-c02", "easy");
  const previous = { me: state.me, view: state.view, practice: state.practice };
  const storage = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  t.after(() => {
    Object.assign(state, previous);
    if (storage) Object.defineProperty(globalThis, "localStorage", storage);
    else delete globalThis.localStorage;
  });
  const email = "wa-transition@example.test";
  const userId = "wa-transition";
  const keyA = practiceKey(email, a.id);
  const binding = "avanca.practice-owner.v1." + encodeURIComponent(email);
  const protectedKey = "avanca.practice-sub.v1." + userId + "." + a.id;
  const local = new Map();
  let deniedRead, deniedWrite;
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: {
    getItem(key) {
      if (key === deniedRead) throw new DOMException("indisponível", "SecurityError");
      return local.get(key) ?? null;
    },
    setItem(key, value) {
      if (key === deniedWrite) throw new DOMException("sem espaço", "QuotaExceededError");
      local.set(key, value);
    },
  } });
  const reset = () => {
    Object.assign(state, { me: { userId, email, roles: ["student"] }, view: "practice", practice: null });
    local.clear();
    deniedRead = deniedWrite = null;
  };
  const start = (bank) => {
    const ui = navigate(practiceExamPath(bank));
    action("setup");
    action("start");
    assert.equal(ui.model.current.mode, "exam");
    assert.equal(ui.model.current.completedAt, null);
    return ui;
  };
  const ready = () => canVerifyStudyDecision("clf-c02");
  const finishElsewhere = (key) => {
    const model = JSON.parse(local.get(key));
    assert.ok(finishPractice(model));
    local.set(key, JSON.stringify(model));
    onStorage(key);
  };
  await t.test("ao recuperar o vínculo, o exame protegido da conta continua ativo", () => {
    reset();
    local.set(binding, userId);
    deniedRead = binding;
    start(a);
    assert.ok(local.has(protectedKey));
    assert.equal(ready(), false);
    deniedRead = null;
    state.view = "aws-library";
    assert.equal(ready(), false);
    state.practice = null;
    assert.equal(ready(), false, "mesmo em uma nova visita");
    finishElsewhere(protectedKey);
    assert.ok(ready());
    local.set(binding, "outra-conta");
    local.set(keyA, "{");
    assert.ok(ready(), "o histórico de outra conta não entra na decisão");
  });
  await t.test("gravar B não descarta o exame de A que ficou apenas em memória", () => {
    reset();
    deniedWrite = keyA;
    const ui = start(a);
    assert.ok(ui.storageError);
    assert.equal(ready(), false);
    start(b);
    action("request-finish");
    action("finish");
    assert.ok(ui.model.current.completedAt);
    assert.equal(ui.storageError, false);
    assert.equal(local.has(keyA), false);
    assert.equal(ui.models.get(a.id).current.completedAt, null);
    assert.equal(ready(), false);
    deniedWrite = null;
    const stored = structuredClone(ui.models.get(a.id));
    assert.ok(finishPractice(stored));
    stored.current = null;
    local.set(keyA, JSON.stringify(stored));
    assert.ok(ready(), "a conclusão do mesmo ID também vale quando já está apenas no histórico");
    assert.equal(ui.models.get(a.id).current.completedAt, null);
    local.delete(keyA);
    assert.equal(ready(), false, "a guarda não apagou o rascunho");
    assert.ok(finishPractice(ui.models.get(a.id)));
    assert.ok(ready());
  });
  await t.test("falha de leitura em B não esconde o encerramento de A em outra aba", () => {
    reset();
    start(a);
    deniedRead = practiceKey(email, b.id);
    navigate(practiceExamPath(b));
    assert.ok(state.practice.storageError);
    deniedRead = null;
    state.view = "aws-library";
    assert.equal(ready(), false);
    finishElsewhere(keyA);
    assert.ok(ready());
  });
});
