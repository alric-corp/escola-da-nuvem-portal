// Máquina de estados determinística e pura para animações interativas AWS.
// Sem acesso a DOM, rede, timers globais ou armazenamento persistente.

import { ALLOWED_SPEEDS, getSequence, validateExperienceModel } from "./aws-animations-schema.js";

const DEFAULT_STEP_DURATION_MS = 4200;

function cloneParams(params) {
  return structuredClone(params ?? {});
}

export function createAnimationMachine(rawModel, options = {}) {
  const model = validateExperienceModel(rawModel);
  const listeners = new Set();
  const initialSequence = getSequence(model, options.sequenceId);

  let state = createInitialState(initialSequence, {
    speed: ALLOWED_SPEEDS.includes(options.speed) ? options.speed : 1,
    reducedMotion: Boolean(options.reducedMotion),
    viewMode: options.viewMode === "static" ? "static" : "interactive",
  });

  function createInitialState(seq, preserved) {
    const baseParams = cloneParams(seq.initialParams);
    const syncedParams = seq.applyStepParams ? seq.applyStepParams(0, baseParams) : baseParams;
    return {
      experienceId: model.id,
      version: model.version,
      sequenceId: seq.id,
      stepIndex: 0,
      stepProgress: 0,
      hasPlaybackFrame: false,
      playing: false,
      speed: preserved.speed,
      reducedMotion: preserved.reducedMotion,
      viewMode: preserved.viewMode,
      params: syncedParams,
      changedConfiguration: [],
      outcome: null,
      validationError: null,
      revision: 0,
    };
  }

  function currentSequence() {
    return getSequence(model, state.sequenceId);
  }

  function emit(reason) {
    state = { ...state, revision: state.revision + 1 };
    const snapshot = getSnapshot();
    for (const listener of listeners) listener(snapshot, reason);
    return snapshot;
  }

  function syncStepParams(stepIndex, baseParams) {
    const seq = currentSequence();
    const cloned = cloneParams(baseParams);
    return seq.applyStepParams ? seq.applyStepParams(stepIndex, cloned) : cloned;
  }

  function retainedConfiguration(params) {
    return state.changedConfiguration.filter((key) => Object.is(state.params[key], params[key]));
  }

  function changedConfiguration(seq, params) {
    const initial = syncStepParams(0, seq.initialParams);
    // As etapas guiadas também mudam parâmetros. Só uma interação pode criar uma alteração a preservar.
    return (seq.configurationParams ?? []).filter((key) => !Object.is(initial[key], params[key])
      && (state.changedConfiguration.includes(key) || !Object.is(state.params[key], params[key])));
  }

  function getSnapshot() {
    const seq = currentSequence();
    const step = seq.steps[state.stepIndex];
    const visual = seq.deriveVisualState({
      stepIndex: state.stepIndex,
      step,
      stepProgress: state.reducedMotion ? 1 : state.stepProgress,
      playing: state.playing,
      reducedMotion: state.reducedMotion,
      params: cloneParams(state.params),
    });

    const announcement = state.validationError
      ? `Configuração impedida: ${state.validationError}`
      : state.outcome?.announcement ||
        `Etapa ${state.stepIndex + 1} de ${seq.steps.length}: ${visual.stepTitleOverride || step.title}. ${visual.headline || step.happening}`;

    return {
      model,
      sequence: seq,
      sequenceId: state.sequenceId,
      stepIndex: state.stepIndex,
      stepCount: seq.steps.length,
      step,
      stepProgress: state.reducedMotion ? 1 : state.stepProgress,
      playing: state.playing,
      speed: state.speed,
      hasPlaybackFrame: state.hasPlaybackFrame,
      reducedMotion: state.reducedMotion,
      viewMode: state.viewMode,
      params: cloneParams(state.params),
      hasConfigurationChanges: state.changedConfiguration.length > 0,
      outcome: state.outcome ? { ...state.outcome } : null,
      validationError: state.validationError,
      visual,
      announcement,
      revision: state.revision,
    };
  }

  function play() {
    if (state.reducedMotion || state.viewMode === "static") return getSnapshot();
    const seq = currentSequence();
    if (state.stepIndex >= seq.steps.length - 1 && state.stepProgress >= 0.99) {
      state = {
        ...state,
        stepIndex: 0,
        stepProgress: 0,
        params: syncStepParams(0, seq.initialParams),
        changedConfiguration: [],
        outcome: null,
        validationError: null,
      };
    }
    state = { ...state, playing: true, hasPlaybackFrame: true, validationError: null };
    return emit("play");
  }

  function pause() {
    if (!state.playing) return getSnapshot();
    state = { ...state, playing: false };
    return emit("pause");
  }

  function togglePlay() {
    return state.playing ? pause() : play();
  }

  function restart() {
    const seq = currentSequence();
    state = createInitialState(seq, {
      speed: state.speed,
      reducedMotion: state.reducedMotion,
      viewMode: state.viewMode,
    });
    return emit("restart");
  }

  function goToStep(targetIndex) {
    const seq = currentSequence();
    const index = Math.max(0, Math.min(seq.steps.length - 1, Math.trunc(Number(targetIndex) || 0)));
    const params = syncStepParams(index, state.params);
    state = {
      ...state,
      playing: false,
      stepIndex: index,
      stepProgress: 0,
      hasPlaybackFrame: false,
      params,
      changedConfiguration: retainedConfiguration(params),
      outcome: null,
      validationError: null,
    };
    return emit("step");
  }

  function nextStep() {
    const seq = currentSequence();
    if (state.stepIndex >= seq.steps.length - 1) {
      state = { ...state, playing: false, stepProgress: 1 };
      return emit("step-end");
    }
    return goToStep(state.stepIndex + 1);
  }

  function prevStep() {
    return goToStep(Math.max(0, state.stepIndex - 1));
  }

  function setSpeed(multiplier) {
    const numeric = Number(multiplier);
    if (!ALLOWED_SPEEDS.includes(numeric)) {
      state = {
        ...state,
        validationError: `Velocidade inválida (${multiplier}). Escolha entre ${ALLOWED_SPEEDS.map((v) => `${v}x`).join(", ")}.`,
      };
      return emit("validation-error");
    }
    state = { ...state, speed: numeric, validationError: null };
    return emit("speed");
  }

  function setViewMode(mode) {
    const nextMode = mode === "static" ? "static" : "interactive";
    state = {
      ...state,
      viewMode: nextMode,
      playing: nextMode === "static" ? false : state.playing,
      validationError: null,
    };
    return emit("view-mode");
  }

  function setReducedMotion(enabled) {
    const reduced = Boolean(enabled);
    state = {
      ...state,
      reducedMotion: reduced,
      playing: reduced ? false : state.playing,
    };
    return emit("reduced-motion");
  }

  function setSequence(sequenceId) {
    const seq = getSequence(model, sequenceId);
    if (seq.id === state.sequenceId) return getSnapshot();
    state = createInitialState(seq, {
      speed: state.speed,
      reducedMotion: state.reducedMotion,
      viewMode: state.viewMode,
    });
    return emit("sequence");
  }

  function dispatch(eventId, payload = {}) {
    const seq = currentSequence();
    const known = seq.events.some((event) => event.id === eventId);
    if (!known || typeof seq.reduceEvent !== "function") {
      state = {
        ...state,
        playing: false,
        validationError: `Ação desconhecida neste cenário: ${eventId}.`,
      };
      return emit("validation-error");
    }

    const result = seq.reduceEvent({
      eventId,
      payload,
      stepIndex: state.stepIndex,
      params: cloneParams(state.params),
      steps: seq.steps,
    });

    if (!result || result.valid === false) {
      state = {
        ...state,
        playing: false,
        validationError: result?.error || "Configuração inconsistente com os limites do cenário.",
      };
      return emit("validation-error");
    }

    const nextStepIndex = typeof result.stepIndex === "number"
      ? Math.max(0, Math.min(seq.steps.length - 1, result.stepIndex))
      : state.stepIndex;
    const params = cloneParams(result.params ?? state.params);

    state = {
      ...state,
      playing: false,
      stepIndex: nextStepIndex,
      stepProgress: result.stepProgress ?? 0.55,
      hasPlaybackFrame: false,
      params,
      changedConfiguration: changedConfiguration(seq, params),
      outcome: result.outcome || null,
      validationError: null,
    };
    return emit(`event:${eventId}`);
  }

  function tick(deltaMs) {
    if (!state.playing || state.viewMode === "static") return getSnapshot();
    const safeDelta = Math.max(0, Math.min(10000, Number(deltaMs) || 0));
    if (safeDelta === 0) return getSnapshot();

    const seq = currentSequence();
    const step = seq.steps[state.stepIndex];
    const duration = step.durationMs || DEFAULT_STEP_DURATION_MS;
    const increment = (safeDelta * state.speed) / duration;
    const nextProgress = state.stepProgress + increment;

    if (nextProgress < 1) {
      state = { ...state, stepProgress: nextProgress };
      return emit("tick");
    }

    if (state.stepIndex < seq.steps.length - 1) {
      const nextIdx = state.stepIndex + 1;
      const params = syncStepParams(nextIdx, state.params);
      state = {
        ...state,
        stepIndex: nextIdx,
        stepProgress: 0,
        params,
        changedConfiguration: retainedConfiguration(params),
        outcome: null,
        validationError: null,
      };
      return emit("auto-advance");
    }

    state = { ...state, stepProgress: 1, playing: false };
    return emit("completed");
  }

  function subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  return {
    getSnapshot,
    play,
    pause,
    togglePlay,
    restart,
    nextStep,
    prevStep,
    goToStep,
    setSpeed,
    setViewMode,
    setReducedMotion,
    setSequence,
    dispatch,
    tick,
    subscribe,
  };
}
