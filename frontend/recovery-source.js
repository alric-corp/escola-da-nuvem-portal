// Fonte autenticada do plano de recuperação CLF-C02 (#165, worker B). Módulo sem DOM, sem storage e sem rede própria:
// recebe `get` (learning.get) e `validate` por injeção. O plano vive só na memória desta instância.
// Uma leitura por montagem da Jornada (sem retry em laço); descarte ao sair da Jornada, em logout e na troca de conta.
// shortcut: um exame iniciado durante a leitura a cancela e consome a leitura da montagem; o plano só volta na próxima montagem.

import { RECOVERY_CERTIFICATION, RECOVERY_SCHEMA_VERSION } from "./recovery-contract.js";

export const RECOVERY_KIND = "prescription";
export const RECOVERY_ID = "current";

const isAbort = (error) => error?.name === "AbortError";

// Revogação válida (#165): o backend grava a próxima revisão com `topics: []` e o GET devolve 200. Só esse formato exato
// (mesmos cinco campos do plano, sem tópicos) vira "sem plano"; topics ausente, nulo ou outro tipo continua erro.
const REVOCATION_KEYS = ["certification", "planId", "revision", "schemaVersion", "topics"];
const isRevocation = (data) => data !== null && typeof data === "object" && !Array.isArray(data) &&
  Object.keys(data).sort().join() === REVOCATION_KEYS.join() &&
  data.schemaVersion === RECOVERY_SCHEMA_VERSION && data.certification === RECOVERY_CERTIFICATION &&
  typeof data.planId === "string" && data.planId !== "" && Number.isInteger(data.revision) && data.revision >= 1 &&
  Array.isArray(data.topics) && data.topics.length === 0;

// Opções que a página da Jornada espera, a partir da visão da fonte e do progresso já lido pelo handler.
export const pageOptions = ({ status, plan }, { contents, versions }) => ({
  recoveryPlan: plan ?? undefined, recoveryState: status, recoveryContents: contents,
  recoveryVersions: versions instanceof Map ? Object.fromEntries(versions) : versions,
});

export function createRecoverySource({ get, validate, onChange = () => {} }) {
  let owner = null;
  let mounted = false;
  let read = false;
  let exam = false;
  // Histórico de tentativas: "ready" (confirmado), "pending" ou "failed". Sem ele confirmado não há leitura nem passos.
  let history = "pending";
  let outcome = "idle"; // idle | loading | absent | error | ready
  let plan = null;
  let controller = null;
  let generation = 0;

  const notify = () => queueMicrotask(onChange);

  function stop() {
    generation++;
    controller?.abort();
    controller = null;
  }

  function reset() {
    stop();
    owner = null; mounted = false; read = false; exam = false; history = "pending"; outcome = "idle"; plan = null;
  }

  function finish(mine, next, value = null) {
    if (mine !== generation) return;
    controller = null;
    outcome = next;
    plan = value;
    notify();
  }

  async function load() {
    stop();
    const mine = generation;
    controller = new AbortController();
    read = true;
    outcome = "loading";
    notify();
    try {
      const reply = await get(RECOVERY_KIND, RECOVERY_ID, {
        signal: controller.signal, subject: owner, current: () => mine === generation,
      });
      const record = reply?.record;
      if (record?.kind === RECOVERY_KIND && record.id === RECOVERY_ID && isRevocation(record.data)) return finish(mine, "absent");
      const valid = record?.kind === RECOVERY_KIND && record.id === RECOVERY_ID && validate(record.data)?.ok === true;
      finish(mine, valid ? "ready" : "error", valid ? record.data : null);
    } catch (error) {
      if (isAbort(error) || mine !== generation) return;
      // 400 (rota ainda sem o tipo) e 404 (sem plano ou revogado) significam "sem plano"; o resto é falha discreta.
      finish(mine, [400, 404].includes(error?.status) ? "absent" : "error");
    }
  }

  return {
    // Chamada após cada render da Jornada. `active`: a Jornada está visível e há conta autenticada com sincronização.
    sync({ owner: who, active, examActive, history: attempts = "ready" }) {
      if (!active || !who) return reset();
      if (mounted && owner !== who) reset();
      mounted = true;
      owner = who;
      exam = Boolean(examActive);
      history = attempts;
      if (history !== "ready") return; // a leitura só começa com o histórico confirmado; `view` mostra o que couber
      if (exam) {
        // Em exame não há chamada nem passos; uma leitura em voo é cancelada.
        if (outcome === "loading") { stop(); outcome = "absent"; }
        return;
      }
      if (!read) void load();
    },
    reset,
    // Em exame o plano (se já lido) segue na memória: a página só mostra a pausa, sem passos (recoveryPanel).
    // Sem histórico confirmado: no máximo o carregando; se a leitura do histórico falhar, nada de recomendações.
    view: () => history === "failed" ? { status: "absent", plan: null }
      : history === "pending" && mounted ? { status: "loading", plan: null }
        : { status: exam && mounted ? "exam" : outcome, plan },
  };
}
