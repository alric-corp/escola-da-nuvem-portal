// Isolamento da fonte autenticada (#165, worker D): oito identidades sintéticas lendo contra um repositório
// em memória. A matriz 8x8 vale para o stub do contrato; a matriz contra o backend real fica em
// backend/tests (etapa 2). Só dados sintéticos.
import assert from "node:assert/strict";
import test from "node:test";
import { validateRecoveryPlan } from "../frontend/recovery-contract.js";
import { createRecoverySource } from "../frontend/recovery-source.js";
import { createPrescriptionStore, identities } from "./fixtures/recovery-prescription-identities.mjs";

const failure = (status) => Object.assign(new Error("falha"), { status });
const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

// `get` como learning.get: o sub autenticado é o do chamador, nunca um parâmetro do pedido.
const getAs = (store, sub) => async (kind, id) => {
  const { status, body } = store.read(sub, { kind, id });
  if (status !== 200) throw failure(status);
  return body;
};

async function viewFor(store, sub) {
  const source = createRecoverySource({ get: getAs(store, sub), validate: validateRecoveryPlan });
  source.sync({ owner: sub, active: true, examActive: false });
  await tick(); await tick();
  return source.view();
}

test("as oito identidades são distintas e sem dado real", () => {
  assert.equal(identities.length, 8);
  assert.equal(new Set(identities.map((i) => i.sub)).size, 8);
  assert.equal(new Set(identities.map((i) => i.plan.planId)).size, 8);
  for (const identity of identities) assert.match(identity.email, /@example\.test$/);
});

test("matriz 8x8: cada identidade vê só o próprio plano", async () => {
  const store = createPrescriptionStore();
  for (const reader of identities) {
    const view = await viewFor(store, reader.sub);
    assert.equal(view.status, "ready", reader.sub);
    assert.equal(view.plan.planId, reader.plan.planId, reader.sub);
    for (const other of identities.filter((i) => i !== reader)) assert.notEqual(view.plan.planId, other.plan.planId);
  }
});

test("leitura com sub desconhecido ou plano revogado vira 'sem plano' sem vazar outro", async () => {
  const store = createPrescriptionStore();
  assert.equal((await viewFor(store, "sint-sub-99")).status, "absent");
  store.revoke(identities[2].sub);
  const revoked = await viewFor(store, identities[2].sub);
  assert.deepEqual([revoked.status, revoked.plan], ["absent", null]);
  assert.equal((await viewFor(store, identities[3].sub)).status, "ready");
});

test("troca de conta na mesma instância descarta o plano anterior", async () => {
  const store = createPrescriptionStore();
  let current = identities[0].sub;
  const source = createRecoverySource({ get: (kind, id) => getAs(store, current)(kind, id), validate: validateRecoveryPlan });
  source.sync({ owner: current, active: true, examActive: false });
  await tick(); await tick();
  assert.equal(source.view().plan.planId, identities[0].plan.planId);
  current = identities[1].sub;
  source.sync({ owner: current, active: true, examActive: false });
  assert.equal(source.view().plan, null);
  await tick(); await tick();
  assert.equal(source.view().plan.planId, identities[1].plan.planId);
});

test("sem conta ou fora da Jornada não há leitura", async () => {
  let calls = 0;
  const source = createRecoverySource({ get: async () => { calls += 1; throw failure(404); }, validate: validateRecoveryPlan });
  source.sync({ owner: null, active: true, examActive: false });
  source.sync({ owner: "sint-sub-01", active: false, examActive: false });
  await tick();
  assert.equal(calls, 0);
});
