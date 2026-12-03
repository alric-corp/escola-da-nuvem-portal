import { state } from "../state.js";
import { demo } from "../ui.js";
import { checkPracticeAnswer, expirePractice, finishPractice, formatRemaining, freshPractice, practiceKey, practiceSelectionKey,
  practiceResult, practiceTimeLimits, remainingSeconds, restorePractice, selectPracticeAnswer, startPractice } from "../practice.js";
import { practiceCertificationForExam } from "../practice-content.js";
import { resolvePracticeRoute } from "../practice-navigation.js";

let render = () => {};
const owner = () => state.me?.email?.trim().toLowerCase() || "";
const allowed = () => !!owner() && !state.studentView;
const freshSetup = (examId, questionIds = null) => ({ mode: "study", extended: false,
  time: String(practiceTimeLimits(examId)[1]), domain: "all", count: "all", shuffle: true, questionIds });

function ensure() {
  if (!allowed()) return null;
  if (state.practice?.owner !== owner()) {
    state.practice = { owner: owner(), examId: "", model: null, models: new Map(), route: resolvePracticeRoute(),
      screen: "catalog", reviewId: "", filter: "wrong", confirm: "", storageError: false, setup: null };
  }
  return state.practice;
}

function save(model = state.practice?.model) {
  if (!allowed() || state.practice?.owner !== owner() || demo) return;
  try {
    localStorage.setItem(practiceKey(owner(), model.bank), JSON.stringify(model));
    if (state.practice.model === model) localStorage.setItem(practiceSelectionKey(owner()), model.bank);
    state.practice.storageError = false;
  } catch { state.practice.storageError = true; }
}

function expireModel(ui, model) {
  if (!expirePractice(model)) return false;
  if (ui.model === model && ui.screen === "attempt") {
    Object.assign(ui, { screen: "result", reviewId: model.current.id, confirm: "", filter: "wrong" });
  }
  save(model);
  return true;
}

function modelFor(ui, examId) {
  if (!ui.models.has(examId)) {
    let model = freshPractice(examId);
    if (!demo) {
      try { model = restorePractice(localStorage.getItem(practiceKey(owner(), examId)), examId); }
      catch { ui.storageError = true; }
    }
    ui.models.set(examId, model);
  }
  const model = ui.models.get(examId);
  expireModel(ui, model);
  return model;
}

export function navigate(path) {
  const ui = ensure();
  if (!ui) return null;
  const route = resolvePracticeRoute(path);
  Object.assign(ui, { route, screen: route.screen, examId: route.exam?.id || "", model: null,
    reviewId: "", filter: "wrong", confirm: "", setup: null });
  if (route.exam) ui.model = modelFor(ui, route.exam.id);
  else if (route.screen === "level") for (const exam of route.exams) modelFor(ui, exam.id);
  return ui;
}

