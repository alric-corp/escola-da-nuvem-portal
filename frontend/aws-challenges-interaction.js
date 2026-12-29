import { availableChallengeOptions, challengeOptionName, placeChallengeOption, validateChallenge } from "./aws-challenges.js";

export function mountChallenge(root, definition, { optionVisual, resultContent, record, temporaryNotice }) {
  const options = new Map(definition.options.map((item) => [item.id, item]));
  // O mesmo nome por extenso (#257) da paleta e da lista vale para a posição, a seleção e os anúncios.
  const nameOf = (id) => challengeOptionName(options.get(id));
  const find = (selector) => root.querySelector(selector);
  const palette = [...root.querySelectorAll("[data-challenge-option]")];
  const slots = new Map(definition.slots.map(({ id, title }) => [id, {
    title,
    target: find(`[data-challenge-slot="${id}"]`),
    remove: find(`[data-challenge-remove="${id}"]`),
    list: find(`[data-challenge-list="${id}"]`),
    listChoice: find(`[data-challenge-list-choice="${id}"]`),
    status: find(`[data-challenge-status="${id}"]`),
    card: find(`[data-challenge-drop="${id}"]`),
  }]));
  const progress = find("progress");
  const count = find("[data-challenge-count]");
  const remaining = find("[data-challenge-remaining]");
  const controls = find(".aws-challenge-controls");
  // Com texto ampliado, até a mudança de 9 para 10 pode aumentar a altura da barra.
  if (typeof ResizeObserver === "function") {
    new ResizeObserver(() => {
      root.style.setProperty("--challenge-controls-height", `${controls.offsetHeight}px`);
    }).observe(controls);
  }
  const live = find("[data-challenge-live]");
  const selected = find("[data-challenge-selection]");
  const feedback = find("[data-challenge-result]");
  const allPlaced = find("[data-challenge-palette-empty]");
  const setRiskPracticeComplete = definition.diagramPractice ? mountRiskPractice(root, definition.diagramPractice.choices) : null;
  // V1 mantém "classe" nos cartões e "serviço" nos diagramas; os desafios novos declaram o substantivo em `layout.choiceLabel`.
  const empty = definition.layout.choiceLabel ?? (definition.layout.kind === "cards" ? "Escolher classe" : "Escolher serviço");
  let placements = new Map();
  let available = availableChallengeOptions(definition, placements);
  let selection = null;
  let result;

  const say = (message) => { live.textContent = message; };
  const buttonSelection = (button) => button.dataset.challengeOption ? { option: button.dataset.challengeOption } :
    { option: placements.get(button.dataset.challengeSlot), from: button.dataset.challengeSlot };
  const selectionSource = ({ option, from }) => from ? slots.get(from).target :
    palette.find((button) => button.dataset.challengeOption === option);

  function select(next) {
    selection = next;
    for (const button of palette) button.setAttribute("aria-pressed", String(selection?.option === button.dataset.challengeOption && !selection.from));
    for (const [id, { target, card, title }] of slots) {
      if (placements.has(id)) target.setAttribute("aria-pressed", String(selection?.from === id));
      else {
        target.removeAttribute("aria-pressed");
        const label = selection ? "Colocar aqui" : empty;
        target.firstElementChild.textContent = label;
        target.setAttribute("aria-label", `${title}, ${label.toLowerCase()}`);
      }
      card.toggleAttribute("data-available", !!selection && selection.from !== id);
    }
    selected.hidden = !selection;
    const label = selection && nameOf(selection.option);
    selected.textContent = label ? `${label} selecionado. Escolha uma posição.` : "";
    return selected.textContent;
  }

  function updateBoard() {
    // Paleta, listas e anúncios usam a mesma disponibilidade: a peça de uso único posicionada sai da paleta e das listas das
    // outras posições, e volta quando deixa a posição.
    available = availableChallengeOptions(definition, placements);
    for (const button of palette) button.hidden = !available.has(button.dataset.challengeOption);
    allPlaced.hidden = palette.some((button) => !button.hidden);
    for (const [id, { target, remove, list, listChoice, title }] of slots) {
      const option = options.get(placements.get(id));
      target.innerHTML = option ? optionVisual(option) : `<span class="aws-challenge-empty-label">${empty}</span>`;
      if (option) target.setAttribute("aria-label", `${title}, ${nameOf(option.id)}`);
      target.toggleAttribute("data-filled", Boolean(option));
      remove.hidden = !option;
      for (const item of list.options) item.disabled = Boolean(item.value) && item.value !== option?.id && !available.has(item.value);
      list.value = option?.id ?? "";
      // O seletor fechado corta rótulos longos; a escolha completa aparece junto ao controle, em texto que quebra linha.
      listChoice.textContent = option ? nameOf(option.id) : "";
      listChoice.hidden = !option;
    }
    progress.value = placements.size;
    const pending = slots.size - placements.size;
    count.textContent = `${placements.size}/${slots.size} preenchidas`;
    remaining.textContent = pending === 1 ? "Falta 1" : `Faltam ${pending}`;
    select(null);
  }

  function clearFeedback() {
    if (!result) return "";
    result = null;
    feedback.hidden = true;
    feedback.replaceChildren();
    for (const { card, target, status } of slots.values()) {
      status.hidden = true;
      status.textContent = "";
      target.removeAttribute("aria-describedby");
      delete card.dataset.outcome;
    }
    return " Valide novamente para atualizar o resultado.";
  }

  // Uma colocação tira no máximo uma peça da paleta e devolve no máximo uma (a que deixou a posição).
  function paletteChange(before) {
    const left = [...before].some((id) => !available.has(id));
    const back = [...available].find((id) => !before.has(id));
    return (left ? ` ${allPlaced.hidden ? "A peça saiu da paleta." : allPlaced.textContent}` : "") +
      (back ? ` ${nameOf(back)} voltou para a paleta.` : "");
  }

  function place(id, next) {
    drag.discard();
    const { title } = slots.get(id);
    if (next?.from && placements.get(next.from) !== next.option) {
      select(null);
      say("Movimento cancelado.");
      return;
    }
    const updated = placeChallengeOption(placements, id, next);
    if (updated === placements) {
      select(null);
      say(`${title} permanece com a mesma escolha.`);
      return;
    }
    // A mesma regra vale fora da interface: uma peça de uso único já posicionada não entra em outra posição.
    if (next && !next.from && !available.has(next.option)) {
      updateBoard();
      say(`${nameOf(next.option)} já ocupa outra posição.`);
      return;
    }
    const other = next?.from && placements.get(id);
    const before = available;
    placements = updated;
    const previous = clearFeedback();
    updateBoard();
    const message = next ? `${nameOf(next.option)} em ${title}.` : `${title} está sem escolha.`;
    const swapped = other ? ` ${nameOf(other)} em ${slots.get(next.from).title}.` : "";
    say(message + swapped + paletteChange(before) + previous);
  }

  function validate() {
    drag.discard();
    select(null);
    const current = validateChallenge(definition, placements);
    result = current;
    feedback.innerHTML = resultContent(current);
    feedback.hidden = false;
    setRiskPracticeComplete?.(current.complete);
    for (const { slot, ok, option } of current.slots) {
      const { card, status, target } = slots.get(slot.id);
      card.dataset.outcome = ok ? "met" : "unmet";
      status.textContent = ok ? "Atende aos requisitos" : option ? "Revise os requisitos" : "Sem escolha";
      status.hidden = false;
      target.setAttribute("aria-describedby", status.id);
    }
    const title = find("#aws-challenge-result-title");
    title.focus({ preventScroll: true });
    title.scrollIntoView({ block: "start" });
    say(title.textContent);
    record(current.metRequirements).then((saved) => {
      if (!saved && temporaryNotice && result === current) {
        find("[data-challenge-save-state]").textContent = temporaryNotice;
        say(temporaryNotice);
      }
    });
  }

  const drag = attachDrag(root, {
    buttonSelection, optionVisual: ({ option }) => optionVisual(options.get(option)),
    start: () => select(null),
    drop: (id, from) => {
      place(id, from);
      slots.get(id).target.focus({ preventScroll: true });
    },
    cancel: (from) => {
      // Depois de uma rolagem durante o arrasto, o alvo precisa voltar à área visível. Um elemento já focado não rola sozinho.
      const source = selectionSource(from);
      source.focus();
      source.scrollIntoView({ block: "nearest", inline: "nearest" });
      say("Movimento cancelado.");
    },
  });

  root.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button || !root.contains(button) || drag.ignoreClick(event)) return;
    const { challengeOption, challengeSlot, challengeRemove, challengeAction } = button.dataset;
    if (challengeOption || (challengeSlot && !selection && placements.has(challengeSlot))) {
      const next = buttonSelection(button);
      if (!selection || selectionSource(selection) !== button) say(select(next));
      else {
        select(null);
        say("Seleção cancelada.");
      }
    } else if (challengeSlot) {
      if (selection?.from === challengeSlot) {
        select(null);
        say("Seleção cancelada.");
      } else if (selection) place(challengeSlot, selection);
      else {
        palette.find((piece) => !piece.hidden)?.focus();
        say("Escolha primeiro um item da paleta.");
      }
    } else if (challengeRemove) {
      place(challengeRemove, null);
      slots.get(challengeRemove).target.focus();
    } else if (challengeAction === "list") {
      const list = find(".aws-challenge-list");
      list.open = true;
      const summary = list.querySelector("summary");
      summary.focus({ preventScroll: true });
      summary.scrollIntoView({ block: "start" });
    } else if (challengeAction === "validate") validate();
    else if (challengeAction === "review") slots.values().next().value.target.focus();
    else if (challengeAction === "reset") {
      drag.discard();
      const before = available;
      placements = new Map();
      clearFeedback();
      updateBoard();
      palette[0].focus();
      say(`Montagem reiniciada. Todas as posições estão vazias.${available.size > before.size ? " Todas as peças voltaram para a paleta." : ""}`);
    }
  });

  root.addEventListener("change", (event) => {
    const { challengeList } = event.target.dataset;
    if (!challengeList) return;
    const option = event.target.value;
    place(challengeList, option ? { option } : null);
  });
  root.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (drag.cancel()) event.preventDefault();
    else if (selection && (event.target.tagName !== "SELECT")) {
      const source = selectionSource(selection);
      select(null);
      source.focus();
      say("Seleção cancelada.");
      event.preventDefault();
    }
  });
  updateBoard();
}

