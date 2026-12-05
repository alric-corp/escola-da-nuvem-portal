const memory = new Map();

export function challengeProgressKey(ownerId, certification, { id, version }) {
  return `avanca.aws-challenges.v1.${encodeURIComponent(ownerId)}.${certification}.${id}.v${version}`;
}

export function createChallengeProgress({ ownerId, certification, memoryOnly = false, storage, locks, now = Date.now }) {
  const keyFor = (definition) => challengeProgressKey(ownerId, certification, definition);
  const read = (definition) => {
    const key = keyFor(definition);
    if (memory.has(key)) return memory.get(key);
    if (memoryOnly) return null;
    try {
      const item = JSON.parse(storage?.getItem(key) ?? "null");
      if (item?.id === definition.id && item.version === definition.version &&
          Number.isSafeInteger(item.attempts) && item.attempts > 0 && typeof item.lastValidatedAt === "string" &&
          Number.isFinite(Date.parse(item.lastValidatedAt)) && Array.isArray(item.metRequirements) &&
          item.metRequirements.every((entry) => typeof entry === "string")) {
        return { ...item, metRequirements: [...new Set(item.metRequirements)] };
      }
    } catch { /* A montagem continua disponível durante a sessão. */ }
    return null;
  };

  function record(definition, metRequirements) {
    const key = keyFor(definition);
    const save = () => {
      const item = {
        id: definition.id,
        version: definition.version,
        lastValidatedAt: new Date(now()).toISOString(),
        metRequirements: [...metRequirements],
        attempts: Math.min((read(definition)?.attempts ?? 0) + 1, Number.MAX_SAFE_INTEGER),
      };
      if (!memoryOnly && storage) {
        try {
          storage.setItem(key, JSON.stringify(item));
          memory.delete(key);
          return true;
        } catch { /* Mantém a tentativa na memória desta aba. */ }
      }
      memory.set(key, item);
      return false;
    };
    return locks?.request && storage && !memoryOnly ? locks.request(key, save).catch(save) : Promise.resolve(save());
  }

  return { read, record };
}
