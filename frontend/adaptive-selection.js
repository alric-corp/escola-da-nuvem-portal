import { readAdaptiveExposure } from "./adaptive-exposure.js";
import { adaptiveItemHash, adaptivePolicyVersion, adaptiveSeed, compareAdaptiveIdentity, compareText, indexAdaptiveCatalog } from "./adaptive-identity.js";

const oneDay = 86_400_000;
const sizes = [10, 20];
const examMinutes = [90, 135, 180];
const uuidV4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const operationUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[45][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const dateLabel = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeZone: "America/Sao_Paulo" });
const analysesWithoutPriority = {
  "no-history": "empty-history",
  "no-evaluable-answers": "small-sample",
  "insufficient-sample": "small-sample",
  "no-errors": "no-open-errors",
  "improvement-observed": "no-open-errors",
};

const byTimeAndIdentity = (a, b) => a.errorAt - b.errorAt || compareAdaptiveIdentity(a, b);
const byHash = (a, b) => compareText(a.hash, b.hash) || compareAdaptiveIdentity(a, b);
const analysisTopicOrder = (a, b) => a.rank - b.rank || compareText(a.key, b.key);
const add = (map, key) => map.set(key, (map.get(key) ?? 0) + 1);
const isTimestamp = (value) => Number.isSafeInteger(value) && value > 0 && value <= 8.64e15;

function analysisReadiness(analytics) {
  if (!analytics || ["loading", "index-loading"].includes(analytics.status)) return { status: "loading" };
  if (analytics.history?.source !== "confirmed" || analytics.history.status !== "ready") {
    return { status: "unavailable", reason: "unconfirmed-analysis" };
  }
  if (Object.hasOwn(analysesWithoutPriority, analytics.status)) {
    return { status: "no-priority", reason: analysesWithoutPriority[analytics.status] };
  }
  if (analytics.status !== "ready" || !Array.isArray(analytics.topics)) return { status: "unavailable", reason: analytics.status };
  const ranked = analytics.topics.filter(({ rank }) => Number.isSafeInteger(rank) && rank > 0).sort(analysisTopicOrder);
  return ranked.length ? { status: "ready", ranked } : { status: "no-priority", reason: "no-open-errors" };
}

function periodFor(period) {
  if (!isTimestamp(period?.from) || !isTimestamp(period?.until) || period.from >= period.until) return null;
  const { from, until, days } = period;
  const label = days ? "Últimos " + days + " dias" : dateLabel.formatRange(from, until - 1);
  return { from, until, label };
}

function observationMap(topics, catalog, asOf) {
  const observations = new Map();
  for (const topic of topics) {
    for (const { examId, bankVersion, questionId, openErrors, latestErrorAt, latestCorrectAt } of topic.questions ?? []) {
      const identity = catalog.resolve({ sourceExamId: examId, bankVersion, questionId });
      if (!identity) continue;
      const item = observations.get(identity.key) ?? { identity, lastError: 0, lastCorrect: 0, open: false };
      if (isTimestamp(latestErrorAt) && latestErrorAt <= asOf) item.lastError = Math.max(item.lastError, latestErrorAt);
      if (isTimestamp(latestCorrectAt) && latestCorrectAt <= asOf) item.lastCorrect = Math.max(item.lastCorrect, latestCorrectAt);
      item.open ||= openErrors > 0;
      observations.set(identity.key, item);
    }
  }
  return observations;
}

function consolidationThemes(analytics, ranked, catalog) {
  // Melhora vem da V1. A recência desempata temas cujos erros no recorte já foram cobertos.
  const improved = analytics.topics.filter((topic) => topic.status === "improvement-observed")
    .map((topic) => ({
      ...topic,
      recoveredAt: (topic.questions ?? []).reduce((latest, question) =>
        question.errors > 0 && question.openErrors === 0 ? Math.max(latest, question.latestCorrectAt ?? 0) : latest, 0),
    }))
    .sort((a, b) => b.recoveredAt - a.recoveredAt || compareText(a.key, b.key));
  const themes = new Map(analytics.topics.map((topic) => [topic.key, topic]));
  const contrasts = new Set();
  for (const topic of ranked) {
    for (const key of catalog.contrastByTopic[topic.key] ?? []) contrasts.add(key);
  }
  const recoveredKeys = new Set(improved.map(({ key }) => key));
  return [...improved, ...[...contrasts].filter((key) => !recoveredKeys.has(key)).sort(compareText)
    .map((key) => themes.get(key) ?? { key, title: catalog.topicTitles[key] ?? key })];
}

