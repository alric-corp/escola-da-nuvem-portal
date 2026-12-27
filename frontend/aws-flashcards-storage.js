import {
  classifyFlashPresentation, flashCardKey, flashReentryLimit, flashReviewDelay, flashSessionSchema,
  nextFlashReview, recallLabels, reviewSchedule, sessionSizes,
} from "./aws-flashcards.js";

const schema = 1;
const cardKeyPattern = /^[a-z0-9-]{1,100}\.v([1-9][0-9]{0,9})$/;
const tokenPattern = /^[a-z0-9-]{1,100}$/i;
const positiveTime = (value) => Number.isSafeInteger(value) && value > 0 && value <= 8.64e15;
export const sameFlashRevision = (a, b) => (a?.token ?? null) === (b?.token ?? null);

export function restoreFlashReview(raw, version) {
  try {
    const item = JSON.parse(raw);
    if (item?.schema !== schema || item.version !== version ||
        !Number.isInteger(item.stage) || item.stage < -1 || item.stage >= reviewSchedule.stages.length ||
        !Object.hasOwn(recallLabels, item.rating) || !positiveTime(item.reviewedAt) || !positiveTime(item.dueAt) ||
        item.dueAt <= item.reviewedAt || !Number.isSafeInteger(item.count) || item.count < 1 ||
        !tokenPattern.test(item.token) || typeof item.token !== "string") return null;
    if ((item.rating === "missed" && item.stage !== -1) || (item.rating === "recalled" && item.stage < 0)) return null;
    return item.dueAt === item.reviewedAt + flashReviewDelay(item.stage, item.rating) ? item : null;
  } catch { return null; }
}

function validFlashReentries({ queue, outcomes, reentries }) {
  if (!Array.isArray(reentries) || reentries.length > outcomes.length * flashReentryLimit) return false;
  const lastByCard = new Map();
  let position = 0;
  for (const { after, key, rating } of reentries) {
    const first = queue.indexOf(key);
    const previous = lastByCard.get(key);
    const count = (previous?.count ?? 0) + 1;
    if (!Number.isSafeInteger(after) || after < position || after > outcomes.length ||
        first < 0 || first >= after || outcomes[first] !== "missed" ||
        !Object.hasOwn(recallLabels, rating) || previous?.rating === "recalled" || count > flashReentryLimit) return false;
    lastByCard.set(key, { count, rating });
    position = after;
  }
  return true;
}

export function restoreFlashSession(raw, cardsByKey) {
  try {
    const session = JSON.parse(raw);
    if (![schema, flashSessionSchema].includes(session?.schema) || typeof session.id !== "string" || !tokenPattern.test(session.id) ||
        typeof session.focus !== "boolean" || typeof session.finished !== "boolean" ||
        !Array.isArray(session.queue) || !session.queue.length || session.queue.length > Math.max(...sessionSizes) ||
        new Set(session.queue).size !== session.queue.length || !session.queue.every((key) => cardsByKey.has(key)) ||
        !Array.isArray(session.outcomes) || session.outcomes.length > session.queue.length ||
        !session.outcomes.every((value) => value === null || Object.hasOwn(recallLabels, value)) ||
        (session.practice !== undefined && (!Array.isArray(session.practice) ||
          !session.practice.every((key) => session.queue.includes(key))))) return null;
    if (session.schema === schema) return { ...session, schema: flashSessionSchema, reentries: [] };
    return validFlashReentries(session) ? session : null;
  } catch { return null; }
}

export function flashStoragePrefix(ownerId, certificationId) {
  return `avanca.flashcards.v1.${encodeURIComponent(ownerId)}.${encodeURIComponent(certificationId)}`;
}

const reviewData = ({ rating, stage, reviewedAt, dueAt, count }) => ({ rating, stage, reviewedAt, dueAt, count });
const hasRemoteRevision = (review) => Number.isSafeInteger(review?.remoteRevision) && review.remoteRevision > 0;

export function hasUnconfirmedFlashReview(local, confirmed) {
  return Boolean(local && !hasRemoteRevision(local) && (!confirmed || local.reviewedAt > confirmed.reviewedAt ||
    (local.reviewedAt === confirmed.reviewedAt && local.count > confirmed.count)));
}

export function flashReviewImports({ ownerId, certificationId, local }) {
  if (!ownerId || !local) return [];
  const prefix = flashStoragePrefix(ownerId, certificationId) + ".";
  const imports = [];
  try {
    for (let index = 0; index < local.length; index++) {
      const key = local.key(index);
      if (!key?.startsWith(prefix)) continue;
      const id = key.slice(prefix.length);
      const version = Number(id.match(cardKeyPattern)?.[1]);
      if (!version) continue;
      const record = restoreFlashReview(local.getItem(key), version);
      if (record && !hasRemoteRevision(record)) imports.push({ kind: "flashcard", id, data: reviewData(record) });
    }
  } catch { /* Preserve the entries that could be read. */ }
  return imports;
}