export function view() { return ensure(); }
export function setting(name, value) {
  if (!allowed() || state.view !== "practice") return;
  const ui = ensure();
  if (name === "timerVisible" && typeof value === "boolean" && ui.screen === "attempt" && ui.model.current?.deadline && !ui.model.current.completedAt) {
    ui.model.current.timerVisible = value;
    save();
    return true;
  }
  if (ui.screen !== "setup") return;
  const [, extended, doubled] = practiceTimeLimits(ui.examId);
  const domains = practiceCertificationForExam(ui.examId).domains;
  const valid = { mode: ["study", "exam"], time: [String(extended), String(doubled), "none"],
    domain: ["all", ...domains.map(({ id }) => id)], count: ["10", "20", "all"], extended: [true, false], shuffle: [true, false] };
  if (!valid[name]?.includes(value)) return;
  ui.setup[name] = value;
  render();
}
export function configure(options) {
  render = options.render;
}
export function tick() {
  if (!allowed() || state.practice?.owner !== owner()) return null;
  const ui = state.practice;
  const wasTaking = ui.screen === "attempt";
  let redraw = false;
  for (const model of ui.models.values()) {
    if (expireModel(ui, model) && (model === ui.model ||
        (ui.screen === "level" && ui.route.exams.some(({ id }) => id === model.bank)))) redraw = true;
  }
  if (redraw) return { expired: true, focusResult: wasTaking && ui.screen === "result" };
  const attempt = ui.model?.current;
  if (!attempt || attempt.completedAt || !attempt.deadline) return null;
  return { remaining: formatRemaining(remainingSeconds(attempt)) };
}
export function answer(optionId) {
  if (!allowed() || state.view !== "practice") return;
  const ui = ensure();
  if (ui.screen !== "attempt") { render(); return; }
  if (selectPracticeAnswer(ui.model.current, optionId)) {
    save(); render();
  }
}
export function action(name, value = "") {
  if (!allowed() || state.view !== "practice") return;
  const ui = ensure();
  if (!ui.model) return;
  expireModel(ui, ui.model);
  const attempt = ui.model.current;
  let moveFocus = false;
  if (name === "home") { ui.screen = "exam"; ui.confirm = ""; moveFocus = true; }
  else if (name === "resume" && attempt && !attempt.completedAt) { ui.screen = "attempt"; ui.confirm = ""; moveFocus = true; }
  else if (name === "setup" && (!attempt || attempt.completedAt)) {
    ui.setup = freshSetup(ui.examId); ui.screen = "setup"; ui.confirm = ""; moveFocus = true;
  } else if (name === "start" && ui.screen === "setup") {
    const settings = ui.setup;
    const timeLimitMinutes = !settings.extended ? practiceTimeLimits(ui.examId)[0] : settings.time === "none" ? null : Number(settings.time);
    if (startPractice(ui.model, { ...settings, timeLimitMinutes })) {
      ui.screen = "attempt"; ui.confirm = ""; ui.reviewId = ""; moveFocus = true;
    }
  } else if (name === "open-result") {
    const result = ui.model.history.find(({ id }) => id === value);
    if (!result) return;
    ui.reviewId = result.id; ui.screen = "result"; ui.filter = "wrong"; moveFocus = true;
  } else if (name === "filter") ui.filter = value === "all" ? "all" : "wrong";
  else if (name === "retry-wrong") {
    const result = ui.model.history.find(({ id }) => id === ui.reviewId);
    if (!result) return;
    const wrong = practiceResult(result).wrongIds;
    if (!wrong.length || (attempt && !attempt.completedAt)) return;
    ui.setup = freshSetup(ui.examId, wrong); ui.screen = "setup"; ui.confirm = ""; moveFocus = true;
  } else if (name === "request-discard" && attempt && !attempt.completedAt) ui.confirm = "discard";
  else if (name === "discard" && ui.confirm === "discard") { ui.model.current = null; ui.screen = "exam"; ui.confirm = ""; moveFocus = true; }
  else if (name === "cancel") ui.confirm = "";
  else if (ui.screen === "attempt" && attempt && !attempt.completedAt) {
    if (name === "check") {
      if (!checkPracticeAnswer(attempt)) return;
      save(); render();
      return "explanation";
    } else if (name === "jump") {
      const index = Number(value);
      if (!Number.isInteger(index) || index < 0 || index >= attempt.questionIds.length) return;
      attempt.index = index; ui.confirm = ""; moveFocus = true;
    } else if (name === "flag") {
      const id = attempt.questionIds[attempt.index];
      attempt.flagged = attempt.flagged.includes(id) ? attempt.flagged.filter((item) => item !== id) : [...attempt.flagged, id];
    } else if (name === "request-finish") ui.confirm = "finish";
    else if (name === "finish" && ui.confirm === "finish") {
      finishPractice(ui.model); ui.screen = "result"; ui.reviewId = attempt.id; ui.filter = "wrong"; ui.confirm = ""; moveFocus = true;
    }
  } else if (name === "resume" && attempt?.completedAt) { ui.screen = "result"; ui.reviewId = attempt.id; moveFocus = true; }
  else if (attempt?.completedAt && ui.screen === "result") moveFocus = true;
  else return;
  save(); render();
  return moveFocus || name === "cancel" ? "question" : ui.confirm ? "confirm" : "";
}