function candidateStock(analytics, currentAnalytics, ranked, catalog, exposure, asOf) {
  const historical = observationMap(analytics.topics, catalog, asOf);
  const confirmedCurrent = currentAnalytics?.history?.source === "confirmed" && currentAnalytics.history.status === "ready" &&
    currentAnalytics.indexStatus === "ready" && Array.isArray(currentAnalytics.topics);
  const recent = observationMap(confirmedCurrent ? currentAnalytics.topics : [], catalog, asOf);
  const coversAfterPeriod = confirmedCurrent && currentAnalytics.period?.from <= analytics.period.until &&
    currentAnalytics.period?.until > analytics.period.until;
  const seenInAnalysis = new Set([...historical.values(), ...recent.values()].map(({ identity }) => identity.group));
  const consolidation = consolidationThemes(analytics, ranked, catalog);
  const stock = [];
  for (const candidate of catalog.candidates) {
    const main = ranked.find(({ key }) => candidate.primaryRefs.includes(key));
    const observed = historical.get(candidate.key);
    const followUp = recent.get(candidate.key);
    const errorAt = Math.max(observed?.lastError ?? 0, followUp?.lastError ?? 0);
    const correctAt = Math.max(observed?.lastCorrect ?? 0, followUp?.lastCorrect ?? 0);
    // A análise de um mês fechado requer a leitura complementar atual da V1 para revisar um erro.
    const canReview = analytics.period.days !== null || coversAfterPeriod;
    if (main && canReview && observed?.open && errorAt > 0 && errorAt >= correctAt && asOf - errorAt >= oneDay) {
      stock.push({ ...candidate, theme: main.key, kind: "review", errorAt });
      continue;
    }
    if (seenInAnalysis.has(candidate.group) || exposure.classify(candidate) !== "no-evidence") continue;
    const credit = main ?? consolidation.find(({ key }) => candidate.primaryRefs.includes(key));
    if (credit) stock.push({ ...candidate, theme: credit.key, kind: main ? "priority" : "consolidation" });
  }
  return { stock, themes: [...ranked, ...consolidation.filter((topic) => !ranked.some(({ key }) => key === topic.key))] };
}

function compositionState(items) {
  const groups = new Set();
  const banks = new Set();
  const themes = new Map();
  let reviews = 0;
  for (const item of items) {
    groups.add(item.group);
    banks.add(item.bankId);
    add(themes, item.theme);
    if (item.kind === "review") reviews++;
  }
  return { groups, banks, themes, reviews };
}

function remainingOptions(stock, chosen, cap, reviewLimit) {
  return stock.filter(({ group, theme, kind }) => !chosen.groups.has(group) &&
    (chosen.themes.get(theme) ?? 0) < cap && (kind !== "review" || chosen.reviews < reviewLimit));
}

// Cada linhagem ocupa uma única vaga. A rede de capacidade prova se ainda existe uma combinação
// com os tetos de tema e de revisão, inclusive quando uma linhagem tem mais de um crédito possível.
function canFill(options, chosen, needed, cap, reviewLimit) {
  if (!needed) return true;
  const groups = new Map();
  const graph = [[], [], []];
  const [source, reviews, sink] = [0, 1, 2];
  const themeNodes = new Map();
  const node = () => graph.push([]) - 1;
  function edge(from, to, capacity) {
    graph[from].push({ to, capacity, reverse: graph[to].length });
    graph[to].push({ to: from, capacity: 0, reverse: graph[from].length - 1 });
  }

  edge(source, reviews, reviewLimit - chosen.reviews);
  for (const { group, theme, kind } of options) {
    let entry = groups.get(group);
    if (!entry) {
      entry = { node: node(), themes: new Set() };
      groups.set(group, entry);
      edge(kind === "review" ? reviews : source, entry.node, 1);
    }
    if (entry.themes.has(theme)) continue;
    entry.themes.add(theme);
    if (!themeNodes.has(theme)) {
      themeNodes.set(theme, node());
      edge(themeNodes.get(theme), sink, cap - (chosen.themes.get(theme) ?? 0));
    }
    edge(entry.node, themeNodes.get(theme), 1);
  }
  if (groups.size < needed) return false;

  for (let flow = 0; flow < needed; flow++) {
    const parents = new Map([[source, null]]);
    const queue = [source];
    for (let index = 0; index < queue.length && !parents.has(sink); index++) {
      const from = queue[index];
      for (const step of graph[from]) {
        if (!step.capacity || parents.has(step.to)) continue;
        parents.set(step.to, { from, step });
        queue.push(step.to);
      }
    }
    if (!parents.has(sink)) return false;
    for (let to = sink; to !== source;) {
      const { from, step } = parents.get(to);
      step.capacity--;
      graph[to][step.reverse].capacity++;
      to = from;
    }
  }
  return true;
}