function sameReviewData(local, remote) {
  return local && Object.entries(reviewData(remote)).every(([field, value]) => local[field] === value);
}

function confirmedReview(record, version, localReview) {
  if (!record) return null;
  const token = sameReviewData(localReview, record.data) ? localReview.token : `remote-${record.version}`;
  const candidate = { schema, version, token, remoteRevision: record.version, ...reviewData(record.data) };
  return restoreFlashReview(JSON.stringify(candidate), version);
}

const mirrored = new WeakMap();

export function mirrorConfirmedFlashReviews(sync, { local, locks, certificationId }) {
  if (!local || !locks?.request) return;
  const seen = mirrored.get(sync) ?? new Map();
  mirrored.set(sync, seen);
  const prefix = flashStoragePrefix(sync.ownerId, certificationId) + ".";
  for (const record of sync.records("flashcard")) {
    const version = Number(record.id.match(cardKeyPattern)?.[1]);
    if (!version || (seen.get(record.id) ?? 0) >= record.version) continue;
    seen.set(record.id, record.version);
    const key = prefix + record.id;
    locks.request(key, () => {
      const raw = local.getItem(key);
      const localReview = restoreFlashReview(raw, version);
      const confirmed = confirmedReview(record, version, localReview);
      const same = sameReviewData(localReview, record.data);
      if (confirmed && (raw === null || same || hasRemoteRevision(localReview) && localReview.remoteRevision < record.version)) {
        local.setItem(key, JSON.stringify(confirmed));
      }
    }).catch(() => {});
  }
}

