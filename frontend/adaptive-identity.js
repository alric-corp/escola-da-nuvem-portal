// #106: identidade editorial do catálogo, independente da origem de exibição do simulado.
export const adaptivePolicyVersion = "clf-adaptive-selection/1";
const token = /^[a-zA-Z0-9][a-zA-Z0-9._:-]{0,127}$/;
const editorialHash = /^[0-9a-f]{64}$/;
export const adaptiveSeed = /^[0-9a-f]{32}$/;
const themeRef = /^[sfc]:[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const compareText = (a, b) => a < b ? -1 : a > b ? 1 : 0;
const isToken = (value) => typeof value === "string" && token.test(value);
const isQuestionId = (value) => Number.isSafeInteger(value) && value > 0;
const refKey = (sourceExamId, bankVersion, questionId) => JSON.stringify([sourceExamId, bankVersion, questionId]);

export function compareAdaptiveIdentity(a, b) {
  return compareText(a.bankId, b.bankId) || compareText(a.bankVersion, b.bankVersion) || a.questionId - b.questionId;
}

function catalogIdentity({ bankId, bankVersion, questionId }) {
  return { bankId, bankVersion, questionId, key: refKey(bankId, bankVersion, questionId) };
}

function addIdentity(identities, aliases, row) {
  const { sourceExamId, bankId, bankVersion, questionId, lineage } = row;
  if (![sourceExamId, bankId, bankVersion].every(isToken) || !isQuestionId(questionId) ||
      (lineage != null && !isToken(lineage))) throw new TypeError("Identidade de questão inválida no catálogo adaptativo.");

  const canonical = catalogIdentity(row);
  const alias = refKey(sourceExamId, bankVersion, questionId);
  const identity = identities.get(canonical.key) ?? { ...canonical, lineage: null, candidate: null };
  if ((aliases.has(alias) && aliases.get(alias) !== identity) ||
      (lineage && identity.lineage && identity.lineage !== lineage)) {
    throw new TypeError("Identidades ou linhagens editoriais divergentes no catálogo adaptativo.");
  }
  if (lineage) identity.lineage = lineage;
  identities.set(canonical.key, identity);
  aliases.set(alias, identity);
  return identity;
}

function addCandidate(identity, row) {
  const { sourceExamId, editorialRevision, primaryRefs } = row;
  // Uma versão histórica pode resolver exposição sem que seu conteúdo esteja disponível para novo início.
  if (row.available === false || typeof editorialRevision !== "string" || !editorialHash.test(editorialRevision)) return;
  if (!Array.isArray(primaryRefs) || !primaryRefs.every((ref) => typeof ref === "string" && themeRef.test(ref))) {
    throw new TypeError("Referências principais inválidas no catálogo adaptativo.");
  }
  const refs = [...new Set(primaryRefs)].sort(compareText);
  const current = identity.candidate;
  if (current && (current.editorialRevision !== editorialRevision || current.primaryRefs.join() !== refs.join())) {
    throw new TypeError("Revisões ou temas principais divergentes para a mesma questão.");
  }
  if (!current || compareText(sourceExamId, current.sourceExamId) < 0) {
    identity.candidate = { sourceExamId, editorialRevision, primaryRefs: refs };
  }
}

/**
 * entries contém a projeção editorial da revisão vigente, com aliases e identidades históricas quando conhecidos.
 * Linhagens equivalentes são explícitas. Uma versão de banco não é inferida do nome do simulado.
 */
export function indexAdaptiveCatalog({ catalogRevision, entries, contrastByTopic = {}, topicTitles = {} } = {}) {
  if (!isToken(catalogRevision) || !Array.isArray(entries)) throw new TypeError("Catálogo adaptativo inválido.");
  const identities = new Map();
  const aliases = new Map();
  for (const row of entries) addCandidate(addIdentity(identities, aliases, row), row);

  const candidates = [];
  for (const identity of identities.values()) {
    identity.group = identity.lineage ? JSON.stringify(["lineage", identity.lineage]) : identity.key;
    if (identity.candidate?.primaryRefs.length) {
      const { bankId, bankVersion, questionId, key, group, candidate } = identity;
      candidates.push({ bankId, bankVersion, questionId, key, group, ...candidate });
    }
  }
  function resolve(reference) {
    const { sourceExamId, bankVersion, questionId } = reference ?? {};
    if (!isToken(sourceExamId) || !isToken(bankVersion) || !isQuestionId(questionId)) return undefined;
    return aliases.get(refKey(sourceExamId, bankVersion, questionId));
  }
  return { catalogRevision, candidates, resolve, contrastByTopic, topicTitles };
}

async function adaptiveHash(value) {
  const bytes = new TextEncoder().encode(JSON.stringify(value));
  const hash = await globalThis.crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export const adaptiveItemHash = (seed, phase, { bankId, bankVersion, questionId }) =>
  adaptiveHash([adaptivePolicyVersion, seed, phase, bankId, bankVersion, questionId]);

// O servidor atribui a ordem efetiva das opções, o perfil de correção e o localizador de conteúdo.
export function adaptiveManifestHash({ manifestVersion, gradingVersion, mode, timeLimitMinutes, effectiveCount, selection, slots }) {
  const { source, from, until, filters, catalogRevision, policyVersion, seed } = selection;
  return adaptiveHash([
    manifestVersion, gradingVersion, mode, timeLimitMinutes, effectiveCount,
    [source, from, until, [filters.mode, filters.difficulty, filters.type], catalogRevision, policyVersion, seed ?? null],
    slots.map(({ sourceExamId, bankVersion, questionId, editorialRevision, creditedTheme, optionOrder, editorialAsset }) => [
      sourceExamId, bankVersion, questionId, editorialRevision, creditedTheme ?? null, optionOrder,
      editorialAsset.releaseId, editorialAsset.sha256,
    ]),
  ]);
}
