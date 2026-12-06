import { flashCardKey, recallLabels } from "./aws-flashcards.js";
import { awsLibraryService } from "./data/aws-library/index.js";
import { practiceExamById, practiceLevels } from "./practice-content.js";
import { formatStudyDateTime } from "./study-dates.js";
import { e, formatOperationalDate } from "./ui.js";

const labels = {
  synced: "Sincronizado", syncing: "Sincronizando…", pending: "Alterações pendentes",
  offline: "Sem conexão", unavailable: "Sincronização indisponível", conflict: "Conflito que precisa de atenção",
};
const kinds = {
  favorite: "Favorito", reading: "Leitura", journey: "Metas de estudo", flashcard: "Revisão de Flashcard",
  attempt: "Tentativa de simulado",
};
const attemptStatuses = {
  active: "Em andamento", completed: "Concluída", expired: "Prazo encerrado", discarded: "Encerrada sem resultado",
};
const panels = new WeakMap();

function publicCatalog(path, toMap) {
  const result = { names: null, loading: null };
  result.load = () => result.names ? Promise.resolve() : result.loading ??= fetch(new URL(path, import.meta.url))
    .then((response) => {
      if (!response.ok) throw new Error("Catálogo indisponível");
      return response.json();
    })
    .then((data) => { result.names = toMap(data); })
    .catch(() => {})
    .finally(() => { result.loading = null; });
  return result;
}

const references = publicCatalog("./data/aws-flashcards/references.json", (entries) =>
  new Map(Object.entries(entries).map(([id, entry]) => [id, entry.name])));
const flashcards = publicCatalog("./data/aws-flashcards/deck.json", ({ cards }) =>
  new Map(cards.map((card) => [flashCardKey(card), card])));

function referenceName(id) {
  if (id?.startsWith("s:")) {
    const service = awsLibraryService(id.slice(2));
    if (service) return service.name;
  }
  return references.names?.get(id);
}

function contentName({ command, optimistic }, confirmed) {
  const { kind, id, data } = command;
  if (kind === "favorite" || kind === "reading") return referenceName(id) || "Conteúdo da biblioteca";
  if (kind === "flashcard") {
    const card = flashcards.names?.get(id);
    const topic = card?.refs?.map(referenceName).find(Boolean);
    return topic ? "Flashcard sobre " + topic : card?.question || "Flashcard";
  }
  if (kind === "attempt") {
    const examId = confirmed?.examId ?? data?.examId ?? optimistic?.base?.examId;
    const exam = practiceExamById(examId);
    const level = practiceLevels.find(({ id: levelId }) => levelId === exam?.difficultyId);
    return [level?.title, exam?.title || "Simulado"].filter(Boolean).join(" · ");
  }
  return "Minha Jornada de Estudos";
}

function goals(value) {
  if (!value) return "";
  return [
    ["flashcardsPerDay", "Flashcards por dia"],
    ["contentsPerWeek", "Conteúdos por semana"],
    ["examsPerWeek", "Simulados por semana"],
  ].filter(([key]) => Object.hasOwn(value, key))
    .map(([key, label]) => label + " — " + (value[key] ?? "sem meta"))
    .join(" · ");
}

function confirmedChange(kind, data) {
  if (!data) return "";
  if (kind === "favorite") return typeof data.active === "boolean" ? (data.active ? "Nos favoritos" : "Fora dos favoritos") : "";
  if (kind === "reading") {
    const marker = typeof data.studied === "boolean" && (data.studied ? "Marcado como estudado" : "Não marcado como estudado");
    return [
      marker,
      localTimeLabel("Conclusão em ", data.studiedAt),
      localTimeLabel("Última consulta em ", data.lastReadAt),
    ].filter(Boolean).join(" · ");
  }
  if (kind === "journey") {
    const values = goals(data.value);
    return [values, examDateSetting(data.value)].filter(Boolean).join(" · ");
  }
  if (kind === "flashcard") {
    return [recallLabels[data.rating], localTimeLabel("Próxima revisão em ", data.dueAt)].filter(Boolean).join(" · ");
  }
  if (kind === "attempt") {
    const deadline = Number.isFinite(data.deadline) && formatOperationalDate(new Date(data.deadline), "dateTime", "");
    const answered = data.answers && Object.values(data.answers).filter((answer) => answer.length).length;
    return [attemptStatuses[data.status], Number.isInteger(answered) ? answered + (answered === 1 ? " resposta registrada" : " respostas registradas") : "",
      deadline ? "Prazo em " + deadline + " (horário de Brasília)" : ""].filter(Boolean).join(" · ");
  }
  return "";
}

