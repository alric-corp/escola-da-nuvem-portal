import assert from "node:assert/strict";
import { test } from "node:test";
import transferTools from "../frontend/aws-comparisons/transfer-tools.js";
import { awsLibraryService } from "../frontend/data/aws-library/index.js";
import { getFundamental } from "../frontend/data/aws-library/clf-c02/fundamentals/index.js";

const expectedScopes = {
  "storage-gateway": "in-scope",
  datasync: "context",
  "transfer-family": "out-of-scope",
  "snow-family": "context",
  "data-transfer-terminal": "context",
};

const hasText = (value) => typeof value === "string" && value.trim().length > 0;

test("a comparação de transferência distingue cinco ferramentas sem criar fichas", () => {
  const { id, initial, dimensions, participants } = transferTools;
  assert.equal(id, "ferramentas-de-transferencia");
  assert.deepEqual(initial, ["storage-gateway", "datasync"]);
  assert.equal(dimensions.length, 7);
  assert.equal(participants.length, Object.keys(expectedScopes).length);
  assert.deepEqual(new Set(participants.map((item) => item.id)), new Set(Object.keys(expectedScopes)));

  for (const item of participants) {
    assert.equal(item.scope, expectedScopes[item.id], item.id);
    assert.equal(item.values.length, dimensions.length, item.id);
    assert.equal(item.flow.length, 3, item.id);
    assert.ok(item.flow.every(hasText), item.id);
    if (item.id === "storage-gateway") {
      assert.deepEqual(item.ref, ["service", item.id]);
      assert.ok(awsLibraryService(item.ref[1]), item.id);
    } else {
      assert.equal(item.ref[0], "fundamental", item.id);
      assert.ok(getFundamental(item.ref[1]), item.id);
      assert.equal(awsLibraryService(item.id), undefined, item.id);
    }
  }

  const snow = participants.find((item) => item.id === "snow-family");
  const terminal = participants.find((item) => item.id === "data-transfer-terminal");
  assert.notDeepEqual(snow.flow, terminal.flow);
});

test("os vínculos da comparação levam à estratégia, aos bancos, aos servidores e à conectividade", () => {
  const relatedRefs = new Set(transferTools.relatedRefs.map((ref) => ref.join(":")));
  for (const id of ["dms", "transform-mgn", "direct-connect", "site-to-site-vpn"]) {
    assert.ok(relatedRefs.has("service:" + id) && awsLibraryService(id), id);
  }
  const strategies = "estrategias-de-migracao";
  assert.ok(relatedRefs.has("fundamental:" + strategies) && getFundamental(strategies));
});

test("cada ferramenta é a resposta de um cenário e as três alternativas têm justificativas próprias", () => {
  const tools = new Set(transferTools.participants.map((item) => item.id));
  const scenarios = transferTools.decisionScenarios;
  assert.equal(scenarios.length, tools.size);
  assert.equal(new Set(scenarios.map(({ id }) => id)).size, tools.size);
  assert.deepEqual(new Set(scenarios.map(({ correctId }) => correctId)), tools);

  for (const scenario of scenarios) {
    assert.match(scenario.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.ok(hasText(scenario.prompt), scenario.id);
    assert.equal(scenario.options.length, 3, scenario.id);
    const ids = scenario.options.map((option) => option.id);
    assert.equal(new Set(ids).size, ids.length, scenario.id);
    assert.ok(ids.every((id) => tools.has(id)), scenario.id);
    assert.ok(ids.includes(scenario.correctId), scenario.id);
    const explanations = scenario.options.map((option) => option.feedback);
    assert.ok(explanations.every(hasText), scenario.id);
    assert.equal(new Set(explanations).size, explanations.length, scenario.id);
  }
});
