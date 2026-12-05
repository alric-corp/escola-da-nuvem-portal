import assert from "node:assert/strict";
import { test } from "node:test";
import { awsIconCatalog } from "../frontend/assets/aws-icons/catalog.js";
import { comparisonReference, getComparison } from "../frontend/aws-comparisons/index.js";
import { resolveAwsLibraryRoute } from "../frontend/aws-library-navigation.js";
import { challengeCatalogPath, challengePath, hasActiveChallengeExam } from "../frontend/aws-challenges-navigation.js";
import { challengeProgressKey, createChallengeProgress } from "../frontend/aws-challenges-storage.js";
import { evaluateChallengeChoice, placeChallengeOption, validateChallenge } from "../frontend/aws-challenges.js";
import { applicationIntegration as integration } from "../frontend/data/aws-challenges/application-integration.js";
import { storageCosts as storage } from "../frontend/data/aws-challenges/storage-costs.js";

// Doc 09 §§2.4 e 3.1 do handoff final. A matriz desta versão é uma expectativa independente dos fatos e regras.
const storageColumns = [
  "standard", "intelligent-tiering", "standard-ia", "one-zone-ia",
  "glacier-instant-retrieval", "glacier-flexible-retrieval", "glacier-deep-archive",
];
const storageMatrix = {
  fotos: [
    "", "availability", "availability earlyDeletion retrievalFee", "zoneLoss availability earlyDeletion retrievalFee",
    "availability earlyDeletion retrievalFee", "immediate availability earlyDeletion retrievalFee", "immediate availability earlyDeletion retrievalFee",
  ],
  projeto: [
    "automaticTiering", "", "earlyDeletion retrievalFee automaticTiering", "zoneLoss earlyDeletion retrievalFee automaticTiering",
    "earlyDeletion retrievalFee automaticTiering", "immediate earlyDeletion retrievalFee automaticTiering", "immediate earlyDeletion retrievalFee automaticTiering",
  ],
  relatorios: ["belowStandard", "monitoring", "", "zoneLoss", "", "immediate", "immediate"],
  fiscais: ["lowestPrice", "monitoring lowestPrice", "lowestPrice", "zoneLoss lowestPrice", "lowestPrice", "lowestPrice", ""],
};
const integrationColumns = ["sns", "sqs", "eventbridge", "step-functions", "lambda", "ec2", "api-gateway"];
const integrationMatrix = {
  distribuicao: ["", "R1 R3", "", "R3", "R3", "R3", "R1 R2 R3"],
  fila: ["R4", "", "R4", "papel", "papel", "papel", "papel"],
  processamento: ["papel", "papel", "papel", "papel", "", "R5", "papel"],
};

for (const [definition, columns, matrix] of [[storage, storageColumns, storageMatrix], [integration, integrationColumns, integrationMatrix]]) {
  test(`${definition.title} tem as células e os motivos editoriais da versão 1`, async (t) => {
    assert.equal(definition.version, 1);
    assert.deepEqual(definition.options.map(({ id }) => id), columns);
    assert.deepEqual(definition.slots.map(({ id }) => id), Object.keys(matrix));
    for (const slot of definition.slots) {
      for (const [index, option] of definition.options.entries()) {
        await t.test(`${slot.title} × ${option.name}`, () => {
          const cell = evaluateChallengeChoice(definition, slot, option);
          const reasons = matrix[slot.id][index].split(" ").filter(Boolean);
          assert.deepEqual(cell.failures, reasons);
          assert.equal(cell.ok, reasons.length === 0);
          assert.deepEqual(cell.rows.map(({ id }) => id), slot.requirements);
          for (const row of cell.rows) {
            assert.equal(row.ok, !reasons.includes("papel") && !reasons.includes(row.id));
            assert.ok(row.label && row.text);
            assert.ok(row.detail || cell.explanation);
          }
        });
      }
    }
  });
}

test("as alternativas editoriais passam no motor e aparecem juntas no resultado", () => {
  for (const report of ["standard-ia", "glacier-instant-retrieval"]) {
    const result = validateChallenge(storage, new Map([
      ["fotos", "standard"], ["projeto", "intelligent-tiering"], ["relatorios", report], ["fiscais", "glacier-deep-archive"],
    ]));
    assert.equal(result.complete, true);
    assert.equal(result.metRequirements.length, 20);
    assert.deepEqual(result.slots.map(({ validOptions }) => validOptions.map(({ id }) => id)), [
      ["standard"], ["intelligent-tiering"], ["standard-ia", "glacier-instant-retrieval"], ["glacier-deep-archive"],
    ]);
  }
  for (const distribution of ["sns", "eventbridge"]) {
    const result = validateChallenge(integration, new Map([
      ["distribuicao", distribution], ["fila", "sqs"], ["processamento", "lambda"],
    ]));
    assert.equal(result.complete, true);
    assert.deepEqual(result.metRequirements, ["distribuicao:R1", "distribuicao:R2", "distribuicao:R3", "fila:R4", "processamento:R5"]);
    assert.deepEqual(result.slots.map(({ validOptions }) => validOptions.map(({ id }) => id)), [["sns", "eventbridge"], ["sqs"], ["lambda"]]);
  }
  const partial = validateChallenge(integration, new Map([["distribuicao", "sqs"], ["fila", "__proto__"]]));
  assert.equal(partial.complete, false);
  assert.deepEqual(partial.metRequirements, ["distribuicao:R2"]);
  assert.equal(partial.slots[1].option, undefined);
});

