const certification = "clf-c02";
const kinds = ["attempt", "flashcard", "favorite", "reading", "journey"];
const refreshInterval = 45_000;
const maxBackoff = 60_000;
let activeSession = null;

export function learningSession(subject) {
  return activeSession && (subject === undefined || subject === activeSession.subject) ? activeSession : null;
}

export function setLearningSession(session) {
  if (session === activeSession) return;
  activeSession?.stop();
  activeSession = session;
}

function canonical(value) {
  if (Array.isArray(value)) return "[" + value.map(canonical).join(",") + "]";
  if (value && typeof value === "object") {
    return "{" + Object.keys(value).sort().map((key) => JSON.stringify(key) + ":" + canonical(value[key])).join(",") + "}";
  }
  return JSON.stringify(value);
}

async function importId(subject, kind, id, data) {
  const namespace = Uint8Array.from([175, 183, 48, 83, 236, 5, 78, 223, 174, 32, 109, 131, 80, 240, 177, 192]);
  const name = new TextEncoder().encode(canonical([subject, certification, kind, id, data]));
  const bytes = new Uint8Array(namespace.length + name.length);
  bytes.set(namespace);
  bytes.set(name, namespace.length);
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-1", bytes));
  digest[6] = (digest[6] & 15) | 80;
  digest[8] = (digest[8] & 63) | 128;
  const hex = Array.from(digest.slice(0, 16), (byte) => byte.toString(16).padStart(2, "0")).join("");
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join("-");
}

const recordKey = (kind, id) => kind + ":" + id;
const isRecord = (item) => kinds.includes(item?.kind) && typeof item.id === "string" &&
  Number.isSafeInteger(item.version) && item.version > 0 && item.data && typeof item.data === "object";
const orderEntries = (a, b) => a.command.expectedVersion - b.command.expectedVersion ||
  a.queuedAt - b.queuedAt || a.command.operationId.localeCompare(b.command.operationId);