function canComplete(stock, items, size, cap, reviewLimit) {
  const chosen = compositionState(items);
  const needed = size - items.length;
  if (!needed) return chosen.banks.size >= 2;
  const options = remainingOptions(stock, chosen, cap, reviewLimit);
  if (!canFill(options, chosen, needed, cap, reviewLimit)) return false;
  if (chosen.banks.size >= 2) return true;
  // Com um único banco já escolhido, force uma questão de outro banco e prove que o restante cabe.
  const checked = new Set();
  for (const item of options) {
    if (chosen.banks.has(item.bankId)) continue;
    const combination = JSON.stringify([item.group, item.theme]);
    if (checked.has(combination)) continue;
    checked.add(combination);
    const trial = compositionState([...items, item]);
    if (canFill(remainingOptions(options, trial, cap, reviewLimit), trial, needed - 1, cap, reviewLimit)) return true;
  }
  return false;
}

function poolFor(stock, kind) {
  const byTheme = new Map();
  for (const item of stock.filter((item) => item.kind === kind)) {
    if (!byTheme.has(item.theme)) byTheme.set(item.theme, []);
    byTheme.get(item.theme).push(item);
  }
  for (const items of byTheme.values()) items.sort(kind === "review" ? byTimeAndIdentity : byHash);
  return byTheme;
}

function compose(stock, themeOrder, size, cap) {
  const reviewLimit = size / 5;
  const priorityTarget = size * 0.7;
  const consolidationTarget = size / 10;
  if (new Set(stock.map(({ bankId }) => bankId)).size < 2) return null;
  const reviews = poolFor(stock, "review");
  const priorities = poolFor(stock, "priority");
  const consolidations = poolFor(stock, "consolidation");
  const selected = [];

  function pick(items, preferNewBank = true) {
    if (!items?.length || selected.length >= size) return false;
    const chosen = compositionState(selected);
    const options = remainingOptions(items, chosen, cap, reviewLimit);
    if (preferNewBank && chosen.banks.size) {
      options.sort((a, b) => Number(chosen.banks.has(a.bankId)) - Number(chosen.banks.has(b.bankId)));
    }
    for (const item of options) {
      if (!canComplete(stock, [...selected, item], size, cap, reviewLimit)) continue;
      selected.push(item);
      return true;
    }
    return false;
  }

  const reserved = themeOrder.find((theme) => pick(reviews.get(theme), false));
  const priorityOrder = roundRobin(themeOrder.filter((theme) => priorities.has(theme)), (theme) => pick(priorities.get(theme)));
  priorityOrder(priorityTarget);
  const reservedIndex = themeOrder.indexOf(reserved);
  const reviewOrder = [...themeOrder.slice(reservedIndex + 1), ...themeOrder.slice(0, reservedIndex + 1)];
  roundRobin(reviewOrder.filter((theme) => reviews.has(theme)), (theme) => pick(reviews.get(theme), false))(reviewLimit - Number(Boolean(reserved)));

  function consolidate(limit) {
    for (const theme of themeOrder) {
      while (limit > 0 && pick(consolidations.get(theme))) limit--;
      if (!limit) return;
    }
  }
  consolidate(consolidationTarget);
  priorityOrder(size - selected.length);
  consolidate(size - selected.length);
  return selected.length === size ? selected : null;
}

function roundRobin(order, pick) {
  let cursor = 0;
  return (count) => {
    let missed = 0;
    while (count > 0 && missed < order.length) {
      const theme = order[cursor];
      cursor = (cursor + 1) % order.length;
      if (pick(theme)) { count--; missed = 0; }
      else missed++;
    }
  };
}

function stockSize(stock, size) {
  const review = new Set();
  const fresh = new Set();
  for (const { kind, group } of stock) (kind === "review" ? review : fresh).add(group);
  return fresh.size + Math.min(size / 5, review.size);
}

