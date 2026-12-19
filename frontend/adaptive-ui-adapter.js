import { comparisonPath, comparisonReference, getComparison } from "./aws-comparisons/index.js";

// #106 Product UI: fronteira entre a interface e o Selection Engine / backend (OWNER_DECISION 7607801972).
// A UI só chama estes métodos. Ela não seleciona questões, não corrige e não calcula prazo.
//
// readiness() -> { status, reason?, canStart, startGeneration, sessions: [{ id, mode, index, total, deadline, sync }],
//   completed?: [{ id, mode, total, completedAt }] }
//   status: "ready" | "loading" | "no-priority" | "exposure-unavailable" | "start-closed" | "legacy-api" | "unavailable" | "offline"
//   reason (no-priority): "empty-history" | "small-sample" | "no-open-errors"
// preview({ count, mode, timeLimitMinutes }) -> Preview (sem gravar nada, sem relógio)
//   { requestedCount, effectiveCount, offer: null | "preview-10" | "existing-training", eligible, banks,
//     period: { label }, coverage: { text }, origin, themes: [{ title, count }], quotas: { priority, review, consolidation },
//     themeCapRelaxed, policyVersion, catalogRevision, seed? }
// confirm(preview, { mode, timeLimitMinutes, operationId }) -> { status, session? }
//   status: "confirmed" | "suspended" | "catalog-conflict" | "offline" | "unavailable"
// read(id) -> Session | null
//   { id, mode, version, index, total, deadline|null, startedAt, lang, answers, flagged, checked, sync, assetState,
//     terminal?, slots: [{ slot, theme, multi, stem: { pt, en }, options: [{ id, pt, en }] }] }
// patch(id, changes, expectedVersion) -> { status: "saved" | "pending" | "offline" | "conflict" | "expired" | "unavailable", session }
// check(id, slot) -> { slot, correct, explanation? }   (somente prática)
// finalize(id, { version?, readOnly? }?) -> { status: "completed" | "changed" | "unavailable-recoverable", result?, session? }
// check(id, slot, { version, answer }?) -> também { stale: true, session } quando o servidor tem outra resposta no slot
// expire(id) -> { status: "completed", result }
// result: { id, mode, total, correct, incorrect, partial, omitted, percent, origin: { label }, practicedAt, review? }
const methods = ["readiness", "preview", "confirm", "read", "patch", "check", "finalize", "expire"];

// Sem adapter válido a UI não aparece na Jornada.
export const isAdapter = (adapter) => Boolean(adapter) && methods.every((name) => typeof adapter[name] === "function");

export async function loadPreviewCatalog(signal) {
  const response = await fetch(new URL("./learning-editorial/v1/catalog.json", import.meta.url), { signal });
  if (!response.ok) throw new Error("Catálogo adaptativo indisponível.");
  return response.json();
}

// ---- Adapter HTTP ----------------------------------------------------------------------------------------------------------
// Consome o contrato do kind `adaptive-attempt` de /learning/clf-c02/progress (OpenAPI do PR #172) pelo cliente `learning` de
// api.js. Seleção é do motor local (adaptive-selection.js); prazo, correção, manifesto e localizadores são do servidor.
// A Jornada registra este adapter após confirmar a sessão autenticada e o opt-in da release.
const kind = "adaptive-attempt";
const languages = { pt: "pt-BR", en: "en" };
const uuid = () => globalThis.crypto.randomUUID();
const hex = (buffer) => Array.from(new Uint8Array(buffer), (byte) => byte.toString(16).padStart(2, "0")).join("");
// shortcut: no máximo 10 páginas (500 registros) por canal de exposição; além disso a leitura vira "loading" e o início fica fechado.
const pageLimit = 10;
const hasTerminalResult = ({ status, result }) => (status === "completed" || status === "expired") && Boolean(result);

function editorialText(value, lang) {
  const source = lang === "en" && typeof value?.en === "string" && value.en.trim() ? "en" : "pt";
  const text = value?.[source];
  return typeof text === "string" && text.trim() ? { text, lang: languages[source] } : null;
}

