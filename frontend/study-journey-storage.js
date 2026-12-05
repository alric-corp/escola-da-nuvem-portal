const schema = 1;
const slug = "[a-z0-9]+(?:-[a-z0-9]+)*";
const certificationPattern = new RegExp(`^${slug}$`);
const contentPattern = new RegExp(`^[sfc]:${slug}$`);
const versionPattern = /^[a-z0-9_.-]{1,80}$/i;
const timestamp = (value) => Number.isSafeInteger(value) && value > 0 && value <= 8.64e15;
const revision = (value) => Number.isSafeInteger(value) && value >= 0;
const isRecord = (value) => value && typeof value === "object" && !Array.isArray(value);
const contentKey = (value) => typeof value === "string" && contentPattern.test(value);
const isVersion = (value) => typeof value === "string" && versionPattern.test(value);

export const studyGoalLimits = Object.freeze({ flashcardsPerDay: 999, contentsPerWeek: 999, examsPerWeek: 999 });
const emptyGoals = () => ({ flashcardsPerDay: null, contentsPerWeek: null, examsPerWeek: null, examDate: null });
const emptyRecord = () => ({ schema, contents: {}, lastViewed: null, goals: emptyGoals(), goalsRevision: 0 });

function examDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith("0000")) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(+date) && date.toISOString().slice(0, 10) === value ? value : null;
}

export function parseStudyGoals(values) {
  if (!isRecord(values)) return null;
  const goals = emptyGoals();
  for (const [key, limit] of Object.entries(studyGoalLimits)) {
    const raw = values[key];
    if (raw == null || (typeof raw === "string" && !raw.trim())) continue;
    const value = typeof raw === "string" && /^\d+$/.test(raw.trim()) ? Number(raw) : raw;
    if (!Number.isSafeInteger(value) || value < 1 || value > limit) return null;
    goals[key] = value;
  }
  if (values.examDate != null && values.examDate !== "") {
    goals.examDate = examDate(values.examDate);
    if (goals.examDate === null) return null;
  }
  return goals;
}

function restore(raw) {
  let record;
  try { record = JSON.parse(raw); } catch { return emptyRecord(); }
  if (record?.schema !== schema) return emptyRecord();
  const contents = {};
  if (isRecord(record.contents)) {
    for (const [key, value] of Object.entries(record.contents)) {
      if (!contentKey(key) || !isRecord(value)) continue;
      const favorite = value.favorite === true;
      const studiedAt = timestamp(value.studiedAt) ? value.studiedAt : null;
      const studiedVersion = studiedAt && isVersion(value.studiedVersion) ? value.studiedVersion : null;
      if (favorite || studiedAt) contents[key] = { favorite, studiedAt, studiedVersion };
    }
  }
  const last = record.lastViewed;
  return {
    schema, contents,
    lastViewed: contentKey(last?.key) && timestamp(last.at) ? { key: last.key, at: last.at } : null,
    goals: parseStudyGoals(record.goals) || emptyGoals(),
    goalsRevision: revision(record.goalsRevision) ? record.goalsRevision : 0,
  };
}

export function studyJourneyStorageKey(ownerId, certificationId) {
  if (typeof ownerId !== "string" || !ownerId.trim() ||
      typeof certificationId !== "string" || !certificationPattern.test(certificationId)) return null;
  return `avanca.study-journey.v1:${encodeURIComponent(ownerId)}:${certificationId}`;
}

export function createStudyJourneyStorage({
  ownerId, certificationId, local, locks, memoryOnly = false, clock = Date.now, contentVersions = new Map(),
}) {
  const storageKey = studyJourneyStorageKey(ownerId, certificationId);
  let readable = Boolean(storageKey && local && !memoryOnly);
  let writable = readable && typeof locks?.request === "function";
  let cache = emptyRecord();
  const versionOf = (key) => {
    const version = contentVersions.get(key);
    return isVersion(version) ? version : null;
  };

  function latest() {
    if (readable) {
      try { cache = restore(local.getItem(storageKey)); }
      catch { readable = writable = false; }
    }
    return cache;
  }

  function snapshot(record) {
    const contents = {};
    for (const [key, { favorite, studiedAt, studiedVersion }] of Object.entries(record.contents)) {
      const compatible = !versionOf(key) || studiedVersion === versionOf(key);
      if (favorite || (studiedAt && compatible)) contents[key] = { favorite, studiedAt: compatible ? studiedAt : null };
    }
    return {
      contents,
      lastViewed: record.lastViewed && { ...record.lastViewed },
      goals: { ...record.goals },
      goalsRevision: record.goalsRevision,
    };
  }

  function persist(record) {
    cache = record;
    if (!writable) { readable = false; return; }
    try { local.setItem(storageKey, JSON.stringify(record)); }
    catch { readable = writable = false; }
  }

  async function update(operation) {
    const apply = () => {
      const previous = latest();
      const [status, next] = operation(previous);
      if (next) persist(next);
      return { status, snapshot: snapshot(next ?? previous) };
    };
    // Todas as gravações releem o registro sob o mesmo Web Lock. Sem locks,
    // a sessão usa memória para não sobrescrever mudanças de outra aba.
    if (writable) {
      try { return await locks.request(storageKey, apply); }
      catch { writable = false; }
    }
    return apply();
  }

  function changeContent(key, field, enabled) {
    const at = field === "studiedAt" && enabled ? clock() : null;
    return update((record) => {
      if (!contentKey(key) || typeof enabled !== "boolean" || (at !== null && !timestamp(at))) return ["invalid"];
      const previous = record.contents[key] ?? { favorite: false, studiedAt: null, studiedVersion: null };
      const item = { ...previous };
      if (field === "favorite") item.favorite = enabled;
      else {
        const version = versionOf(key);
        if (enabled && previous.studiedAt && previous.studiedVersion === version) return ["saved"];
        item.studiedAt = at;
        item.studiedVersion = enabled ? version : null;
      }
      if (item.favorite === previous.favorite && item.studiedAt === previous.studiedAt &&
          item.studiedVersion === previous.studiedVersion) return ["saved"];
      const contents = { ...record.contents };
      if (item.favorite || item.studiedAt) contents[key] = item;
      else delete contents[key];
      return ["saved", { ...record, contents }];
    });
  }

  function visit(key) {
    const at = clock();
    return update((record) => {
      if (!contentKey(key) || !timestamp(at)) return ["invalid"];
      if (record.lastViewed?.key === key) return ["saved"];
      if (record.lastViewed && record.lastViewed.at > at) return ["stale"];
      return ["saved", { ...record, lastViewed: { key, at } }];
    });
  }

  function saveGoals(values, expectedRevision) {
    const goals = parseStudyGoals(values);
    return update((record) => {
      if (!goals || !revision(expectedRevision)) return ["invalid"];
      if (expectedRevision !== record.goalsRevision) return ["stale"];
      if (Object.keys(goals).every((key) => goals[key] === record.goals[key])) return ["saved"];
      if (!revision(record.goalsRevision + 1)) return ["invalid"];
      return ["saved", { ...record, goals, goalsRevision: record.goalsRevision + 1 }];
    });
  }

  return {
    storageKey,
    read: () => snapshot(latest()),
    warning: () => !writable,
    visit, saveGoals,
    setFavorite: (key, enabled) => changeContent(key, "favorite", enabled),
    setStudied: (key, enabled) => changeContent(key, "studiedAt", enabled),
  };
}
