// Controlador de interações do aluno (teclado, ponteiro, toque, foco, movimento reduzido e anúncios ARIA).
// Separa atualizações leves de quadro (tick) de transições discretas de estado.

import { createAnimationMachine } from "./aws-animations-machine.js";
import {
  renderPacketsMarkup, renderPredictionQuestion, renderPredictionResult,
  renderWorkbenchBodyMarkup, renderWorkbenchShell,
} from "./aws-animations-renderer.js";
import { createTimelineController } from "./aws-animations-timeline.js";

const QUESTION_EXIT_MS = 500;

function prefersReducedMotionNow() {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function captureFocusedControl(container) {
  const active = container?.ownerDocument?.activeElement;
  if (!active || !container.contains(active)) return null;
  if (active.matches(".aws-anim-svg-scroll")) return ".aws-anim-svg-scroll";
  if (active.matches(".aws-anim-static-title")) return ".aws-anim-static-title";
  if (active.matches(".aws-anim-static-intro")) return ".aws-anim-static-intro";
  if (active.matches(".aws-anim-static-path > summary")) return ".aws-anim-static-path > summary";
  for (const attr of ["data-anim-cmd", "data-anim-event", "data-anim-step", "data-anim-sequence", "data-anim-speed"]) {
    if (active.hasAttribute(attr)) {
      const value = active.getAttribute(attr);
      return value ? `[${attr}="${CSS.escape(value)}"]` : `[${attr}]`;
    }
  }
  return null;
}

function visualStateWithoutPackets({ packets, ...visualState }) {
  return JSON.stringify(visualState);
}

const nearest = { block: "nearest", inline: "nearest", behavior: "instant" };
const restartSelector = '[data-anim-cmd="restart"]';

function revealScenarioFeedback(control, feedback) {
  if (!feedback) return;
  const root = control.ownerDocument.documentElement;
  const view = root.ownerDocument.defaultView;
  const style = view.getComputedStyle(root);
  const top = parseFloat(style.scrollPaddingTop) || 0;
  const bottom = root.clientHeight - (parseFloat(style.scrollPaddingBottom) || 0);
  const distance = feedback.getBoundingClientRect().bottom - bottom;
  // Quando só um dos dois cabe, o controle focado continua visível. O aviso também é anunciado.
  if (distance > 0 && control.getBoundingClientRect().top - distance >= top) {
    view.scrollBy({ top: distance, behavior: "instant" });
  }
}

export function mountInteractiveAnimation(slot, model, { opener = null, onClose = null, scheduler = null } = {}) {
  const reducedMotion = prefersReducedMotionNow();
  const machine = createAnimationMachine(model, { reducedMotion });

  const initial = machine.getSnapshot();
  slot.innerHTML = renderWorkbenchShell(initial);
  const workbench = slot.querySelector("[data-aws-anim-workbench]");
  const bodyEl = workbench.querySelector("[data-anim-body]");
  const liveEl = workbench.querySelector("[data-anim-live]");
  // Esta região não participa das trocas de quadro. A escolha pertence só a esta montagem.
  const predictionEl = workbench.querySelector("[data-anim-prediction]");
  const introduction = workbench.querySelector("[data-anim-introduction]");
  let round = predictionEl.hidden ? null : model.prediction;
  // Última rodada mostrada. Depois do teste, `round` já é nulo, mas o "E se…?" dela pode continuar por responder.
  let shownRound = round;
  let testing = false;
  let renderedVisualState = visualStateWithoutPackets(initial.visual);
  let scenarioEvent = null;
  let confirmingRestart = false;

  const timeline = createTimelineController(machine, {
    scheduler,
    isConnected: () => workbench.isConnected,
  });

  let mediaQuery = null;
  function handleMotionPreference(event) {
    machine.setReducedMotion(Boolean(event.matches));
  }
  if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
    mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    mediaQuery.addEventListener?.("change", handleMotionPreference);
  }

  function showPrediction(next) {
    round = shownRound = next;
    if (round) liveEl.textContent = "";
    predictionEl.hidden = !round;
    introduction.hidden = Boolean(round);
    predictionEl.innerHTML = round ? renderPredictionQuestion(model.id, round, round !== model.prediction) : "";
  }

  function reveal(target) {
    target.focus({ preventScroll: true });
    target.scrollIntoView(nearest);
  }

  function testPrediction() {
    const choice = predictionEl.querySelector("input:checked");
    if (!choice || !round) return;
    const current = machine.getSnapshot();
    // Só o último estado é apresentado e anunciado. A variação parte dele, sem reinício.
    testing = true;
    let result;
    try {
      if (round.stepId) machine.goToStep(current.sequence.steps.findIndex((step) => step.id === round.stepId));
      for (const eventId of round.events) {
        result = machine.dispatch(eventId);
        if (result.validationError) break;
      }
    } finally {
      testing = false;
    }
    // O leitor de tela perde o título do resultado se o botão focado sumir antes de ele processar a troca de foco.
    // A pergunta sai da tela e da ordem de Tab agora, e do documento logo depois (#186).
    const question = predictionEl.firstElementChild;
    Object.assign(question.style, { position: "absolute", opacity: "0", pointerEvents: "none" });
    question.querySelectorAll("input, button").forEach((control) => { control.tabIndex = -1; });
    predictionEl.insertAdjacentHTML("afterbegin", renderPredictionResult(round, Number(choice.value), result));
    introduction.hidden = false;
    round = null;
    render(result, "prediction");
    reveal(predictionEl.querySelector("[tabindex]"));
    setTimeout(() => question.remove(), QUESTION_EXIT_MS);
  }

  function render(snapshot, reason) {
    if (testing) return;
    if (!workbench.isConnected) {
      destroy({ returnFocus: false });
      return;
    }
    const nextVisualState = visualStateWithoutPackets(snapshot.visual);
    if (reason === "tick" && nextVisualState === renderedVisualState) {
      const packetsGroup = bodyEl.querySelector("[data-anim-packets]");
      if (packetsGroup) {
        packetsGroup.innerHTML = renderPacketsMarkup(snapshot);
      }
      return;
    }

    let focusSelector = captureFocusedControl(bodyEl);
    const restarted = reason === "restart";
    // Usar diretamente os controles inicia a exploração livre. Nenhum ajuste manual
    // pode ser sobrescrito mais tarde por uma previsão baseada em outras premissas.
    const exploring = !predictionEl.hidden && (reason === "play" || reason === "step"
      || reason === "validation-error" || reason.startsWith("event:"));
    if (restarted || reason === "sequence") {
      showPrediction(model.prediction?.sequenceId === snapshot.sequenceId ? model.prediction : null);
    } else if (exploring) {
      showPrediction(null);
    }
    const restartFocus = restarted || reason === "cancel-restart" || reason === "request-restart";
    if (restartFocus) {
      focusSelector = confirmingRestart ? '[data-anim-cmd="cancel-restart"]' : restartSelector;
    }
    const observeBtn = predictionEl.querySelector("[data-prediction-observe]");
    if (observeBtn) {
      observeBtn.textContent = snapshot.viewMode === "static" ? "Ver equivalente estático" : "Ver no diagrama";
    }
    const diagramScroll = bodyEl.querySelector(".aws-anim-svg-scroll")?.scrollLeft ?? 0;
    const pathOpen = Boolean(bodyEl.querySelector("details.aws-anim-static-path")?.open);
    const predictionPhase = round ? "pending" : shownRound?.variation ? "tested" : null;
    bodyEl.innerHTML = renderWorkbenchBodyMarkup(snapshot, { scenarioEvent, confirmingRestart, restarted, predictionPhase });
    bodyEl.querySelector("details.aws-anim-static-path")?.toggleAttribute("open", pathOpen);
    renderedVisualState = nextVisualState;
    const diagram = bodyEl.querySelector(".aws-anim-svg-scroll");
    if (diagram) diagram.scrollLeft = diagramScroll;
    const announcement = restarted ? "Demonstração reiniciada. " + snapshot.announcement : snapshot.announcement;
    if ((!round || restarted) && liveEl.textContent !== announcement) {
      liveEl.textContent = announcement;
    }
    if (focusSelector) {
      const restored = bodyEl.querySelector(focusSelector);
      if (restored && !restored.disabled) {
        restored.focus({ preventScroll: true });
        const scenarioChange = restored.hasAttribute("data-anim-event")
          && (reason.startsWith("event:") || reason === "validation-error");
        if (restartFocus || reason === "view-mode" || scenarioChange || exploring || reason === "sequence") {
          restored.scrollIntoView(nearest);
        }
        if (scenarioChange) {
          const feedback = bodyEl.querySelector(".aws-anim-experiment :is(.aws-anim-outcome, .aws-anim-alert) strong");
          revealScenarioFeedback(restored, feedback);
        }
      } else {
        const fallback = bodyEl.querySelector('[data-anim-cmd="toggle-play"]:not(:disabled)') ||
          bodyEl.querySelector('[data-anim-step][aria-current="step"]');
        fallback?.focus({ preventScroll: true });
      }
    }
  }

  const unsubscribe = machine.subscribe(render);

  function cancelRestart() {
    confirmingRestart = false;
    render(machine.getSnapshot(), "cancel-restart");
  }

  function restart() {
    confirmingRestart = false;
    scenarioEvent = null;
    machine.restart();
  }

  function handleClick(event) {
    const button = event.target.closest("button");
    if (!button || !workbench.contains(button)) return;

    const cmd = button.dataset.animCmd;
    if (cmd === "close") {
      event.preventDefault();
      destroy({ returnFocus: true });
      return;
    }
    if (cmd === "cancel-restart" || cmd === "confirm-restart") {
      event.preventDefault();
      if (!confirmingRestart) return;
      if (cmd === "cancel-restart") cancelRestart();
      else restart();
      return;
    }
    if (cmd === "restart") {
      event.preventDefault();
      if (confirmingRestart) {
        cancelRestart();
      } else if (machine.getSnapshot().hasConfigurationChanges) {
        const paused = machine.pause();
        confirmingRestart = true;
        render(paused, "request-restart");
      } else {
        restart();
      }
      return;
    }
    if (predictionEl.contains(button)) {
      event.preventDefault();
      if (confirmingRestart) {
        confirmingRestart = false;
        render(machine.getSnapshot(), "keep-configuration");
      }
      if (button.hasAttribute("data-prediction-test")) testPrediction();
      if (button.hasAttribute("data-prediction-observe")) {
        const target = bodyEl.querySelector("[data-anim-static-equivalent]")
          ? bodyEl.querySelector(".aws-anim-static-title")
            || bodyEl.querySelector(".aws-anim-static-intro")
            || bodyEl.querySelector("[data-anim-static-equivalent]")
          : bodyEl.querySelector(".aws-anim-svg-scroll");
        if (target) {
          if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
          target.focus({ preventScroll: true });
          target.scrollIntoView({ block: "start", inline: "nearest", behavior: "instant" });
        }
      }
      if (button.hasAttribute("data-prediction-vary")) {
        showPrediction(model.prediction.variation);
        render(machine.getSnapshot(), "prediction");
        reveal(predictionEl.querySelector("input"));
      }
      if (button.hasAttribute("data-prediction-skip")) {
        showPrediction(null);
        render(machine.getSnapshot(), "prediction");
        reveal(bodyEl.querySelector(".aws-anim-transport button:not(:disabled)"));
      }
      return;
    }

    confirmingRestart = false;
    if (cmd === "toggle-play") {
      event.preventDefault();
      machine.togglePlay();
      return;
    }
    if (cmd === "prev-step") {
      event.preventDefault();
      machine.prevStep();
      return;
    }
    if (cmd === "next-step") {
      event.preventDefault();
      machine.nextStep();
      return;
    }
    if (cmd === "toggle-static") {
      event.preventDefault();
      const next = machine.getSnapshot().viewMode === "static" ? "interactive" : "static";
      machine.setViewMode(next);
      return;
    }
    if (button.hasAttribute("data-anim-step")) {
      event.preventDefault();
      machine.goToStep(Number(button.dataset.animStep));
      return;
    }
    if (button.hasAttribute("data-anim-sequence")) {
      event.preventDefault();
      machine.setSequence(button.dataset.animSequence);
      return;
    }
    if (button.hasAttribute("data-anim-event")) {
      event.preventDefault();
      button.focus({ preventScroll: true });
      let payload = {};
      if (button.dataset.animPayload) {
        try { payload = JSON.parse(button.dataset.animPayload); } catch { payload = {}; }
      }
      scenarioEvent = button.dataset.animEvent;
      machine.dispatch(scenarioEvent, payload);
    }
  }

  function handleChange(event) {
    if (predictionEl.contains(event.target) && event.target.matches('input[type="radio"]')) {
      predictionEl.querySelector("[data-prediction-test]").disabled = false;
      return;
    }
    const select = event.target.closest("[data-anim-speed]");
    if (!select || !workbench.contains(select)) return;
    confirmingRestart = false;
    machine.setSpeed(Number(select.value));
  }

  function handleKeydown(event) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "Escape") {
      event.preventDefault();
      if (confirmingRestart) cancelRestart();
      else destroy({ returnFocus: true });
      return;
    }
    if (confirmingRestart || predictionEl.contains(event.target)
      || event.target.matches?.(".aws-anim-svg-scroll") || bodyEl.querySelector("[data-anim-static-equivalent]")) return;
    const tag = event.target.tagName;
    if (tag === "SELECT" || tag === "INPUT" || tag === "SUMMARY") return;

    if (event.key === "ArrowRight") {
      event.preventDefault();
      machine.nextStep();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      machine.prevStep();
    }
  }

  workbench.addEventListener("click", handleClick);
  workbench.addEventListener("change", handleChange);
  workbench.addEventListener("keydown", handleKeydown);

  workbench.querySelector("h3")?.focus();

  let closed = false;
  function destroy({ returnFocus = false } = {}) {
    if (closed) return;
    closed = true;
    unsubscribe();
    timeline.destroy();
    mediaQuery?.removeEventListener?.("change", handleMotionPreference);
    workbench.removeEventListener("click", handleClick);
    workbench.removeEventListener("change", handleChange);
    workbench.removeEventListener("keydown", handleKeydown);
    onClose?.({ returnFocus, opener });
  }

  return {
    machine,
    timeline,
    workbench,
    destroy,
  };
}
