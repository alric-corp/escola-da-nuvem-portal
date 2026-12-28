export const flashcardTypes = {
  identificacao: "Identificação", definicao: "Definição", comparacao: "Comparação",
  cenario: "Cenário", responsabilidade: "Responsabilidade", analogia: "Analogia", limitacao: "Limitação",
};
export const recallLabels = { missed: "Não lembrei", hard: "Lembrei com esforço", recalled: "Lembrei" };
export const sessionSizes = [10, 20, 30, 50];
export const defaultSessionSize = 20;
export const flashcardPaces = {
  light: { name: "Leve", newLimit: 5 },
  regular: { name: "Regular", newLimit: 10 },
  intensive: { name: "Intensivo", newLimit: 30 },
  free: { name: "Livre", newLimit: null },
};
export const defaultFlashcardPace = "regular";
export const flashSessionSchema = 2;
export const flashReentryLimit = 2;
const flashReentrySpacing = 3;
export const flashcardModes = {
  daily: ["Revisão diária", "Revise cartões disponíveis e aprenda cartões novos no ritmo escolhido."],
  category: ["Estudar por categoria", "Escolha uma categoria da Biblioteca."],
  domain: ["Estudar por domínio", "Escolha um dos quatro domínios do CLF-C02."],
  mistakes: ["Revisar minhas dificuldades", "Pratique conteúdos relacionados aos erros em tentativas concluídas."],
  free: ["Explorar todos os cartões", "Busque e combine filtros para estudar livremente."],
  related: ["Cartões relacionados", "Estude cartões ligados ao conteúdo que você abriu."],
};
export const minute = 60_000;
export const day = 24 * 60 * minute;

export const reviewSchedule = Object.freeze({
  stages: Object.freeze([1, 3, 7, 14, 30, 60, 90]),
  relearn: 10 * minute,
  firstHard: day / 2,
  interleaveWindow: 5,
});

export function flashReviewDelay(stage, rating) {
  if (rating === "missed") return reviewSchedule.relearn;
  if (rating === "hard" && stage < 0) return reviewSchedule.firstHard;
  return reviewSchedule.stages[stage] * day / (rating === "hard" ? 2 : 1);
}

export function flashReviewStage(previous, rating) {
  const stage = previous?.stage ?? -1;
  if (rating === "missed") return -1;
  if (rating === "hard") return stage;
  return Math.min(reviewSchedule.stages.length - 1, stage + 1);
}

export function nextFlashReview(previous, rating, now) {
  if (!Object.hasOwn(recallLabels, rating) || !Number.isSafeInteger(now) || now <= 0) return null;
  const reviewedAt = Math.max(now, previous?.reviewedAt ?? 0);
  const stage = flashReviewStage(previous, rating);
  const dueAt = reviewedAt + flashReviewDelay(stage, rating);
  if (!Number.isSafeInteger(dueAt) || dueAt > 8.64e15) return null;
  return { stage, rating, reviewedAt, dueAt, count: (previous?.count ?? 0) + 1 };
}

/**
 * Contrato de fila (FC-3 e #114): cada apresentação é "review" (elegível a alterar a agenda) ou "practice"
 * (conserva a agenda). Só é "review" o cartão com fonte de agenda conhecida, sem pendência nem conflito,
 * que é novo (sem registro) ou tem `dueAt <= now`. Fonte desconhecida, pendência, conflito, relógio inválido
 * ou registro futuro resultam em prática. Uma apresentação "practice" nunca volta a "review" na sessão.
 */
export function classifyFlashPresentation({ record, now, sourceKnown = true, blocked = false }) {
  if (!sourceKnown || blocked || !Number.isSafeInteger(now) || now <= 0) return "practice";
  if (!record) return "review";
  return Number.isSafeInteger(record.dueAt) && record.dueAt <= now ? "review" : "practice";
}

export function flashSessionPlan({ queue, outcomes, reentries }) {
  const encounters = [];
  const pending = new Map();
  let exhausted = 0;
  let first = 0;

  function encounter(key, rating, attempt = 0) {
    encounters.push(key);
    pending.delete(key);
    if (rating !== "missed" && !(attempt && rating === "hard")) return;
    if (attempt === flashReentryLimit) exhausted++;
    else pending.set(key, { key, attempt: attempt + 1, since: encounters.length });
  }

  function readFirstPasses(until) {
    for (; first < until; first++) encounter(queue[first], outcomes[first]);
  }

  // O número de primeiras passagens já concluídas situa cada reapresentação na ordem original.
  for (const { after, key, rating } of reentries) {
    readFirstPasses(after);
    encounter(key, rating, pending.get(key).attempt);
  }
  readFirstPasses(outcomes.length);

  const waiting = [...pending.values()];
  const ready = waiting.find(({ since }) => new Set(encounters.slice(since)).size >= flashReentrySpacing);
  const initial = first < queue.length ? { key: queue[first], attempt: 0 } : null;
  const visit = ready ?? initial ?? waiting[0];
  return {
    next: visit ? { key: visit.key, attempt: visit.attempt } : null,
    remaining: queue.length - first + waiting.length,
    exhausted,
  };
}