function studyLinks(refs) {
  if (!Array.isArray(refs)) return [];
  return [...new Set(refs)].flatMap((ref) => {
    if (typeof ref !== "string") return [];
    const [type, slug, extra] = ref.split(":");
    if (!slug || extra !== undefined) return [];
    if (type === "c") {
      const group = getComparison(slug);
      return group ? [{ path: comparisonPath(group), title: group.title }] : [];
    }
    if (type !== "s" && type !== "f") return [];
    const entry = comparisonReference([type === "s" ? "service" : "fundamental", slug]);
    return entry ? [{ path: entry.path, title: entry.title }] : [];
  });
}

function failureStatus(error) {
  if (error?.network || error?.name === "AbortError" || error?.name === "TimeoutError" || error?.status === undefined) return "offline";
  return error.status;
}

/**
 * @param {object} options
 * @param {{ list, get, mutate }} options.learning  cliente de api.js (ou equivalente) com status/code nos erros.
 * @param {() => Promise<{ model, currentModel?, catalog }>} options.selectionInput  modelo da Jornada e projeção editorial da conta.
 * @param {string} options.ownerId
 * @param {string} options.certificationId
 */
export function createHttpAdapter({
  learning, selectionInput, ownerId, certificationId, now = () => Date.now(),
  fetchAsset = (url, signal) => fetch(url, { cache: "no-store", signal }),
  newId = uuid, subject, current, signal,
}) {
  const options = subject ? { subject, current, signal } : undefined;
  const commands = new Map();

  async function pages(channel) {
    const records = [];
    let cursor = null;
    let capabilities = null;
    for (let page = 0; page < pageLimit; page++) {
      const reply = await learning.list(channel, cursor, options);
      records.push(...reply.items);
      capabilities ??= reply.capabilities ?? null;
      cursor = reply.nextCursor;
      if (!cursor) return { records, capabilities, nextCursor: null };
    }
    return { records, capabilities, nextCursor: cursor };
  }

  async function exposure(channel) {
    try {
      const { records, nextCursor } = await pages(channel);
      return { ownerId, certificationId, status: "ready", records, nextCursor };
    } catch (error) {
      const status = failureStatus(error);
      return { ownerId, certificationId, status: status === "offline" ? "offline" : status === 404 || status === 400 ? "legacy-api" : "unavailable", records: [] };
    }
  }

  const record = async (id) => (await learning.get(kind, id, options)).record;

  // Progresso confirmado, no formato do controlador. A chave dos slots é o número do slot.
  const progress = ({ version, data }) => ({
    version, index: data.index, answers: structuredClone(data.answers), flagged: [...data.flagged], checked: [...data.checked],
    lang: data.contentLanguage === "en" ? "en" : "pt",
  });

  async function verifiedAsset(slot, timeout) {
    const cancellation = signal && timeout ? AbortSignal.any([signal, timeout]) : signal ?? timeout;
    const { releaseId, sha256 } = slot.editorialAsset;
    const response = await fetchAsset(`/releases/${releaseId}/learning-editorial/v1/${sha256}.json`, cancellation);
    if (!response.ok) return null;
    const bytes = await response.arrayBuffer();
    if (hex(await globalThis.crypto.subtle.digest("SHA-256", bytes)) !== sha256) return null;
    const question = JSON.parse(new TextDecoder().decode(bytes));
    const fields = ["sourceExamId", "bankVersion", "questionId", "editorialRevision"];
    const options = new Map((question.options ?? []).map((option) => [option.id, option]));
    // Sem `multi` booleano a cardinalidade é desconhecida: não se infere escolha única.
    if (typeof question.multi !== "boolean" || !fields.every((field) => question[field] === slot[field]) || options.size !== slot.optionOrder.length ||
        !slot.optionOrder.every((id) => options.has(id))) return null;
    return { question, options };
  }

  async function intactManifest(data) {
    const { adaptiveManifestHash } = await import("./adaptive-identity.js");
    return (await adaptiveManifestHash({ ...data, slots: data.questionRefs })) === data.manifestHash;
  }

  async function slotsFor(data) {
    const assets = await Promise.all(data.questionRefs.map((slot) => verifiedAsset(slot).catch(() => null)));
    const intact = (await intactManifest(data)) && assets.every(Boolean);
    // Sem o manifesto íntegro e todos os assets verificados nada é exibido como questão (retenção editorial).
    const slots = data.questionRefs.map((slot, index) => {
      const asset = intact ? assets[index] : null;
      return {
        slot: slot.slot, theme: slot.creditedTheme ?? "",
        // O servidor não informa a cardinalidade; ela vem do asset editorial (`multi`), exigido em verifiedAsset.
        multi: Boolean(asset?.question.multi),
        stem: asset?.question.stem ?? { pt: "", en: "" },
        options: slot.optionOrder.map((id) => ({ id, pt: asset?.options.get(id).pt ?? "", en: asset?.options.get(id).en ?? asset?.options.get(id).pt ?? "" })),
      };
    });
    return { slots, intact };
  }

  async function resultFor({ id, data }) {
    const { total, correct, incorrect, partial, omitted, percent, slots } = data.result;
    const outcomes = Array.isArray(slots) ? slots : [];
    const intact = outcomes.length > 0 && await intactManifest(data).catch(() => false);
    const references = new Map(intact ? data.questionRefs.map((ref) => [ref.slot, ref]) : []);
    const lang = data.contentLanguage === languages.en ? "en" : "pt";
    const signal = intact ? AbortSignal.timeout(15000) : undefined;
    const review = await Promise.all(outcomes.map(async ({ slot, outcome }) => {
      const ref = references.get(slot);
      const asset = ref ? await verifiedAsset(ref, signal).catch(() => null) : null;
      const stem = editorialText(asset?.question.stem, lang);
      if (!stem) return { slot, outcome };
      const selected = new Set(data.answers?.[slot] ?? []);
      return {
        slot, outcome, stem, explanation: editorialText(asset.question.explanation, lang),
        answers: ref.optionOrder.filter((id) => selected.has(id))
          .map((id) => editorialText(asset.options.get(id), lang)).filter(Boolean),
        links: studyLinks(asset.question.primaryRefs),
      };
    }));
    return { id, mode: data.mode, total, correct, incorrect, partial, omitted, percent,
      origin: { label: "Análise local do histórico de simulados" }, practicedAt: data.completedAt, review };
  }

  async function sessionFrom(rec) {
    const { data } = rec;
    const { slots, intact } = await slotsFor(data);
    return { id: rec.id, mode: data.mode, ...progress(rec), total: data.questionRefs.length, deadline: data.deadline, startedAt: data.startedAt,
      sync: { status: "confirmed", pending: 0 }, assetState: intact ? "ok" : "unavailable",
      terminal: data.status === "active" ? null : { practicedAt: data.completedAt }, slots };
  }

  const mutation = (id, action, expectedVersion, data) =>
    ({ kind, id, action, operationId: newId(), expectedVersion, data });

  // `expected.version` (conclusão voluntária) é a versão cujas respostas a pessoa confirmou; outra versão devolve "changed".
  // A expiração não usa versão esperada: o prazo do servidor vale independentemente do que a tela mostra.
  // Reabrir um resultado pelo histórico só consulta uma tentativa que já terminou.
  async function closeAttempt(id, action, expected) {
    let rec = await record(id);
    if (rec.data.status === "active") {
      if (expected?.readOnly) return { status: "unavailable-recoverable" };
      if (expected && rec.version !== expected.version) return { status: "changed", session: progress(rec) };
      try { await learning.mutate(mutation(id, action, rec.version, {}), options); }
      catch (error) {
        if (error?.status !== 409) throw error;
        rec = await record(id);
        if (expected && rec.data.status === "active") return { status: "changed", session: progress(rec) };
      }
      // O prazo ou outro dispositivo já encerrou: a leitura seguinte traz o resultado confirmado.
      rec = await record(id);
    }
    if (!hasTerminalResult(rec.data)) throw new Error("adaptive_result_unavailable");
    return { status: "completed", result: await resultFor(rec) };
  }

  return {
    async readiness() {
      try {
        const { records, capabilities, nextCursor } = await pages(kind);
        if (!capabilities) return { status: "legacy-api", canStart: false, sessions: [] };
        const sessions = records.filter(({ data }) => data.status === "active").map(({ id, data, version }) => ({
          id, mode: data.mode, index: data.index, total: data.questionRefs.length, deadline: data.deadline,
          sync: { status: "confirmed", pending: 0 }, version,
        }));
        const completed = records.filter(({ data }) => hasTerminalResult(data)).map(({ id, data }) => ({
          id, mode: data.mode, total: data.result.total, completedAt: data.completedAt,
        })).sort((a, b) => b.completedAt - a.completedAt);
        const open = capabilities.canStart && !nextCursor;
        return { status: nextCursor ? "loading" : open ? "ready" : "start-closed", canStart: open,
          startGeneration: capabilities.startGeneration, sessions, completed };
      } catch (error) {
        const status = failureStatus(error);
        return { status: status === "offline" ? "offline" : status === 404 || status === 400 ? "legacy-api" : "unavailable", canStart: false, sessions: [] };
      }
    },

    async preview({ count, mode, timeLimitMinutes }) {
      const { selectAdaptivePreview } = await import("./adaptive-selection.js");
      const [input, traditional, adaptive] = await Promise.all([selectionInput(), exposure("attempt"), exposure(kind)]);
      return selectAdaptivePreview({ ...input, ownerId, certificationId, reads: { traditional, adaptive }, count, mode, timeLimitMinutes, asOf: now() });
    },

    async confirm(preview, { operationId }) {
      try {
        const { adaptiveCreateCommand } = await import("./adaptive-selection.js");
        let command = commands.get(operationId);
        if (!command) {
          // A geração anunciada é lida na confirmação e fica retida com o comando durante os retries do mesmo operationId.
          const { capabilities } = await learning.list(kind, null, options);
          if (!capabilities?.canStart) return { status: "suspended" };
          command = adaptiveCreateCommand(preview, { id: newId(), operationId, expectedStartGeneration: capabilities.startGeneration });
          commands.set(operationId, command);
        }
        const ack = await learning.mutate(command, options);
        return { status: "confirmed", session: { id: ack.id, version: ack.version } };
      } catch (error) {
        const status = failureStatus(error);
        if (status === "offline") return { status: "offline" };
        if (error.code === "adaptive_start_suspended") { return { status: "suspended" }; }
        if (error.code === "adaptive_catalog_conflict") { return { status: "catalog-conflict" }; }
        return { status: "unavailable" };
      }
    },

    async read(id) {
      try { return await sessionFrom(await record(id)); }
      catch (error) { if (error?.status === 404) return null; throw error; }
    },

    async patch(id, changes, expectedVersion) {
      const data = { index: changes.index, answers: changes.answers, flagged: changes.flagged, checked: changes.checked,
        contentLanguage: languages[changes.lang] ?? languages.pt };
      try {
        const ack = await learning.mutate(mutation(id, "patch", expectedVersion, data), options);
        return { status: "saved", session: { version: ack.version, sync: { status: "confirmed", pending: 0 } } };
      } catch (error) {
        const status = failureStatus(error);
        if (status === "offline") return { status: "offline" };
        if (error.code === "version_conflict") {
          // Leitura do mesmo ID depois do 409. Se falhar, remoteSession é null e o controlador não grava sobre a versão antiga.
          try { return { status: "conflict", remoteSession: progressOrTerminal(await record(id)) }; }
          catch { return { status: "conflict", remoteSession: null }; }
        }
        if (error.code === "attempt_expired" || error.code === "attempt_closed") return { status: "expired" };
        return { status: "unavailable" };
      }
    },

    // `expected.answer` é a resposta que a pessoa vê. Se o servidor tiver outra no slot, não há feedback (stale).
    async check(id, slot, expected) {
      const sameAnswer = (a = [], b = []) => [...a].sort().join() === [...b].sort().join();
      const rec = await record(id);
      // Outra versão com a mesma resposta no slot não muda o feedback; a gravação abaixo usa CAS na versão lida.
      if (expected && !sameAnswer(rec.data.answers[slot], expected.answer)) {
        return { slot, correct: null, stale: true, session: progress(rec) };
      }
      const checked = [...new Set([...rec.data.checked, slot])];
      try { await learning.mutate(mutation(id, "patch", rec.version, { checked }), options); }
      catch (error) {
        if (error?.code !== "version_conflict") throw error;
        return { slot, correct: null, stale: true, session: progress(await record(id)) };
      }
      const after = await record(id);
      if (expected && !sameAnswer(after.data.answers[slot], expected.answer)) return { slot, correct: null, stale: true, session: progress(after) };
      return { slot, correct: after.data.checks?.[slot]?.correct ?? null, session: progress(after) };
    },

    finalize: (id, expected) => closeAttempt(id, "finalize", expected).catch(() => ({ status: "unavailable-recoverable" })),
    expire: (id) => closeAttempt(id, "expire"),
  };

  function progressOrTerminal(rec) {
    return rec.data.status === "active" ? progress(rec) : { ...progress(rec), terminal: { practicedAt: rec.data.completedAt } };
  }
}
