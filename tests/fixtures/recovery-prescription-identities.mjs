// Oito identidades EXCLUSIVAMENTE sintéticas para a prescrição autenticada (#165, worker D).
// Nenhum dado real: subs, e-mails (domínio .test) e planos são inventados. Não entra no bundle.
// `createPrescriptionStore` imita só o contrato de leitura GET kind=prescription&id=current da
// fonte do aluno: o sub vem do token, nunca do pedido; plano alheio ou ausente responde 404.
import { syntheticPlans } from "./recovery-synthetic-plans.mjs";

export const identities = syntheticPlans.slice(0, 8).map((plan, index) => {
  const n = String(index + 1).padStart(2, "0");
  return Object.freeze({ sub: `sint-sub-${n}`, email: `aluno${n}@example.test`, roles: ["student"], plan });
});

// Token sintético no formato que o app lê (JWT sem assinatura real): só o `sub` importa.
export const tokenFor = (identity) => "sint." +
  Buffer.from(JSON.stringify({ sub: identity.sub, token_use: "access", scope: "portal/access" })).toString("base64url") + ".sint";
export const identityByToken = (token) => identities.find((identity) => tokenFor(identity) === token);

export function createPrescriptionStore() {
  const records = new Map(identities.map((identity) => [identity.sub, { kind: "prescription", id: "current", version: 1, updatedAt: 1, data: identity.plan }]));
  return {
    // Retorna { status, body } como a API faria para o `sub` autenticado.
    read(sub, { kind, id }) {
      if (kind !== "prescription" || id !== "current") return { status: 400, body: { error: "invalid_kind" } };
      const record = records.get(sub);
      return record ? { status: 200, body: { record, serverTime: 1 } } : { status: 404, body: { error: "not_found" } };
    },
    // Como o handler real (A): a revogação grava a próxima revisão com `topics: []` e o GET segue devolvendo 200.
    revoke(sub) {
      const record = records.get(sub);
      if (!record) return;
      records.set(sub, { ...record, version: record.version + 1, data: { ...record.data, revision: record.data.revision + 1, topics: [] } });
    },
    // Reatribuição depois da revogação: nova revisão com o plano de uma identidade.
    assign(sub, plan) {
      const record = records.get(sub);
      records.set(sub, { kind: "prescription", id: "current", version: (record?.version ?? 0) + 1, updatedAt: 1,
        data: { ...plan, revision: (record?.data.revision ?? 0) + 1 } });
    },
  };
}