function findPlan(stock, themeOrder, size) {
  if (stockSize(stock, size) < size) return null;
  const withinCap = compose(stock, themeOrder, size, size * 0.7);
  if (withinCap) return { items: withinCap, relaxed: false };
  const relaxed = compose(stock, themeOrder, size, size);
  return relaxed ? { items: relaxed, relaxed: true } : null;
}

function canArrange(groups, remaining, last, run, limit) {
  return [...groups].every(([theme, items]) => items.length <=
    (remaining - items.length + 1) * limit - (theme === last ? run : 0));
}

async function orderForPresentation(items, themes, seed) {
  const groups = new Map();
  for (const item of await Promise.all(items.map(async (item) => ({
    ...item, hash: await adaptiveItemHash(seed, "apresentacao", item),
  })))) {
    if (!groups.has(item.theme)) groups.set(item.theme, []);
    groups.get(item.theme).push(item);
  }
  for (const group of groups.values()) group.sort(byHash);
  const largest = Math.max(...[...groups.values()].map(({ length }) => length));
  const limit = Math.max(2, Math.ceil(largest / (items.length - largest + 1)));
  const rank = new Map(themes.map(({ key }, index) => [key, index]));
  const ordered = [];
  let last, run = 0;
  while (ordered.length < items.length) {
    const before = ordered.length;
    const candidates = [...groups].filter(([, group]) => group.length)
      .sort(([a, left], [b, right]) => right.length - left.length || rank.get(a) - rank.get(b) || compareText(a, b));
    for (const [theme, group] of candidates) {
      const nextRun = theme === last ? run + 1 : 1;
      if (nextRun > limit) continue;
      const item = group.shift();
      if (!canArrange(groups, items.length - ordered.length - 1, theme, nextRun, limit)) {
        group.unshift(item);
        continue;
      }
      ordered.push(item);
      last = theme;
      run = nextRun;
      break;
    }
    if (ordered.length === before) {
      throw new Error("Ordem de apresentação adaptativa inconsistente.");
    }
  }
  return ordered;
}

function coverageFor(exposure) {
  const { status, sources, observed, possible, unresolved, limited, pending, conflicts } = exposure;
  const text = status === "ready"
    ? ["“Sem evidência de exposição” se refere ao histórico confirmado disponível.",
      limited && "Parte do histórico está fora da cobertura.",
      unresolved > 0 && "Há referências antigas sem correspondência no catálogo.",
      pending > 0 && "Há alterações aguardando sincronização.",
      conflicts > 0 && "Há alterações em conflito."].filter(Boolean).join(" ")
    : "A seleção aguarda o histórico confirmado dos simulados tradicionais e adaptativos.";
  return { text, status, sources, observed, possible, unresolved, limited, pending, conflicts };
}