function mountRiskPractice(root, choices) {
  const practice = root.querySelector("[data-risk-practice]");
  const disclosure = practice.querySelector("details");
  const modeButtons = [...practice.querySelectorAll("[data-risk-practice-mode]")];
  const views = [...practice.querySelectorAll("[data-risk-practice-view]")];
  const inputs = [...practice.querySelectorAll('input[type="radio"]')];
  const confirm = practice.querySelector("[data-risk-practice-confirm]");
  const retry = practice.querySelector("[data-risk-practice-retry]");
  const feedback = practice.querySelector("[data-risk-practice-feedback]");
  const title = feedback.querySelector("h3");
  const explanation = feedback.querySelector("p");
  let selected = null;

  function select(choice) {
    selected = choice;
    for (const input of inputs) input.checked = input.value === selected;
    confirm.disabled = selected === null;
    feedback.hidden = true;
    title.textContent = explanation.textContent = "";
  }

  practice.addEventListener("change", ({ target }) => {
    if (inputs.includes(target)) select(target.value);
  });
  practice.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    const mode = button.dataset.riskPracticeMode;
    if (mode) {
      for (const view of views) view.hidden = view.dataset.riskPracticeView !== mode;
      for (const item of modeButtons) item.setAttribute("aria-pressed", String(item === button));
    } else if (button === confirm && selected) {
      const result = choices[selected];
      title.textContent = result.correct ? "Escolha correta" : "Escolha incorreta";
      explanation.textContent = result.explanation;
      feedback.dataset.outcome = result.correct ? "met" : "unmet";
      feedback.hidden = false;
      title.focus();
    } else if (button === retry) {
      select(null);
      views.find((view) => !view.hidden).querySelector("input").focus();
    }
  });
  root.addEventListener("click", (event) => {
    if (practice.hidden || disclosure.hidden || !event.target.closest("[data-risk-practice-open]")) return;
    disclosure.open = true;
    disclosure.querySelector("summary").focus();
  });
  return (complete) => {
    practice.hidden = !complete;
    if (!complete) {
      disclosure.open = false;
      select(null);
    }
  };
}