function localTimeLabel(label, timestamp) {
  const time = formatStudyDateTime(timestamp);
  return time ? label + time + " (horário deste dispositivo)" : "";
}

// A data de uma meta é um dia do calendário, sem conversão de fuso.
function examDateSetting(value) {
  if (!Object.hasOwn(value ?? {}, "examDate")) return "";
  const date = value.examDate ? formatOperationalDate(value.examDate, "shortDate", "data indisponível") : "sem data";
  return "Data planejada da prova — " + date;
}

function localChange({ kind, action, data }) {
  if (!data) return "";
  if (kind === "favorite" && typeof data.active === "boolean")
    return data.active ? "Adicionar aos favoritos" : "Remover dos favoritos";
  if (kind === "reading") {
    const marker = typeof data.studied === "boolean" && (data.studied ? "Marcar como estudado" : "Desmarcar como estudado");
    return [marker, localTimeLabel("Registrar consulta em ", data.lastReadAt)].filter(Boolean).join(" · ");
  }
  if (kind === "journey") return [goals(data.value), examDateSetting(data.value)].filter(Boolean).join(" · ");
  if (kind === "flashcard") return recallLabels[data.rating] || "";
  if (kind === "attempt") {
    if (action === "patch") return [
      data.answers && "Alterar respostas",
      data.flagged && "Alterar marcações",
      Object.hasOwn(data, "index") && "Alterar a questão de retomada",
      Object.hasOwn(data, "contentLanguage") && "Alterar o idioma",
      Object.hasOwn(data, "timerVisible") && "Alterar a exibição do relógio",
      data.checked && "Registrar conferência de respostas",
    ].filter(Boolean).join(" · ");
    return { create: "Iniciar tentativa", finalize: "Concluir tentativa", expire: "Encerrar pelo prazo",
      import: "Enviar tentativa deste dispositivo", discard: "Encerrar tentativa sem resultado" }[action] || "";
  }
  return "";
}

function conflictInfo(entry, sync) {
  const { kind, id } = entry.command;
  const remote = sync.record(kind, id);
  return {
    kind: kinds[kind],
    name: contentName(entry, remote?.data),
    confirmed: confirmedChange(kind, remote?.data),
    local: localChange(entry.command),
    canKeepRemote: Boolean(remote) && entry.reason !== "attempt_not_found",
  };
}

function statusDescription(status, pending, issues) {
  const waiting = pending === 1 ? "Uma alteração aguarda confirmação." : pending + " alterações aguardam confirmação.";
  if (issues.storage) return "O navegador teve um problema ao guardar alterações. Confira o armazenamento do navegador e tente novamente.";
  if (issues.access) return "A sessão não conseguiu acessar a sincronização. Confira sua conta e tente novamente.";
  if (status === "synced") return "O progresso sincronizado desta conta está disponível em outros dispositivos.";
  if (status === "syncing") return pending ? waiting : "Verificando o progresso desta conta.";
  if (status === "pending") return waiting;
  if (status === "offline") return pending
    ? waiting + " A sincronização retoma quando a conexão voltar."
    : "A confirmação em outros dispositivos depende da conexão.";
  if (status === "unavailable") return "A confirmação está indisponível agora. Tente atualizar em instantes.";
  return "Revise a alteração pendente quando puder.";
}

export const learningSyncStatusMarkup = () =>
  `<section id="learning-sync-status" class="learning-sync-status" aria-label="Sincronização do progresso">
    <div class="learning-sync-caption"><span role="status"></span>
      <p id="learning-sync-description"></p></div>
    <button type="button" class="text-link" data-action="refresh-learning-sync" aria-describedby="learning-sync-description">Atualizar</button>
    <details hidden class="learning-sync-conflicts"><summary>Revisar alterações em conflito</summary>
      <p>As alterações abaixo aguardam sua decisão. Você pode fechar e revisar mais tarde.</p>
      <ul></ul></details>
    <p class="learning-sync-feedback" aria-live="polite"></p>
  </section>`;