export function recordFlashcardOutcome(session, visit, rating) {
  if (visit.attempt) session.reentries.push({ after: session.outcomes.length, key: visit.key, rating });
  else session.outcomes.push(rating);
}

const fold = (value) => String(value).normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
export const flashCardKey = ({ id, version }) => `${id}.v${version}`;
const stableCompare = (a, b) => a < b ? -1 : a > b ? 1 : 0;

function interleave(cards, limit) {
  const pending = [...cards];
  const selected = [];
  while (pending.length && selected.length < limit) {
    const last = selected.at(-1);
    const next = last ? pending.slice(0, reviewSchedule.interleaveWindow).findIndex((card) =>
      card.domain !== last.domain || card.category !== last.category) : 0;
    selected.push(pending.splice(Math.max(next, 0), 1)[0]);
  }
  return selected;
}

export function matchingFlashcards(cards, { mode, refs = [], category = "", domain = "", query = "" }, misses) {
  const terms = fold(query).trim().split(/\s+/u).filter(Boolean);
  const linked = new Set(refs);
  return cards.filter((card) => {
    if (mode === "related") return card.refs.some((ref) => linked.has(ref));
    if (mode === "mistakes") return misses.has(card.id);
    if ((mode === "category" || mode === "free") && category && card.category !== category) return false;
    if ((mode === "domain" || mode === "free") && domain && card.domain !== domain) return false;
    return mode !== "free" || terms.every((term) => fold(card.search).includes(term));
  });
}

// #120: usa o ranking da Jornada e a agenda da conta atual. O total conta a união por ID.
export function flashcardsForTopics(analytics, { certificationId, cards, progress, agenda, syncStatus, now }) {
  if (analytics.status !== "ready") return null;
  const catalog = new Map();
  for (const card of cards ?? []) {
    if (card.certification !== certificationId) continue;
    const previous = catalog.get(card.id);
    if (!previous || card.version > previous.version) catalog.set(card.id, card);
  }
  const currentCards = [...catalog.values()];
  // Um índice anterior não permite distinguir ausência de vínculo de falta de metadados.
  if (!cards || currentCards.some(({ refs }) => !Array.isArray(refs))) return null;

  const schedule = agenda ? agenda.progress : progress;
  const agendaStatus = !schedule || (agenda?.loading && ["offline", "unavailable"].includes(syncStatus))
    ? "unavailable" : agenda?.loading ? "loading" : "ready";
  const currentSchedule = new Map();
  for (const card of currentCards) {
    const record = schedule?.get(card.id);
    if (record?.version === card.version) currentSchedule.set(card.id, record);
  }
  const counts = (linked) => {
    if (agendaStatus !== "ready") return { cards: linked.length, newCards: null, due: null };
    const { newCards, due } = flashStateBreakdown(linked, currentSchedule, now, []).total;
    return { cards: linked.length, newCards, due };
  };
  const union = new Set();
  const topics = new Map();
  for (const { key, rank } of analytics.topics) {
    if (rank === null) continue;
    const linked = matchingFlashcards(currentCards, { mode: "related", refs: [key] });
    for (const card of linked) union.add(card);
    topics.set(key, counts(linked));
  }
  return { topics, total: counts([...union]), agendaStatus };
}

export function flashStats(cards, progress, now) {
  const date = new Date(now);
  date.setHours(0, 0, 0, 0);
  const tomorrow = new Date(date);
  tomorrow.setDate(date.getDate() + 1);
  let newCards = 0, due = 0, today = 0;
  const upcoming = [];
  for (const card of cards) {
    const record = progress.get(card.id);
    if (!record) { newCards++; continue; }
    if (record.dueAt <= now) due++;
    else upcoming.push(record.dueAt);
    if (record.reviewedAt >= date.getTime() && record.reviewedAt < tomorrow.getTime()) today++;
  }
  upcoming.sort((a, b) => a - b);
  return { newCards, due, today, upcoming };
}

/**
 * #119 · Previsão de revisões, leitura pura de `dueAt` já gravado (nenhum prazo é calculado). Cada cartão conta uma vez,
 * por id. `due` são os cartões já disponíveis (`dueAt <= now`); `days` cobre os `span` dias seguintes no calendário local
 * (o dia de hoje vai até a meia-noite, inclusive em dias de 23 ou 25 horas); `later` fica depois da janela.
 * Conciliação: due + Σ days + later = scheduled. Cartões sem registro válido não entram (sem avaliações fictícias).
 */
