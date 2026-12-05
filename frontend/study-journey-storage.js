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
const goalsId = "study-goals";
const emptyContent = () => ({ favorite: false, studiedAt: null, studiedVersion: null });
const goalsData = (value) => ({ schemaVersion: 1, category: "goal", value });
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
    ...(isRecord(record.remoteWrites) ? { remoteWrites: record.remoteWrites } : {}),
  };
}

export function studyJourneyStorageKey(ownerId, certificationId) {
  if (typeof ownerId !== "string" || !ownerId.trim() ||
      typeof certificationId !== "string" || !certificationPattern.test(certificationId)) return null;
  return `avanca.study-journey.v1:${encodeURIComponent(ownerId)}:${certificationId}`;
}

function withRemoteWrite(record, kind, id, queued) {
  // A previously synchronized local store can outlive a disabled feature flag.
  // Keep explicit local changes available for migration when sync is re-enabled.
  return { ...record, remoteWrites: { ...record.remoteWrites, [`${kind}:${id}`]: Boolean(queued) } };
}

export async function migrateStudyJourney(sync, local) {
  let record;
  try {
    const storage = local ?? globalThis.localStorage;
    record = restore(storage?.getItem(studyJourneyStorageKey(sync.subject, sync.certification)));
  } catch { return; }
  const writes = record.remoteWrites ?? {};
  const readings = new Map();
  for (const [id, item] of Object.entries(record.contents)) {
    if (item.favorite && !writes[`favorite:${id}`]) {
      await sync.importRecord("favorite", id, { active: true });
    }
    if (item.studiedAt && !writes[`studied:${id}`]) {
      readings.set(id, { studied: true, studiedAt: item.studiedAt,
        ...(item.studiedVersion ? { studiedVersion: item.studiedVersion } : {}) });
    }
  }
  for (const [field, queued] of Object.entries(writes)) {
    if (queued !== false) continue;
    const separator = field.indexOf(":");
    const kind = field.slice(0, separator);
    const id = field.slice(separator + 1);
    if (!contentKey(id)) continue;
    if (kind === "favorite" && !record.contents[id]?.favorite) {
      await sync.importRecord("favorite", id, { active: false });
    } else if (kind === "studied" && !record.contents[id]?.studiedAt) {
      readings.set(id, { studied: false });
    }
  }
  const last = record.lastViewed;
  if (last && !writes[`visit:${last.key}`]) {
    readings.set(last.key, { ...readings.get(last.key), lastReadAt: last.at });
  }
  for (const [id, data] of readings) await sync.importRecord("reading", id, data);
  if (record.goalsRevision > 0 && !writes[`goals:${goalsId}`]) {
    await sync.importRecord("journey", goalsId, goalsData(record.goals));
  }
}

function optimisticCommands(sync, kind) {
  const conflicts = new Set();
  const commands = [];
  for (const entry of sync.pending(kind)) {
    const { command, status, optimistic } = entry;
    if (status === "conflict") conflicts.add(command.id);
    if (conflicts.has(command.id) || command.action !== "set") continue;
    if ((sync.record(kind, command.id)?.version ?? 0) > command.expectedVersion) continue;
    commands.push({ id: command.id, ...command.data, ...optimistic });
  }
  return commands;
}

function project(record, sync) {
  if (!sync) return record;
  const contents = { ...record.contents };
  let lastViewed = record.lastViewed;
  const favorite = (id, active) => {
    if (contentKey(id) && typeof active === "boolean") {
      contents[id] = { ...(contents[id] ?? emptyContent()), favorite: active };
    }
  };
  const reading = (id, { studied, studiedAt, studiedVersion, lastReadAt }) => {
    if (!contentKey(id)) return;
    if (typeof studied === "boolean") {
      const item = contents[id] ?? emptyContent();
      contents[id] = { ...item, studied, studiedAt: studied && timestamp(studiedAt) ? studiedAt : null,
        studiedVersion: studied && isVersion(studiedVersion) ? studiedVersion : null };
    }
    if (timestamp(lastReadAt) && (!lastViewed || lastReadAt >= lastViewed.at)) {
      lastViewed = { key: id, at: lastReadAt };
    }
  };
  for (const remote of sync.records("favorite")) favorite(remote.id, remote.data.active);
  for (const remote of sync.records("reading")) reading(remote.id, remote.data);
  for (const pending of optimisticCommands(sync, "favorite")) favorite(pending.id, pending.active);
  for (const { id, ...data } of optimisticCommands(sync, "reading")) reading(id, data);
  const remoteGoals = sync.record("journey", goalsId)?.data?.value;
  const pendingGoals = optimisticCommands(sync, "journey").filter(({ id }) => id === goalsId).at(-1)?.value;
  const goals = parseStudyGoals(pendingGoals ?? remoteGoals) ?? record.goals;
  const goalsRevision = `${record.goalsRevision}:${sync.nextVersion("journey", goalsId)}`;
  return { contents, lastViewed, goals, goalsRevision };
}