export function createFlashStorage({ ownerId, certificationId, local, session, locks, memoryOnly = false, sync = null }) {
  if (memoryOnly || certificationId !== "clf-c02" || sync?.ownerId !== ownerId) sync = null;
  const prefix = flashStoragePrefix(ownerId, certificationId);
  const gesturePrefix = prefix.replace("avanca.flashcards.v1.", "avanca.flashcards.sync.v1.");
  const sessionKey = `${prefix}.session`;
  const cache = new Map();
  const gestures = new Map();
  let unavailable = memoryOnly || !local || !locks?.request;
  let sessionUnavailable = memoryOnly || !session;
  let activeSession;
  const keyFor = (card) => `${prefix}.${flashCardKey(card)}`;

  function localReview(card) {
    const key = keyFor(card);
    if (!unavailable) {
      try {
        const record = restoreFlashReview(local.getItem(key), card.version);
        cache.set(key, record);
        return record;
      } catch { unavailable = true; }
    }
    return cache.get(key) || null;
  }

  function review(card) {
    const legacy = localReview(card);
    if (!sync) return legacy;
    const id = flashCardKey(card);
    const remote = sync.record("flashcard", id);
    const provisional = sync.pending("flashcard", id).findLast(({ command, status }) =>
      command.action === "review" && status !== "conflict" && command.expectedVersion >= (remote?.version ?? 0));
    return provisional?.optimistic ?? confirmedReview(remote, card.version, legacy) ?? legacy;
  }

  function gesture(card) {
    const id = flashCardKey(card);
    if (!unavailable) {
      try {
        const value = JSON.parse(local.getItem(`${gesturePrefix}.${id}`));
        if (value && typeof value.token === "string" && tokenPattern.test(value.token) &&
            Object.hasOwn(recallLabels, value.rating)) return value;
      } catch { /* Try the copy from this tab. */ }
    }
    return gestures.get(id);
  }

  function recoveredRating(card, token) {
    if (sync) {
      const pending = sync.pending("flashcard", flashCardKey(card)).find(({ optimistic }) => optimistic?.token === token);
      if (pending) return pending.optimistic.rating;
      const attempted = gesture(card);
      if (attempted?.token === token) return attempted.rating;
    }
    const local = localReview(card);
    return local?.token === token ? local.rating : null;
  }

  function confirmation(card, token) {
    const id = flashCardKey(card);
    const operation = sync?.pending("flashcard", id).find(({ optimistic }) => optimistic?.token === token);
    if (operation) return { status: operation.status === "conflict" ? "conflict" : "pending", record: operation.optimistic };
    const remote = confirmedReview(sync?.record("flashcard", id), card.version, localReview(card));
    return { status: remote ? "confirmed" : "pending", record: remote };
  }

  function progress(cards) {
    return new Map(cards.flatMap((card) => {
      const item = review(card);
      return item ? [[card.id, item]] : [];
    }));
  }

  // Um registro ausente lido com sucesso entra no cache como null. Uma chave ainda não lida
  // após falha do armazenamento pode conter histórico e não pode contar como cartão novo.
  function localReviewKnown(card) {
    return memoryOnly || cache.has(keyFor(card));
  }

  function hasLocalProgress(cards) {
    return cards.every(localReviewKnown);
  }

  function confirmedAgenda(cards) {
    if (!sync) return null;
    const byKey = new Map(cards.map((card) => [flashCardKey(card), card]));
    const confirmed = new Map();
    for (const record of sync.records("flashcard")) {
      const card = byKey.get(record.id);
      const item = card && confirmedReview(record, card.version, null);
      if (item) confirmed.set(card.id, item);
    }
    const pending = new Set();
    const conflicts = new Set();
    for (const { command, status } of sync.pending("flashcard")) {
      if (byKey.has(command.id)) (status === "conflict" ? conflicts : pending).add(command.id);
    }
    const localOnly = [...byKey].filter(([key, card]) => !pending.has(key) && !conflicts.has(key) &&
      hasUnconfirmedFlashReview(localReview(card), confirmed.get(card.id))).length;
    return { progress: confirmed, loading: !sync.hasLoaded("flashcard"), pending: pending.size, conflicts: conflicts.size, localOnly };
  }

  function saveSession(value) {
    activeSession = value;
    if (sessionUnavailable) return;
    try {
      if (value) session.setItem(sessionKey, JSON.stringify(value));
      else session.removeItem(sessionKey);
    } catch { sessionUnavailable = true; }
  }

  function loadSession(cardsByKey) {
    if (activeSession === undefined && !sessionUnavailable) {
      try { activeSession = restoreFlashSession(session.getItem(sessionKey), cardsByKey); }
      catch { sessionUnavailable = true; }
    }
    return activeSession || null;
  }

  async function rate(card, expected, rating, token, clock = Date.now) {
    if (typeof token !== "string" || !tokenPattern.test(token)) return { status: "invalid" };
    const key = keyFor(card);
    const save = async () => {
      const current = review(card);
      const previousRating = recoveredRating(card, token);
      if (previousRating) {
        const receipt = sync ? confirmation(card, token) : { status: "already" };
        return { status: "already", record: receipt.record ?? current, rating: previousRating };
      }
      if (!sameFlashRevision(current, expected)) return { status: "stale", record: current };
      // Revalida a elegibilidade na fonte e no relógio dentro do lock: antes do vencimento a avaliação não gera comando.
      const now = clock();
      const id = flashCardKey(card);
      if (classifyFlashPresentation({
        record: current, now, sourceKnown: !sync || sync.hasLoaded("flashcard"),
        blocked: Boolean(sync?.pending("flashcard", id).length),
      }) === "practice") return { status: "practice", record: current };
      const result = nextFlashReview(current, rating, now);
      if (!result) return { status: "invalid" };
      const record = { schema, version: card.version, token, ...result };
      if (sync) {
        // If this card was reviewed before sync was enabled, store its starting
        // schedule before the incremental review, even during initial offline use.
        const source = localReview(card);
        let expectedVersion = sync.nextVersion("flashcard", id) || (hasRemoteRevision(source) ? source.remoteRevision : 0);
        if (!expectedVersion && source && !hasRemoteRevision(source)) {
          await sync.importRecord("flashcard", id, reviewData(source));
          const latest = review(card);
          if (!sameFlashRevision(latest, current)) return { status: "stale", record: latest };
          expectedVersion = sync.nextVersion("flashcard", id);
        }
        // A starting schedule that couldn't be persisted remotely must stay local.
        const operationId = (!source || expectedVersion) && sync.enqueue({
          kind: "flashcard", id, action: "review", expectedVersion, data: { rating },
        }, { optimistic: record });
        if (operationId) {
          const attempted = { token, rating };
          gestures.set(id, attempted);
          if (!unavailable) {
            try { local.setItem(`${gesturePrefix}.${id}`, JSON.stringify(attempted)); }
            catch { /* The review itself is persisted in the sync queue. */ }
          }
          return { status: "pending", record };
        }
      }
      if (!unavailable) {
        try { local.setItem(key, JSON.stringify(record)); }
        catch { unavailable = true; }
      }
      cache.set(key, record);
      return { status: sync ? "local" : "saved", record };
    };
    if (!unavailable) {
      try { return await locks.request(key, save); }
      catch { unavailable = true; }
    }
    return save();
  }

  return {
    prefix, review, progress, localReviewKnown, hasLocalProgress, confirmedAgenda, rate,
    recoveredRating, confirmation, loadSession, saveSession,
    warning: () => ({ progress: unavailable, session: sessionUnavailable }),
  };
}