// Pointer Events give mouse, pen and touch the same operation. On touch, use the icon as the grip so the label can still scroll.
function attachDrag(root, { buttonSelection, optionVisual, start, drop, cancel }) {
  const selector = "[data-challenge-option], [data-challenge-slot][data-filled]";
  let drag;
  let ignoreClick = false;
  let frame;

  function targetAt(x, y) {
    const node = document.elementFromPoint(x, y)?.closest("[data-challenge-drop]");
    return root.contains(node) && node.dataset.challengeDrop !== drag.selection.from ? node : null;
  }

  function updateTarget() {
    const target = targetAt(drag.x, drag.y);
    if (target === drag.target) return;
    drag.target?.removeAttribute("data-over");
    drag.target = target;
    drag.target?.setAttribute("data-over", "");
  }

  function scrollNearEdge() {
    if (!root.isConnected) {
      finish();
      return;
    }
    const height = window.innerHeight;
    const edge = Math.min(110, height / 6);
    const distance = drag.y < edge ? drag.y - edge : Math.max(0, drag.y - height + edge);
    if (distance) {
      window.scrollBy({ top: Math.max(-20, Math.min(20, distance / 4)), behavior: "instant" });
      updateTarget();
    }
    frame = requestAnimationFrame(scrollNearEdge);
  }

  function finish(event, announceCancel = true) {
    if (!drag || (event && event.pointerId !== drag.pointerId)) return false;
    const { source, selection, ghost, target, pointerId } = drag;
    const destination = ghost && event?.type === "pointerup" ? targetAt(event.clientX, event.clientY) : null;
    drag = null;
    if (source.hasPointerCapture(pointerId)) source.releasePointerCapture(pointerId);
    if (!announceCancel) ignoreClick = true;
    if (!ghost) return false;
    cancelAnimationFrame(frame);
    ghost.remove();
    target?.removeAttribute("data-over");
    source.removeAttribute("data-drag-source");
    root.removeAttribute("data-dragging");
    if (destination) drop(destination.dataset.challengeDrop, selection);
    else if (announceCancel && root.isConnected) cancel(selection);
    return true;
  }

  root.addEventListener("pointerdown", (event) => {
    if (drag || !event.isPrimary || event.button !== 0) return;
    ignoreClick = false;
    const source = event.target.closest(selector);
    if (!source || (event.pointerType === "touch" && !event.target.closest(".aws-icon-tile"))) return;
    drag = { source, selection: buttonSelection(source), pointerId: event.pointerId, x: event.clientX, y: event.clientY };
    source.setPointerCapture(event.pointerId);
  });
  root.addEventListener("pointermove", (event) => {
    if (!drag || event.pointerId !== drag.pointerId) return;
    if (!drag.ghost) {
      if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 8) return;
      start();
      ignoreClick = true;
      drag.ghost = document.createElement("div");
      drag.ghost.className = "aws-challenge-drag-preview";
      drag.ghost.setAttribute("aria-hidden", "true");
      drag.ghost.innerHTML = optionVisual(drag.selection);
      root.append(drag.ghost);
      root.setAttribute("data-dragging", "");
      drag.source.setAttribute("data-drag-source", "");
      frame = requestAnimationFrame(scrollNearEdge);
    }
    drag.x = event.clientX;
    drag.y = event.clientY;
    drag.ghost.style.left = `${Math.min(drag.x + 12, Math.max(8, innerWidth - drag.ghost.offsetWidth - 8))}px`;
    drag.ghost.style.top = `${Math.min(drag.y + 12, Math.max(8, innerHeight - drag.ghost.offsetHeight - 8))}px`;
    updateTarget();
    event.preventDefault();
  });
  // Com o ícone pressionado, o movimento do dedo é arrasto, nunca rolagem. Sem este bloqueio, o navegador às vezes trata um arrasto
  // rápido como rolagem com lançamento, e o toque seguinte só interrompe o lançamento, sem clique (#257, decisão D1). O
  // `touch-action: none` do ícone não basta logo depois de a posição ser redesenhada. Fora do ícone, a página continua rolando.
  root.addEventListener("touchmove", (event) => {
    if (drag) event.preventDefault();
  }, { passive: false });
  root.addEventListener("pointerup", finish);
  root.addEventListener("pointercancel", finish);
  root.addEventListener("lostpointercapture", (event) => {
    if (event.target === drag?.source) finish(event);
  });
  root.addEventListener("dragstart", (event) => event.preventDefault());
  // Outra interação pode alterar a montagem durante a pressão. Descarte o gesto sem tirar o foco da nova ação.
  return { cancel: () => finish(), discard: () => finish(undefined, false), ignoreClick: (event) => ignoreClick && event.detail > 0 };
}