export function createStudyJourneyStorage({
  ownerId, certificationId, local, locks, memoryOnly = false, clock = Date.now, contentVersions = new Map(), sync = null,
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
    const visible = project(record, sync);
    const contents = {};
    for (const [key, { favorite, studied, studiedAt, studiedVersion }] of Object.entries(visible.contents)) {
      const compatible = !versionOf(key) || studiedVersion === versionOf(key);
      if (!favorite && !((studied || studiedAt) && compatible)) continue;
      contents[key] = { favorite, studiedAt: compatible ? studiedAt : null };
      if (studied && compatible && !studiedAt) contents[key].studied = true;
    }
    return {
      contents,
      lastViewed: visible.lastViewed && { ...visible.lastViewed },
      goals: { ...visible.goals },
      goalsRevision: visible.goalsRevision,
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
      const previous = project(record, sync).contents[key] ?? emptyContent();
      const item = { ...(record.contents[key] ?? emptyContent()) };
      const version = versionOf(key);
      let kind, data, optimistic;
      if (field === "favorite") {
        if (enabled === previous.favorite) return ["saved"];
        kind = "favorite";
        data = { active: enabled };
        item.favorite = enabled;
      } else {
        if (enabled && previous.studiedAt && (!version || previous.studiedVersion === version)) return ["saved"];
        if (!enabled && !(previous.studied || previous.studiedAt)) return ["saved"];
        kind = "reading";
        data = { studied: enabled, ...(enabled && version ? { studiedVersion: version } : {}) };
        item.studiedAt = at;
        item.studiedVersion = enabled ? version : null;
        optimistic = { studiedAt: item.studiedAt, studiedVersion: item.studiedVersion };
      }
      const contents = { ...record.contents };
      if (item.favorite || item.studiedAt) contents[key] = item;
      else delete contents[key];
      let next = { ...record, contents };
      if (sync) {
        const queued = sync.enqueue({ kind, id: key, action: "set", data,
          expectedVersion: sync.nextVersion(kind, key) }, { optimistic });
        next = withRemoteWrite(next, kind === "reading" ? "studied" : "favorite", key, queued);
        if (!queued) return ["local-only", next];
      } else if (record.remoteWrites) {
        next = withRemoteWrite(next, kind === "reading" ? "studied" : "favorite", key, false);
      }
      return ["saved", next];
    });
  }

  function visit(key) {
    const at = clock();
    return update((record) => {
      if (!contentKey(key) || !timestamp(at)) return ["invalid"];
      if (record.lastViewed?.key === key && (!sync || record.lastViewed.at >= at)) return ["saved"];
      if (record.lastViewed && record.lastViewed.at > at) return ["stale"];
      let next = { ...record, lastViewed: { key, at } };
      if (sync) {
        const kind = "reading";
        const queued = sync.enqueue({ kind, id: key, action: "set", data: { lastReadAt: at },
          expectedVersion: sync.nextVersion(kind, key) });
        next = withRemoteWrite(next, "visit", key, queued);
        if (!queued) return ["local-only", next];
      } else if (record.remoteWrites) {
        next = withRemoteWrite(next, "visit", key, false);
      }
      return ["saved", next];
    });
  }

  function saveGoals(values, expectedRevision) {
    const goals = parseStudyGoals(values);
    return update((record) => {
      const visible = project(record, sync);
      if (!goals || (sync ? typeof expectedRevision !== "string" : !revision(expectedRevision))) return ["invalid"];
      if (expectedRevision !== visible.goalsRevision) return ["stale"];
      if (Object.keys(goals).every((key) => goals[key] === visible.goals[key])) return ["saved"];
      if (!revision(record.goalsRevision + 1)) return ["invalid"];
      let next = { ...record, goals, goalsRevision: record.goalsRevision + 1 };
      if (sync) {
        const queued = sync.enqueue({ kind: "journey", id: goalsId, action: "set", data: goalsData(goals),
          expectedVersion: Number(expectedRevision.split(":")[1]) });
        next = withRemoteWrite(next, "goals", goalsId, queued);
        if (!queued) return ["local-only", next];
      } else if (record.remoteWrites) {
        next = withRemoteWrite(next, "goals", goalsId, false);
      }
      return ["saved", next];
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
