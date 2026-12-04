import { flashCardKey, flashReviewDelay, nextFlashReview, recallLabels, reviewSchedule, sessionSizes } from "./aws-flashcards.js";

const schema = 1;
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

export function restoreFlashSession(raw, cardsByKey) {
  try {
    const session = JSON.parse(raw);
    if (session?.schema !== schema || typeof session.id !== "string" || !tokenPattern.test(session.id) ||
        typeof session.focus !== "boolean" || typeof session.finished !== "boolean" ||
        !Array.isArray(session.queue) || !session.queue.length || session.queue.length > Math.max(...sessionSizes) ||
        new Set(session.queue).size !== session.queue.length || !session.queue.every((key) => cardsByKey.has(key)) ||
        !Array.isArray(session.outcomes) || session.outcomes.length > session.queue.length ||
        !session.outcomes.every((value) => value === null || Object.hasOwn(recallLabels, value))) return null;
    return session;
  } catch { return null; }
}

export function flashStoragePrefix(ownerId, certificationId) {
  return `avanca.flashcards.v1.${encodeURIComponent(ownerId)}.${encodeURIComponent(certificationId)}`;
}

export function createFlashStorage({ ownerId, certificationId, local, session, locks, memoryOnly = false }) {
  const prefix = flashStoragePrefix(ownerId, certificationId);
  const sessionKey = `${prefix}.session`;
  const cache = new Map();
  let unavailable = memoryOnly || !local || !locks?.request;
  let sessionUnavailable = memoryOnly || !session;
  let activeSession;
  const keyFor = (card) => `${prefix}.${flashCardKey(card)}`;

  function review(card) {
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

  function progress(cards) {
    return new Map(cards.flatMap((card) => {
      const item = review(card);
      return item ? [[card.id, item]] : [];
    }));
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
    const save = () => {
      const current = review(card);
      if (current?.token === token) return { status: "already", record: current };
      if (!sameFlashRevision(current, expected)) return { status: "stale", record: current };
      const result = nextFlashReview(current, rating, clock());
      if (!result) return { status: "invalid" };
      const record = { schema, version: card.version, token, ...result };
      if (!unavailable) {
        try { local.setItem(key, JSON.stringify(record)); }
        catch { unavailable = true; }
      }
      cache.set(key, record);
      return { status: "saved", record };
    };
    if (!unavailable) {
      try { return await locks.request(key, save); }
      catch { unavailable = true; }
    }
    return save();
  }

  return {
    prefix, review, progress, rate, loadSession, saveSession,
    warning: () => ({ progress: unavailable, session: sessionUnavailable }),
  };
}