function newSeed() {
  const bytes = globalThis.crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

/**
 * Prévia local e sem efeitos. O adapter passa o modelo da Jornada, a leitura confirmada de cada canal
 * e a projeção editorial da revisão aprovada. Ambos os modelos são vinculados à conta pelo adapter.
 * currentModel fornece a leitura V1 complementar para um mês fechado.
 */
export async function selectAdaptivePreview({
  model, currentModel, ownerId, certificationId, catalog: editorial, reads,
  count, mode = "study", timeLimitMinutes = mode === "exam" ? 90 : null, asOf = Date.now(), seed,
}) {
  if (!sizes.includes(count) || !isTimestamp(asOf) ||
      !((mode === "study" && timeLimitMinutes === null) || (mode === "exam" && examMinutes.includes(timeLimitMinutes))) ||
      (seed !== undefined && (typeof seed !== "string" || !adaptiveSeed.test(seed)))) {
    throw new RangeError("Configuração do treino adaptativo inválida.");
  }

  const analytics = model?.analytics;
  const period = periodFor(analytics?.period);
  const base = { requestedCount: count, effectiveCount: 0, offer: "existing-training", eligible: 0, banks: 0,
    period: period ?? { label: "Período indisponível" }, origin: "local-analytics", themes: [], quotas: null,
    themeCapRelaxed: false, policyVersion: adaptivePolicyVersion, catalogRevision: editorial?.catalogRevision ?? null,
    coverage: { text: "O histórico da análise ainda não está disponível." }, createData: null };
  if (certificationId !== "clf-c02" || !ownerId || (model && model.ownerId !== ownerId) ||
      (model?.certification?.id && model.certification.id !== certificationId)) {
    return { ...base, status: "unavailable", reason: "analysis-scope" };
  }
  const { status, reason, ranked } = analysisReadiness(analytics);
  if (status !== "ready") return { ...base, status, reason };
  if (!period || !analytics.filters) return { ...base, status: "unavailable", reason: "analysis-period" };
  if (!editorial) return { ...base, status: "unavailable", reason: "catalog-unavailable" };
  const catalog = indexAdaptiveCatalog(editorial);
  const exposure = readAdaptiveExposure({ ownerId, certificationId, reads, catalog });
  base.coverage = coverageFor(exposure);
  if (exposure.status !== "ready") {
    const state = exposure.status === "unavailable" ? "exposure-unavailable" : exposure.status;
    return { ...base, status: state };
  }

  const currentAnalytics = currentModel?.ownerId === ownerId && currentModel.certification?.id === certificationId
    ? currentModel.analytics : null;
  const { stock, themes } = candidateStock(analytics, currentAnalytics, ranked, catalog, exposure, asOf);
  const minimumEligible = stockSize(stock, 10);
  const banks = new Set(stock.map(({ bankId }) => bankId)).size;
  const fallback = { ...base, status: "ready", eligible: minimumEligible, banks };
  if (minimumEligible < 10 || banks < 2) return fallback;

  const preview = count === 10 ? fallback : { ...fallback, eligible: stockSize(stock, count) };
  seed ??= newSeed();
  await Promise.all(stock.filter(({ kind }) => kind !== "review").map(async (item) => {
    item.hash = await adaptiveItemHash(seed, item.kind === "priority" ? "prioritaria" : "consolidacao", item);
  }));
  const themeOrder = themes.map(({ key }) => key);
  const plan = findPlan(stock, themeOrder, count);
  if (!plan) {
    const offerTen = count === 20 && findPlan(stock, themeOrder, 10);
    return offerTen ? { ...preview, offer: "preview-10", effectiveCount: 10 } : fallback;
  }

  const { items, relaxed } = plan;
  const totals = compositionState(items);
  const ordered = await orderForPresentation(items, themes, seed);
  const quotas = { priority: 0, review: 0, consolidation: 0 };
  for (const { kind } of items) quotas[kind]++;
  const questionRefs = Object.freeze(ordered.map(({ sourceExamId, bankVersion, questionId, editorialRevision, theme }) =>
    Object.freeze({ sourceExamId, bankVersion, questionId, editorialRevision, creditedTheme: theme })));
  const { from, until } = period;
  const { mode: filterMode, difficulty, type } = analytics.filters;
  const filters = Object.freeze({ mode: filterMode, difficulty, type });
  const selection = Object.freeze({ source: "local-analytics", from, until, filters,
    catalogRevision: catalog.catalogRevision, policyVersion: adaptivePolicyVersion, seed });
  const createData = Object.freeze({ manifestVersion: 1, mode, timeLimitMinutes, requestedCount: count, questionRefs, selection });

  return { ...preview, effectiveCount: count, offer: null, themeCapRelaxed: relaxed, seed, asOf,
    banks: totals.banks.size, quotas, createData,
    reviewThemes: items.filter(({ kind }) => kind === "review").map(({ theme }) => theme),
    themes: themes.filter(({ key }) => totals.themes.has(key))
      .map(({ key, title }) => ({ key, title: title ?? key, count: totals.themes.get(key) })),
  };
}

// O adapter cria este comando na confirmação explícita e retém o mesmo objeto durante retries.
export function adaptiveCreateCommand(preview, { id, operationId, expectedStartGeneration }) {
  if (preview?.status !== "ready" || preview.offer !== null || !preview.createData ||
      typeof id !== "string" || !uuidV4.test(id) || typeof operationId !== "string" || !operationUuid.test(operationId) ||
      !Number.isSafeInteger(expectedStartGeneration) || expectedStartGeneration < 1) {
    throw new RangeError("A prévia requer confirmação válida para iniciar o treino adaptativo.");
  }
  return Object.freeze({ id, operationId, kind: "adaptive-attempt", action: "create", expectedVersion: 0,
    data: Object.freeze({ ...preview.createData, expectedStartGeneration }) });
}