test("o catálogo registra escopo, fontes datadas, ícones e rotas de estudo existentes", () => {
  assert.equal(resolveAwsLibraryRoute(challengeCatalogPath).challenge, "");
  assert.equal(resolveAwsLibraryRoute("saa-c03/desafios").challenge, undefined);
  assert.equal(resolveAwsLibraryRoute("clf-c02/desafios//").unknown, true);
  assert.equal(resolveAwsLibraryRoute("clf-c02/s3").service.slug, "s3");
  for (const [definition, task] of [[storage, "3.6"], [integration, "3.8"]]) {
    assert.equal(resolveAwsLibraryRoute(challengePath(definition.id)).challenge, definition.id);
    assert.equal(definition.task, task);
    assert.equal(definition.factsCheckedAt, "2026-12-05");
    assert.ok(definition.scenario && definition.domain && definition.assumptions.length && definition.hints.length && definition.explanations.length);
    for (const { icon: [kind, slug], id } of [definition, ...definition.options]) {
      assert.ok(Object.hasOwn(awsIconCatalog[kind], slug), id);
    }
    for (const [, url] of definition.references) assert.match(url, /^https:\/\/([^/]+\.)?aws\.amazon\.com\//);
    for (const ref of definition.related) {
      const [kind, id] = ref.split(":");
      assert.ok(kind === "c" ? getComparison(id) : comparisonReference([kind === "s" ? "service" : "fundamental", id]), ref);
    }
  }
  assert.equal(storage.assumptions.length, 5);
  assert.match(storage.assumptions[0][1], /us-east-1.*05\/12\/2026.*50 TB/);
  assert.match(storage.assumptionNote, /típico.*padrão.*12 horas/);
  const text = JSON.stringify(storage);
  assert.doesNotMatch(text, /menor custo total|durabilidade menor|menor durabilidade/i);
  assert.match(JSON.stringify(integration.advanced), /SSE-SQS.*SSE-KMS.*kms:Decrypt/);
});

test("copiar preserva a opção na paleta e as posições podem trocar, mover e remover", () => {
  const original = new Map([["inicio", "sns"], ["fim", "lambda"]]);
  const copy = placeChallengeOption(original, "meio", { option: "sns" });
  assert.deepEqual([...copy], [["inicio", "sns"], ["fim", "lambda"], ["meio", "sns"]]);
  const swapped = placeChallengeOption(copy, "fim", { option: "sns", from: "inicio" });
  assert.equal(swapped.get("inicio"), "lambda");
  assert.equal(swapped.get("fim"), "sns");
  const cleared = placeChallengeOption(swapped, "meio", null);
  const moved = placeChallengeOption(cleared, "meio", { option: "lambda", from: "inicio" });
  assert.equal(moved.has("inicio"), false);
  assert.equal(moved.get("meio"), "lambda");
  assert.equal(placeChallengeOption(moved, "meio", { option: "lambda" }), moved);
  assert.deepEqual([...original], [["inicio", "sns"], ["fim", "lambda"]]);
});

test("a participação local sobrevive a novas instâncias e isola conta, certificação, desafio e versão", async () => {
  const keys = new Map();
  const locksUsed = [];
  const disk = { getItem: (key) => keys.get(key), setItem: (key, value) => keys.set(key, value) };
  const locks = { request: async (name, task) => { locksUsed.push(name); return task(); } };
  const scope = { ownerId: "aluna.a", certification: "clf-c02", storage: disk, locks, now: () => Date.parse("2026-12-05T01:00Z") };
  const progress = createChallengeProgress(scope);
  assert.equal(progress.read(storage), null);
  assert.equal(await progress.record(storage, ["fotos:zoneLoss"]), true);
  const reopened = createChallengeProgress(scope);
  assert.equal(await reopened.record(storage, ["fiscais:restoration"]), true);
  assert.deepEqual(progress.read(storage), {
    id: storage.id, version: 1, lastValidatedAt: "2026-12-05T01:00:00.000Z",
    metRequirements: ["fiscais:restoration"], attempts: 2,
  });
  assert.deepEqual([...keys.keys()], [challengeProgressKey("aluna.a", "clf-c02", storage)]);
  assert.deepEqual(locksUsed, [...keys.keys(), ...keys.keys()]);
  assert.equal(reopened.read({ ...storage, version: 2 }), null);
  assert.equal(reopened.read(integration), null);
  assert.equal(createChallengeProgress({ ...scope, ownerId: "aluna.b" }).read(storage), null);
  assert.equal(createChallengeProgress({ ...scope, certification: "outra" }).read(storage), null);
});

test("registros malformados são descartados e armazenamento bloqueado conserva participação na aba", async () => {
  const blocked = {
    getItem: () => "{",
    setItem: () => { throw new Error("Sem acesso"); },
  };
  const store = createChallengeProgress({ ownerId: "conta-bloqueada", certification: "clf-c02", storage: blocked });
  assert.equal(store.read(storage), null);
  assert.equal(await store.record(storage, []), false);
  assert.equal(await store.record(storage, []), false);
  assert.equal(store.read(storage).attempts, 2);
  const demo = createChallengeProgress({ ownerId: "demo", certification: "clf-c02", memoryOnly: true, storage: blocked });
  assert.equal(await demo.record(storage, []), false);
  assert.equal(demo.read(storage).attempts, 1);
});

test("o filtro de sugestões distingue exames ativos de práticas e exames expirados", () => {
  const model = (attempt) => new Map([["banco", { activeAttempts: [attempt] }]]);
  const exam = { mode: "exam", completedAt: null, deadline: 1000 };
  assert.equal(hasActiveChallengeExam(model(exam), 999), true);
  assert.equal(hasActiveChallengeExam(model(exam), 1000), false);
  assert.equal(hasActiveChallengeExam(model({ ...exam, completedAt: 950 }), 999), false);
  assert.equal(hasActiveChallengeExam(model({ ...exam, mode: "study" }), 999), false);
});
