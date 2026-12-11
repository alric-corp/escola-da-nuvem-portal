// #106 Product UI: fronteira entre a interface e o Selection Engine / backend (OWNER_DECISION 7607801972).
// A UI só chama estes métodos. Ela não seleciona questões, não corrige e não calcula prazo.
//
// readiness() -> { status, reason?, canStart, startGeneration, sessions: [{ id, mode, index, total, deadline, completedAt?, sync }] }
//   status: "ready" | "loading" | "no-priority" | "exposure-unavailable" | "start-closed" | "legacy-api" | "unavailable" | "offline"
//   reason (no-priority): "empty-history" | "small-sample" | "no-open-errors"
// preview({ count, mode, timeLimitMinutes }) -> Preview (sem gravar nada, sem relógio)
//   { requestedCount, effectiveCount, offer: null | "preview-10" | "existing-training", eligible, banks,
//     period: { label }, coverage: { text }, origin, themes: [{ title, count }], quotas: { priority, review, consolidation },
//     themeCapRelaxed, policyVersion, catalogRevision, seed? }
// confirm(preview, { mode, timeLimitMinutes, operationId }) -> { status, session? }
//   status: "confirmed" | "suspended" | "catalog-conflict" | "offline" | "unavailable"
// read(id) -> Session | null
//   { id, mode, version, index, total, deadline|null, startedAt, lang, answers, flagged, checked, sync, assetState,
//     terminal?, slots: [{ slot, theme, multi, stem: { pt, en }, options: [{ id, pt, en }] }] }
// patch(id, changes, expectedVersion) -> { status: "saved" | "pending" | "offline" | "conflict" | "expired" | "unavailable", session }
// check(id, slot) -> { slot, correct, explanation? }   (somente prática)
// finalize(id) -> { status: "completed" | "unavailable-recoverable", result? }
// expire(id) -> { status: "completed", result }
// result: { id, mode, total, correct, incorrect, partial, omitted, percent, origin: { label }, practicedAt }
const methods = ["readiness", "preview", "confirm", "read", "patch", "check", "finalize", "expire"];

// Sem adapter válido a UI não aparece na Jornada.
export const isAdapter = (adapter) => Boolean(adapter) && methods.every((name) => typeof adapter[name] === "function");