export function flashForecast(cards, progress, now, span = 14) {
  const starts = [];
  const cursor = new Date(now);
  cursor.setHours(0, 0, 0, 0);
  for (let index = 0; index <= span; index++, cursor.setDate(cursor.getDate() + 1)) starts.push(cursor.getTime());
  const days = starts.slice(0, span).map((start) => ({ start, count: 0 }));
  let due = 0, later = 0, scheduled = 0;
  for (const id of new Set(cards.map((card) => card.id))) {
    const dueAt = progress.get(id)?.dueAt;
    if (!Number.isSafeInteger(dueAt)) continue;
    scheduled++;
    if (dueAt <= now) { due++; continue; }
    const index = days.findIndex((_, position) => dueAt < starts[position + 1]);
    if (index < 0) later++;
    else days[index].count++;
  }
  return { due, days, later, scheduled };
}

/**
 * #119 · Estados da agenda por domínio, leitura pura: sem registro (novo), `dueAt <= now` (disponível, com os atrasados
 * à parte) e data futura (agendado). Cada cartão conta uma vez, por id. São estados da agenda, não proficiência no exame.
 * Conciliação por domínio e no total: newCards + due + scheduled = cartões. `overdue` (data anterior a hoje) é parte de
 * `due`; com a mesma agenda e relógio, total.due = flashForecast().due, e o contrato de flashForecast não muda.
 */
export function flashStateBreakdown(cards, progress, now, domains) {
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  const empty = () => ({ newCards: 0, due: 0, overdue: 0, scheduled: 0 });
  const total = empty();
  const byDomain = new Map(domains.map(({ id }) => [id, empty()]));
  const seen = new Set();
  for (const card of cards) {
    if (seen.has(card.id)) continue;
    seen.add(card.id);
    const dueAt = progress.get(card.id)?.dueAt;
    const key = !Number.isSafeInteger(dueAt) ? "newCards" : dueAt <= now ? "due" : "scheduled";
    for (const bucket of [total, byDomain.get(card.domain)].filter(Boolean)) {
      bucket[key]++;
      if (key === "due" && dueAt < today.getTime()) bucket.overdue++;
    }
  }
  return { total, domains: domains.map(({ id, name }) => ({ id, name, ...byDomain.get(id) })) };
}

/**
 * #119 · Contagens da sessão, leitura pura. A primeira avaliação de cada cartão conta uma vez; prática e reapresentações
 * ficam à parte e não somam de novo. `reviewedKeys` e `practicedKeys` são o contrato para a #120 (chaves id.vN, sem duplicar).
 */
export function flashSessionSummary(session) {
  const practice = new Set(session.practice ?? []);
  const ratings = Object.fromEntries(Object.keys(recallLabels).map((id) => [id, 0]));
  const reviewedKeys = [], practicedKeys = [];
  session.outcomes.forEach((rating, index) => {
    if (!rating) return;
    const key = session.queue[index];
    if (practice.has(key)) practicedKeys.push(key);
    else { reviewedKeys.push(key); ratings[rating]++; }
  });
  const { remaining, exhausted } = flashSessionPlan(session);
  return { reviewed: reviewedKeys.length, practiced: practicedKeys.length, reentries: session.reentries.length,
    ratings, remaining, exhausted, reviewedKeys, practicedKeys, otherTab: session.outcomes.includes(null) };
}

export function selectFlashcards(pool, mode, progress, now, limit, misses = new Map(), pace = defaultFlashcardPace) {
  if (!sessionSizes.includes(limit)) return [];
  if (mode === "daily") {
    const overdue = pool.filter((card) => progress.has(card.id) && progress.get(card.id).dueAt <= now)
      .sort((a, b) => progress.get(a.id).dueAt - progress.get(b.id).dueAt || stableCompare(a.id, b.id));
    const due = interleave(overdue, limit);
    const fresh = pool.filter((card) => !progress.has(card.id));
    const newLimit = flashcardPaces[pace]?.newLimit ?? flashcardPaces[defaultFlashcardPace].newLimit;
    return [...due, ...interleave(fresh, Math.min(newLimit, limit - due.length))];
  }
  if (mode === "mistakes") {
    const ranked = [...pool].sort((a, b) => misses.get(b.id) - misses.get(a.id) || stableCompare(a.id, b.id));
    // Alterne apenas dentro de um mesmo nível de prioridade.
    const selected = [];
    for (let i = 0; i < ranked.length && selected.length < limit;) {
      let end = i + 1;
      while (end < ranked.length && misses.get(ranked[end].id) === misses.get(ranked[i].id)) end++;
      selected.push(...interleave(ranked.slice(i, end), limit - selected.length));
      i = end;
    }
    return selected;
  }
  return interleave(pool, limit);
}

export function cardsForMistakes(cards, missedQuestions) {
  const byCard = new Map();
  for (const refs of missedQuestions.values()) {
    const keys = new Set(refs);
    for (const card of cards)
      if (card.refs.some((ref) => keys.has(ref))) byCard.set(card.id, (byCard.get(card.id) ?? 0) + 1);
  }
  return byCard;
}
