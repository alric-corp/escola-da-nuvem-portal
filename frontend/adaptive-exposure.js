// #106: atribuições confirmadas da própria conta. O período do ranking não limita a exposição.
const channels = { traditional: "attempt", adaptive: "adaptive-attempt" };
const terminalOrAssigned = new Set(["active", "completed", "expired", "discarded"]);
const priority = { "no-evidence": 0, possible: 1, observed: 2 };

function verifiedRead(read, ownerId, certificationId) {
  if (!read || read.ownerId !== ownerId || read.certificationId !== certificationId) return "unavailable";
  const { status, records } = read;
  if (status === "ready" && Array.isArray(records)) return read.nextCursor ? "loading" : status;
  return ["loading", "offline", "legacy-api"].includes(status) ? status : "unavailable";
}

function combinedStatus(sources) {
  const values = Object.values(sources);
  return ["legacy-api", "offline", "unavailable", "loading"].find((status) => values.includes(status)) ?? "ready";
}

function confirmedRecord(record, kind, ownerId, certificationId) {
  const { data, version, id } = record ?? {};
  return record?.kind === kind && Number.isSafeInteger(version) && version >= 1 &&
    typeof id === "string" && id.length > 0 && record.confirmed !== false &&
    !["pending", "conflict"].includes(record.status) &&
    (record.ownerId === undefined || record.ownerId === ownerId) &&
    (record.certificationId === undefined || record.certificationId === certificationId) &&
    terminalOrAssigned.has(data?.status);
}

function assignments(data, adaptive) {
  if (adaptive) return (Array.isArray(data.questionRefs) ? data.questionRefs : [])
    .map((reference, index) => [reference, data.answers?.[index + 1]]);
  const { examId: sourceExamId, bankVersion, questionIds } = data;
  return (Array.isArray(questionIds) ? questionIds : [])
    .map((questionId) => [{ sourceExamId, bankVersion, questionId }, data.answers?.[questionId]]);
}

const count = (value) => Number.isSafeInteger(value) && value > 0 ? value : 0;

/**
 * Cada leitura é vinculada a ownerId/certificationId pelo canal que obteve os registros.
 * O estado ready representa uma lista confirmada e completa sob o alcance disponível, inclusive quando vazia.
 */
export function readAdaptiveExposure({ ownerId, certificationId, reads = {}, catalog }) {
  const sources = Object.fromEntries(Object.keys(channels).map((name) => [
    name, ownerId && certificationId === "clf-c02" ? verifiedRead(reads[name], ownerId, certificationId) : "unavailable",
  ]));
  const status = combinedStatus(sources);
  const exact = new Map();
  const groups = new Map();
  let unresolved = 0;
  for (const [name, kind] of Object.entries(channels)) {
    if (sources[name] !== "ready") continue;
    for (const record of reads[name].records) {
      if (!confirmedRecord(record, kind, ownerId, certificationId)) continue;
      for (const [reference, answer] of assignments(record.data, name === "adaptive")) {
        const identity = catalog.resolve(reference);
        if (!identity) { unresolved++; continue; }
        const evidence = Array.isArray(answer) && answer.length ? "observed" : "possible";
        if (priority[evidence] > priority[exact.get(identity.key) ?? "no-evidence"]) exact.set(identity.key, evidence);
        if (priority[evidence] > priority[groups.get(identity.group) ?? "no-evidence"]) groups.set(identity.group, evidence);
      }
    }
  }
  const observed = [...exact.values()].filter((evidence) => evidence === "observed").length;
  const ownedReads = Object.keys(channels).map((name) => reads[name]).filter((read) => read?.ownerId === ownerId && read.certificationId === certificationId);
  return {
    status, sources, observed, possible: exact.size - observed, unresolved,
    limited: ownedReads.some((read) => read.limited === true),
    pending: ownedReads.reduce((total, read) => total + count(read.pending), 0),
    conflicts: ownedReads.reduce((total, read) => total + count(read.conflicts), 0),
    classify: ({ group }) => groups.get(group) ?? "no-evidence",
  };
}