function conflictMarkup(entry, sync, index) {
  const info = conflictInfo(entry, sync);
  const id = "learning-sync-choice-" + index;
  return `<li data-learning-conflict>
    <strong>${e(info.name)}</strong><p>${e(info.kind)}</p>
    <dl><dt>Última confirmação disponível</dt><dd>${e(info.confirmed || "Nenhuma informação confirmada disponível para comparar.")}</dd>
      <dt>Sua alteração</dt><dd>${e(info.local || "Detalhes indisponíveis.")}</dd></dl>
    <p id="${id}">${info.canKeepRemote
      ? "Sua alteração acima será descartada. O progresso já sincronizado permanece."
      : "Sua alteração acima será descartada e deixará de ser enviada."}</p>
    <button type="button" class="text-link" data-action="accept-learning-remote"
      data-operation-id="${e(entry.command.operationId)}" aria-describedby="${id}">${info.canKeepRemote
      ? "Usar versão sincronizada" : "Retirar alteração pendente"}</button>
  </li>`;
}

export function keepLearningSyncPanel(slot, previous, sync) {
  if (slot && previous && panels.get(previous)?.sync === sync) {
    slot.replaceWith(previous);
    return previous;
  }
  return slot;
}

export function restoreLearningSyncFocus(slot, focused) {
  if (!slot || !focused) return false;
  const operation = focused.dataset.operationId;
  const target = slot.contains(focused) && !focused.closest("[hidden]") ? focused
    : operation && [...slot.querySelectorAll("[data-operation-id]")].find((button) => button.dataset.operationId === operation)
      || slot.querySelector("details:not([hidden]) summary")
      || slot.querySelector("[data-action=refresh-learning-sync]");
  target?.focus({ preventScroll: true });
  return Boolean(target);
}

export function paintLearningSyncStatus(slot, sync, online, retryNames = false) {
  if (!slot || !sync) return;
  let model = panels.get(slot);
  if (model?.sync !== sync) {
    model = { sync, list: "" };
    panels.set(slot, model);
  }
  const pending = sync.pending();
  const conflicts = pending.filter(({ status }) => status === "conflict");
  const status = sync.status();
  const label = slot.querySelector("[role=status]");
  if (label.textContent !== labels[status]) label.textContent = labels[status];
  const description = slot.querySelector("#learning-sync-description");
  const next = statusDescription(status, pending.length - conflicts.length, sync.issues());
  if (description.textContent !== next) description.textContent = next;
  slot.dataset.syncState = status;
  slot.querySelector("[data-action=refresh-learning-sync]").setAttribute("aria-disabled", String(!online));
  const details = slot.querySelector("details");
  const list = details.querySelector("ul");
  const markup = conflicts.map((entry, index) => conflictMarkup(entry, sync, index)).join("");
  if (markup !== model.list) {
    const active = slot.ownerDocument.activeElement;
    const keepFocus = details.contains(active);
    model.list = markup;
    details.hidden = !conflicts.length;
    list.innerHTML = markup;
    if (keepFocus) restoreLearningSyncFocus(slot, active);
  }
  if (!online) return;
  const needsCards = conflicts.some(({ command }) => command.kind === "flashcard");
  const needsNames = needsCards || conflicts.some(({ command }) =>
    ["favorite", "reading"].includes(command.kind) && !referenceName(command.id));
  const loads = [];
  if (needsNames && (!model.references || retryNames)) {
    model.references = true;
    loads.push(references.load());
  }
  if (needsCards && (!model.flashcards || retryNames)) {
    model.flashcards = true;
    loads.push(flashcards.load());
  }
  if (loads.length) Promise.all(loads).then(() => {
    if (slot.isConnected && panels.get(slot) === model) paintLearningSyncStatus(slot, sync, navigator.onLine);
  });
}

export function acceptLearningConflict(slot, sync, button, confirmChoice) {
  if (panels.get(slot)?.sync !== sync) return;
  const id = button.dataset.operationId;
  const entry = sync.pending().find(({ command, status }) => status === "conflict" && command.operationId === id);
  if (!entry) return;
  const { name, local, canKeepRemote } = conflictInfo(entry, sync);
  const subject = name + (local ? " — " + local : "");
  const question = canKeepRemote ? "Usar a versão sincronizada de " + subject + "? A alteração pendente deste dispositivo será descartada."
    : "Retirar a alteração pendente de " + subject + "? Ela será descartada e deixará de ser enviada.";
  if (!confirmChoice(question)) return;
  const accepted = sync.discardConflict(id);
  slot.querySelector(".learning-sync-feedback").textContent = accepted
    ? canKeepRemote ? "Alteração pendente descartada. O progresso sincronizado foi mantido." : "Alteração pendente descartada."
    : "Não foi possível aplicar a escolha. Revise a alteração e tente novamente.";
  paintLearningSyncStatus(slot, sync, navigator.onLine);
}
