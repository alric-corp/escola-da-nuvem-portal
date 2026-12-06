// Controlador de interações do aluno (teclado, ponteiro, toque, foco, movimento reduzido e anúncios ARIA).
// Separa atualizações leves de quadro (tick) de transições discretas de estado.

import { createAnimationMachine } from "./aws-animations-machine.js";
import { renderPacketsMarkup, renderWorkbenchBodyMarkup, renderWorkbenchShell } from "./aws-animations-renderer.js";
import { createTimelineController } from "./aws-animations-timeline.js";

function prefersReducedMotionNow() {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function captureFocusedControl(container) {
  const active = container?.ownerDocument?.activeElement;
  if (!active || !container.contains(active)) return null;
  if (active.matches(".aws-anim-svg-scroll")) return ".aws-anim-svg-scroll";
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

export function mountInteractiveAnimation(slot, model, { opener = null, onClose = null, scheduler = null } = {}) {
  const reducedMotion = prefersReducedMotionNow();
  const machine = createAnimationMachine(model, { reducedMotion });

  const initial = machine.getSnapshot();
  slot.innerHTML = renderWorkbenchShell(initial);
  const workbench = slot.querySelector("[data-aws-anim-workbench]");
  const bodyEl = workbench.querySelector("[data-anim-body]");
  const liveEl = workbench.querySelector("[data-anim-live]");
  let renderedVisualState = visualStateWithoutPackets(initial.visual);
  let scenarioEvent = null;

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

  const unsubscribe = machine.subscribe((snapshot, reason) => {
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

    const focusSelector = captureFocusedControl(bodyEl);
    const diagramScroll = bodyEl.querySelector(".aws-anim-svg-scroll")?.scrollLeft ?? 0;
    bodyEl.innerHTML = renderWorkbenchBodyMarkup(snapshot, scenarioEvent);
    renderedVisualState = nextVisualState;
    const diagram = bodyEl.querySelector(".aws-anim-svg-scroll");
    if (diagram) diagram.scrollLeft = diagramScroll;
    if (liveEl && liveEl.textContent !== snapshot.announcement) {
      liveEl.textContent = snapshot.announcement;
    }
    if (focusSelector) {
      const restored = bodyEl.querySelector(focusSelector);
      if (restored && !restored.disabled) {
        restored.focus({ preventScroll: true });
        if (reason === "view-mode") {
          restored.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
        }
      } else {
        const fallback = bodyEl.querySelector('[data-anim-cmd="toggle-play"]:not(:disabled)') ||
          bodyEl.querySelector('[data-anim-step][aria-current="step"]');
        fallback?.focus({ preventScroll: true });
      }
    }
  });

  function handleClick(event) {
    const button = event.target.closest("button");
    if (!button || !workbench.contains(button)) return;

    const cmd = button.dataset.animCmd;
    if (cmd === "close") {
      event.preventDefault();
      destroy({ returnFocus: true });
      return;
    }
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
    if (cmd === "restart") {
      event.preventDefault();
      machine.restart();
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
      let payload = {};
      if (button.dataset.animPayload) {
        try { payload = JSON.parse(button.dataset.animPayload); } catch { payload = {}; }
      }
      scenarioEvent = button.dataset.animEvent;
      machine.dispatch(scenarioEvent, payload);
      bodyEl.querySelector(".aws-anim-outcome strong, .aws-anim-alert strong")
        ?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
    }
  }

  function handleChange(event) {
    const select = event.target.closest("[data-anim-speed]");
    if (!select || !workbench.contains(select)) return;
    machine.setSpeed(Number(select.value));
  }

  function handleKeydown(event) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "Escape") {
      event.preventDefault();
      destroy({ returnFocus: true });
      return;
    }
    if (event.target.matches?.(".aws-anim-svg-scroll") || bodyEl.querySelector("[data-anim-static-equivalent]")) return;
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