export function createLearningSync({
  subject, api, local, locks, onChange = () => {}, online = () => navigator.onLine,
  stillAuthenticated = () => true, clock = Date.now, monotonic = () => performance.now(), random = Math.random,
}) {
  const prefix = `avanca.learning-sync.v1.${encodeURIComponent(subject)}.${certification}.`;
  const recordPrefix = prefix + "record.";
  const queuePrefix = prefix + "queue.";
  const importedPrefix = prefix + "imported.";
  const request = new AbortController();
  const current = () => !request.signal.aborted && stillAuthenticated();
  const options = { signal: request.signal, subject, current };
  const cache = new Map();
  const journal = new Map();
  const loaded = new Set();
  const changed = new Set();
  let storageError = !local, missedAdmission = false;
  let failureStatus;
  let active = false, started = false, ready = false, queuedNotice = false, needsRefresh = true, unavailable = false;
  let lastRefresh = -Infinity, retries = 0, timer = 0, anchor = null;

  function updateClock(serverTime, began) {
    const received = monotonic();
    if (Number.isSafeInteger(serverTime) && received - began < 5_000) {
      anchor = { time: serverTime, midpoint: (began + received) / 2 };
    }
  }

  function admissionFailed() {
    missedAdmission = true;
    notify();
    return null;
  }

  function notify(kind) {
    if (kind) changed.add(kind);
    if (queuedNotice) return;
    queuedNotice = true;
    queueMicrotask(() => {
      queuedNotice = false;
      if (!current()) return;
      const updates = [...changed];
      changed.clear();
      onChange(updates);
    });
  }

  function read(key) {
    try { return JSON.parse(local?.getItem(key) ?? "null"); }
    catch { return null; }
  }

  function persist(key, value) {
    try {
      if (!local) return false;
      if (value === undefined) local.removeItem(key);
      else local.setItem(key, JSON.stringify(value));
      storageError = false;
      return true;
    } catch {
      storageError = true;
      notify();
      return false;
    }
  }

  function adopt(item) {
    const key = recordKey(item.kind, item.id);
    if ((cache.get(key)?.version ?? 0) >= item.version) return;
    cache.set(key, item);
    notify(item.kind);
  }

  function loadSlot(key) {
    if (key.startsWith(recordPrefix)) {
      const item = read(key);
      if (isRecord(item)) adopt(item);
    } else if (key.startsWith(queuePrefix)) {
      const saved = read(key);
      const previous = journal.get(key);
      if (saved?.command?.operationId && kinds.includes(saved.command.kind)) {
        journal.set(key, saved);
        notify(saved.command.kind);
      } else if (previous) {
        journal.delete(key);
        notify(previous.command.kind);
      }
    }
  }

  function reloadJournal() {
    if (!local) return;
    const keys = new Set();
    try {
      for (let index = 0; index < local.length; index++) {
        const key = local.key(index);
        if (!key?.startsWith(queuePrefix)) continue;
        keys.add(key);
        const saved = read(key);
        const previous = journal.get(key);
        if (JSON.stringify(previous) !== JSON.stringify(saved ?? undefined)) loadSlot(key);
      }
    } catch { storageError = true; }
    for (const key of journal.keys()) if (!keys.has(key)) loadSlot(key);
  }

  try {
    for (let index = 0; index < (local?.length ?? 0); index++) {
      const key = local.key(index);
      if (key) loadSlot(key);
    }
  } catch { storageError = true; }

  const records = (kind) => [...cache.values()].filter((item) => item.kind === kind);
  const record = (kind, id) => cache.get(recordKey(kind, id)) ?? null;
  const pending = (kind, id) => [...journal.values()].filter(({ command }) =>
    (kind === undefined || command.kind === kind) && (id === undefined || id === command.id)).sort(orderEntries);

  function nextVersion(kind, id) {
    let version = record(kind, id)?.version ?? 0;
    for (const entry of pending(kind, id)) {
      if (entry.status === "accepted") version = Math.max(version, entry.ack.version);
      else if (entry.status === "queued" && entry.command.expectedVersion === version) version++;
    }
    return version;
  }

  function projectedPredecessor({ kind, id, expectedVersion }) {
    if (expectedVersion <= (record(kind, id)?.version ?? 0)) return undefined;
    const candidates = [...journal].filter(([, entry]) => entry.command.kind === kind && entry.command.id === id &&
      entry.status !== "conflict" && (entry.ack?.version ?? entry.command.expectedVersion + 1) === expectedVersion);
    if (candidates.length !== 1) return null;
    const [[slot, entry]] = candidates;
    return { slot, operationId: entry.command.operationId };
  }

  function entryFor(command, optimistic, predecessor) {
    if (predecessor) {
      const live = journal.get(predecessor.slot);
      if (live?.command.operationId !== predecessor.operationId || live.status === "conflict") predecessor = null;
    }
    return {
      command: structuredClone(command), queuedAt: clock(),
      ...(predecessor === null ? { status: "conflict", reason: "dependency_conflict" } : { status: "queued" }),
      ...(predecessor ? { after: predecessor.slot, afterOperationId: predecessor.operationId } : {}),
      ...(optimistic === undefined ? {} : { optimistic: structuredClone(optimistic) }),
    };
  }

  function saveSlot(key, entry) {
    if (!persist(key, entry)) return false;
    loadSlot(key);
    return true;
  }

  function enqueue(command, { optimistic } = {}) {
    if (!current()) return null;
    // Capture the predecessor that this view saw before loading peer-tab slot changes.
    const predecessor = projectedPredecessor(command);
    reloadJournal();
    const operationId = crypto.randomUUID();
    const entry = entryFor({ ...command, operationId }, optimistic, predecessor);
    if (!saveSlot(queuePrefix + operationId, entry)) return admissionFailed();
    wake();
    return operationId;
  }

  async function importRecord(kind, id, data) {
    try {
      const operationId = await importId(subject, kind, id, data);
      if (!current()) return null;
      const key = queuePrefix + operationId;
      if (read(importedPrefix + operationId) || read(key)) return operationId;
      const command = { operationId, kind, id, data, expectedVersion: 0, action: "import" };
      if (!saveSlot(key, entryFor(command))) return admissionFailed();
      wake();
      return operationId;
    } catch {
      return admissionFailed();
    }
  }

  const conflictSlot = (operationId) => [...journal].find(([, entry]) =>
    entry.status === "conflict" && entry.command.operationId === operationId);

  function predecessorId(entry) {
    // Existing journal entries identified the original operation by the slot suffix.
    return entry.afterOperationId ?? entry.after.slice(queuePrefix.length);
  }

  function settleDependents(key, receipt) {
    reloadJournal();
    const settled = [{ key, receipt }];
    for (const parent of settled) {
      for (const [slot, entry] of journal) {
        if (entry.after !== parent.key || entry.status !== "queued") continue;
        if (parent.receipt && predecessorId(entry) === parent.receipt.operationId &&
            entry.command.expectedVersion === parent.receipt.version) {
          const { after, afterOperationId, ...readyEntry } = entry;
          if (!saveSlot(slot, readyEntry)) return false;
        } else {
          if (!saveSlot(slot, { ...entry, status: "conflict", reason: "dependency_conflict" })) return false;
          settled.push({ key: slot });
        }
      }
    }
    return true;
  }

  function fenceUnconfirmedDependencies() {
    for (const [key, entry] of journal) {
      if (entry.status !== "queued" || !entry.after) continue;
      const parent = journal.get(entry.after);
      if (parent && parent.status !== "conflict" && parent.command.operationId === predecessorId(entry)) continue;
      // An absent or replaced slot does not establish that its command committed.
      if (!settleDependents(key) || !saveSlot(key, { ...entry, status: "conflict", reason: "dependency_conflict" })) {
        throw new Error("learning_journal_unavailable");
      }
    }
  }

  function retainImportDecision(entry) {
    return entry.command.action !== "import" || persist(importedPrefix + entry.command.operationId, true);
  }

  function discardConflict(operationId) {
    if (!current()) return false;
    reloadJournal();
    const slot = conflictSlot(operationId);
    if (!slot || !settleDependents(slot[0]) || !retainImportDecision(slot[1]) || !saveSlot(slot[0], undefined)) return false;
    wake();
    return true;
  }

  function replaceConflict(operationId, command, { optimistic } = {}) {
    if (!current()) return null;
    reloadJournal();
    const slot = conflictSlot(operationId);
    if (!slot || slot[1].command.kind !== command.kind || slot[1].command.id !== command.id) return null;
    const next = crypto.randomUUID();
    if (!settleDependents(slot[0]) || !retainImportDecision(slot[1]) || !saveSlot(slot[0], entryFor({ ...command, operationId: next }, optimistic))) return null;
    wake();
    return next;
  }

  function saveRecord(item) {
    if (!isRecord(item)) throw new Error("invalid_learning_record");
    const key = recordPrefix + recordKey(item.kind, item.id);
    const other = read(key);
    if (isRecord(other)) adopt(other);
    if ((record(item.kind, item.id)?.version ?? 0) >= item.version) return;
    if (locks?.request && !persist(key, item)) throw new Error("learning_cache_unavailable");
    adopt(item);
  }

  async function refresh() {
    for (const kind of kinds) {
      let cursor;
      do {
        const began = monotonic();
        const page = await api.list(kind, cursor, options);
        if (!current()) return;
        if (!Array.isArray(page?.items) || !Number.isSafeInteger(page.serverTime) ||
            (page.nextCursor !== null && (typeof page.nextCursor !== "string" || page.nextCursor === cursor))) {
          throw new Error("invalid_learning_page");
        }
        updateClock(page.serverTime, began);
        for (const item of page.items) {
          if (item.kind !== kind) throw new Error("invalid_learning_record");
          saveRecord(item);
        }
        cursor = page.nextCursor;
      } while (cursor && current());
      loaded.add(kind);
      notify(kind);
    }
    lastRefresh = clock();
  }

  async function apply(key, entry) {
    const { command } = entry;
    if (entry.status === "queued") {
      let ack;
      try { ack = await api.mutate(command, options); }
      catch (error) {
        if (!current()) return;
        if (![400, 409, 413].includes(error.status) &&
            !(error.status === 404 && error.code === "attempt_not_found")) throw error;
        await readConflict(command);
        if (!current()) return;
        const remote = record(command.kind, command.id);
        // Visiting a page can only advance lastReadAt. This patch cannot
        // change the studied flag, completion time, or editorial revision.
        if (error.code === "version_conflict" && remote && command.kind === "reading" && command.action === "set" &&
            Object.keys(command.data).length === 1 && Number.isSafeInteger(command.data.lastReadAt)) {
          if (!settleDependents(key)) throw error;
          if ((remote.data.lastReadAt ?? 0) >= command.data.lastReadAt) {
            if (!saveSlot(key, undefined)) throw error;
          } else {
            const rebased = { ...command, operationId: crypto.randomUUID(), expectedVersion: remote.version };
            if (!saveSlot(key, entryFor(rebased, entry.optimistic))) throw error;
          }
          return;
        }
        if (!settleDependents(key) || !saveSlot(key, { ...entry, status: "conflict", reason: error.code })) throw error;
        return;
      }
      if (!current()) return;
      if (ack?.operationId !== command.operationId || ack.kind !== command.kind ||
          ack.id !== command.id || !Number.isSafeInteger(ack.version) || ack.version < 1) {
        throw new Error("invalid_learning_receipt");
      }
      entry = { ...entry, status: "accepted", ack };
      if (!saveSlot(key, entry)) throw new Error("learning_journal_unavailable");
    }
    const began = monotonic();
    const latest = await api.get(command.kind, command.id, options);
    if (!current()) return;
    updateClock(latest?.serverTime, began);
    if (latest?.record?.kind !== command.kind || latest.record.id !== command.id ||
        latest.record.version < entry.ack.version) throw new Error("unconfirmed_learning_record");
    saveRecord(latest.record);
    if (command.action === "import" && !persist(importedPrefix + command.operationId, true)) {
      throw new Error("learning_journal_unavailable");
    }
    if (!settleDependents(key, entry.ack) || !saveSlot(key, undefined)) throw new Error("learning_journal_unavailable");
  }

  async function readConflict(command) {
    try {
      const began = monotonic();
      const result = await api.get(command.kind, command.id, options);
      if (!current()) return;
      updateClock(result?.serverTime, began);
      if (result?.record?.kind === command.kind && result.record.id === command.id) saveRecord(result.record);
    } catch (error) {
      if (error.status !== 404) throw error;
    }
  }

  function actionable() {
    const entries = [...journal.entries()];
    return entries.filter(([, entry]) => entry.status !== "conflict" && !entry.after)
      .sort(([, a], [, b]) => orderEntries(a, b));
  }

  function status() {
    if (!online()) return "offline";
    if ([...journal.values()].some((item) => item.status === "conflict")) return "conflict";
    if (unavailable || storageError || missedAdmission) return "unavailable";
    if (active || !loaded.size) return "syncing";
    return journal.size ? "pending" : "synced";
  }

  function schedule(delay) {
    if (!ready || !current() || !online() || timer) return;
    timer = setTimeout(() => {
      timer = 0;
      flush();
    }, delay);
  }

  function wake({ refresh: refreshRequested = false, force = false } = {}) {
    if (!current()) return;
    if (force || (refreshRequested && clock() - lastRefresh >= refreshInterval)) needsRefresh = true;
    if (force) {
      clearTimeout(timer);
      timer = 0;
      retries = 0;
    }
    if (!active) schedule(0);
    notify();
  }

  async function flush() {
    if (active || !current() || !online()) return;
    active = true;
    notify();
    let lockBusy = false;
    const run = async () => {
      if (!current()) return;
      reloadJournal();
      fenceUnconfirmedDependencies();
      if (!loaded.size && needsRefresh) {
        needsRefresh = false;
        try { await refresh(); }
        catch (error) { needsRefresh = true; throw error; }
      }
      for (let count = 0; count < 24 && current() && online(); count++) {
        const pair = actionable()[0];
        if (!pair) break;
        await apply(...pair);
      }
      if (needsRefresh && current() && online()) {
        needsRefresh = false;
        try { await refresh(); }
        catch (error) { needsRefresh = true; throw error; }
      }
    };
    try {
      if (locks?.request) {
        await locks.request(prefix, { ifAvailable: true }, async (lock) => {
          if (lock) await run();
          else lockBusy = true;
        });
      } else await run();
      if (!lockBusy) {
        retries = 0;
        unavailable = false;
        failureStatus = undefined;
      }
    } catch (error) {
      unavailable = true;
      failureStatus = error?.status;
      retries++;
    } finally {
      active = false;
      notify();
      if (retries) schedule(Math.min(maxBackoff, 1000 * 2 ** Math.min(retries - 1, 6)) + Math.round(500 * random()));
      else if (lockBusy || needsRefresh || actionable().length) schedule(lockBusy ? 1200 + Math.round(400 * random()) : 30);
    }
  }

  function onStorage(key) {
    if (!key?.startsWith(prefix) || !current()) return;
    loadSlot(key);
    if (key.startsWith(queuePrefix)) wake();
  }

  function start(migrate) {
    if (started || !current()) return;
    started = true;
    // Imports are journaled locally, including while offline. Network processing
    // starts after the migration source has been visited.
    Promise.resolve().then(() => migrate?.()).catch(() => {
      storageError = true;
    }).finally(() => { ready = true; wake(); });
  }

  function stop() {
    request.abort();
    clearTimeout(timer);
    timer = 0;
  }

  return {
    subject, ownerId: subject, certification,
    now: () => anchor ? Math.round(anchor.time + monotonic() - anchor.midpoint) : clock(),
    records, record, pending, nextVersion, enqueue, importRecord, discardConflict, replaceConflict,
    status, hasLoaded: (kind) => loaded.has(kind),
    issues: () => ({ storage: storageError || missedAdmission, access: failureStatus === 401 || failureStatus === 403 }),
    wake, start, stop, onStorage, notify,
  };
}
