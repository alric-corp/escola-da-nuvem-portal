// Controle temporal determinístico e ciclo de vida das animações interativas AWS.
// Garante encerramento imediato de timers ao pausar, fechar, desmontar, trocar de rota ou ocultar a aba.

const activeTimelines = new Set();

export function activeTimelineCount() {
  return activeTimelines.size;
}

export function disposeAllTimelines() {
  for (const controller of [...activeTimelines]) {
    controller.destroy();
  }
}

export function pauseHiddenTimelines() {
  for (const controller of [...activeTimelines]) {
    controller.pauseForVisibility();
  }
}

function defaultFrameScheduler() {
  if (typeof requestAnimationFrame === "function" && typeof cancelAnimationFrame === "function") {
    return {
      now: () => performance.now(),
      request: (cb) => requestAnimationFrame(cb),
      cancel: (id) => cancelAnimationFrame(id),
    };
  }
  return {
    now: () => Date.now(),
    request: (cb) => setTimeout(() => cb(Date.now()), 50),
    cancel: (id) => clearTimeout(id),
  };
}

export function createTimelineController(machine, options = {}) {
  const scheduler = options.scheduler || defaultFrameScheduler();
  const isConnected = options.isConnected || (() => true);
  const frameIntervalMs = options.frameIntervalMs ?? 50;

  let frameId = null;
  let lastTimestamp = null;
  let destroyed = false;

  function stopLoop() {
    if (frameId !== null) {
      scheduler.cancel(frameId);
      frameId = null;
    }
    lastTimestamp = null;
    activeTimelines.delete(controller);
  }

  function stepFrame(timestamp) {
    frameId = null;
    if (!activeTimelines.has(controller)) return;
    if (!isConnected()) {
      destroy();
      return;
    }
    const snap = machine.getSnapshot();
    if (!snap.playing || snap.reducedMotion || snap.viewMode === "static") {
      stopLoop();
      return;
    }

    const now = typeof timestamp === "number" ? timestamp : scheduler.now();
    if (lastTimestamp === null) {
      lastTimestamp = now;
    } else {
      const elapsed = now - lastTimestamp;
      if (elapsed >= frameIntervalMs) {
        lastTimestamp = now;
        const updated = machine.tick(elapsed);
        if (!updated.playing) {
          stopLoop();
          return;
        }
      }
    }

    if (activeTimelines.has(controller) && frameId === null) frameId = scheduler.request(stepFrame);
  }

  function startLoop() {
    // tick notifica os assinantes no próprio quadro, quando frameId está vazio e o loop continua ativo.
    if (destroyed || activeTimelines.has(controller)) return;
    const snap = machine.getSnapshot();
    if (!snap.playing || snap.reducedMotion || snap.viewMode === "static") return;
    activeTimelines.add(controller);
    lastTimestamp = scheduler.now();
    frameId = scheduler.request(stepFrame);
  }

  const unsubscribe = machine.subscribe((snap) => {
    if (destroyed) return;
    if (snap.playing && !snap.reducedMotion && snap.viewMode === "interactive") {
      startLoop();
    } else {
      stopLoop();
    }
  });

  function onVisibilityChange() {
    if (typeof document !== "undefined" && document.hidden) {
      pauseForVisibility();
    }
  }

  if (typeof document !== "undefined" && typeof document.addEventListener === "function") {
    document.addEventListener("visibilitychange", onVisibilityChange);
  }

  function pauseForVisibility() {
    stopLoop();
    machine.pause();
  }

  function isRunning() {
    return activeTimelines.has(controller);
  }

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    stopLoop();
    unsubscribe();
    machine.pause();
    if (typeof document !== "undefined" && typeof document.removeEventListener === "function") {
      document.removeEventListener("visibilitychange", onVisibilityChange);
    }
  }

  const controller = {
    startLoop,
    stopLoop,
    pauseForVisibility,
    isRunning,
    destroy,
  };

  if (machine.getSnapshot().playing) startLoop();

  return controller;
}
