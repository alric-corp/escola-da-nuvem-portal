import assert from "node:assert/strict";
import { test } from "node:test";
import { awsLibraryCertifications } from "../frontend/data/aws-library/index.js";
import { fundamentals } from "../frontend/data/aws-library/clf-c02/fundamentals/index.js";
import {
  wellArchitectedWaveAScenarios as cases, wellArchitectedPillars, wellArchitectedPrinciples,
  validateWellArchitectedScenarios as validate,
} from "../frontend/data/aws-library/visual/well-architected-v2.js";
import { wellArchitectedFlows as diagrams } from "../frontend/data/aws-library/visual/well-architected-flows.js";

globalThis.location ??= { hostname: "portal.test", search: "", href: "https://portal.test/" };
const { parseVisual } = await import("../frontend/aws-visual-flows.js");
const { fundamentalsPage } = await import("../frontend/pages/aws-fundamentals.js");

const [certification] = awsLibraryCertifications;
const topic = "well-architected";
const render = (id, visible) => fundamentalsPage(certification, id, {}, undefined, undefined, visible);
const decisions = {
  A01: ["Excelência operacional", 1, "OP2 REL5"],
  A02: ["Excelência operacional", 0, "OP1 OP3 REL5"],
  A03: ["Segurança", 2, "SEG1 SEG4 SEG6"],
  A04: ["Segurança", 0, "SEG3 SEG5"],
  A05: ["Confiabilidade", 1, "REL1 REL2 REL3"],
  A06: ["Confiabilidade", 2, "REL3"],
};

test("#327 · a matriz aprovada sustenta as seis decisões, consequências e princípios bilíngues", () => {
  assert.deepEqual(cases.map(({ id }) => id), Object.keys(decisions));
  assert.deepEqual(Object.keys(diagrams).sort(), Object.keys(decisions));
  assert.equal(validate(cases), cases);
  assert.equal(Object.keys(wellArchitectedPrinciples).length, 36);
  for (const item of cases) {
    const { id, title, requirement, options, principles, secondaryEffects: contrast, tradeoff, sources } = item;
    const pillar = wellArchitectedPillars[item.primaryPillars[0]].portuguese;
    const [expected, answer, codes] = decisions[id];
    assert.equal(pillar, expected, id);
    assert.equal(new Set(options.map(({ label }) => label)).size, 3, id);
    assert.deepEqual(item.accepted, [options[answer].id], id);
    assert.ok(options.every(({ feedback }) => feedback && !feedback.startsWith("Aceita")), id);
    assert.ok(![title, requirement, ...options.map((o) => o.label)].some((text) => text.includes(pillar)), id);
    assert.deepEqual(principles, codes.split(" "), id);
    for (const code of principles) {
      const { portuguese, english, editorial } = wellArchitectedPrinciples[code];
      assert.ok(portuguese && english && portuguese !== english && item.applications[code], code);
      assert.equal(editorial, code === "REL5", code);
    }
    assert.ok(contrast.includes(pillar) && tradeoff, id);
    assert.ok(sources.length && sources.every(({ url }) => new URL(url).origin === "https://docs.aws.amazon.com"), id);
  }
});

test("#327 · todos os percursos têm texto equivalente e referências visuais reais, sem fallback silencioso", () => {
  for (const [id, stages] of Object.entries(diagrams)) {
    assert.notDeepEqual(stages.before, stages.after, id);
    for (const segments of [stages.before, stages.after]) {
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
      assert.ok(lab.includes(item.requirement), id);
      for (const { label } of options) assert.ok(lab.includes(label), id);
      const hidden = [...item.primaryPillars.map((key) => wellArchitectedPillars[key].portuguese), item.secondaryEffects, item.tradeoff,
        ...principles.flatMap((key) => {
          const { english, portuguese } = wellArchitectedPrinciples[key];
          return [portuguese, english, item.applications[key]];
        }),
        ...options.map(({ feedback }) => feedback), item.afterArchitecture.caption];
      for (const text of hidden) assert.ok(!lab.includes(text), id + " antecipou " + text);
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

test("#327 · histórico ausente difere de tentativa ilegível, inclusive nas fontes locais com sync", async (t) => {
  const { state } = await import("../frontend/state.js");
  const { setLearningSession } = await import("../frontend/learning-sync.js");
  const { canVerifyStudyDecision } = await import("../frontend/handlers/practice.js");
  const { freshPractice, startPractice, practiceKey, ownedPracticePrefix } = await import("../frontend/practice.js");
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
  state.practice = { owner: userId, sync: null, legacyKey: true, storageError: true, models: new Map([[bank, model]]) };
  assert.equal(ready(), false, "ainda há um exame em memória depois de uma falha de gravação");
  state.practice = null;
  setLearningSession({ subject: userId, hasLoaded: () => true, records: () => [], pending: () => [], now: () => now, stop() {} });
  local.set(binding, userId);
  verify(legacy, model);
  verify("avanca.practice-sub.v1." + userId + "." + bank, model);
  verify(ownedPracticePrefix(userId, bank) + model.current.id, model.current);
  blocked = "enumeration";
  assert.equal(ready(), false);
  blocked = "";
  assert.ok(ready());
});
