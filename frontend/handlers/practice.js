import { state } from "../state.js";
import { demo } from "../ui.js";
import { checkPracticeAnswer, expirePractice, finishPractice, formatRemaining, freshPractice, practiceKey, practiceSelectionKey,
  practiceResult, practiceTimeLimits, questionById, remainingSeconds, restorePractice, selectPracticeAnswer, startPractice } from "../practice.js";
import { practiceCertificationForExam, practiceExamsFor } from "../practice-content.js";
import { resolvePracticeRoute } from "../practice-navigation.js";
import { questionContent } from "../practice-exams/localization.js";

let render = () => {};
const owner = () => state.me?.email?.trim().toLowerCase() || "";
const allowed = () => !!owner() && !state.studentView;
const freshSetup = (examId, questionIds = null) => ({ mode: "study", extended: false,
  time: String(practiceTimeLimits(examId)[1]), domain: "all", count: "all", shuffle: true, questionIds });

function ensure() {
  if (!allowed()) return null;
  if (state.practice?.owner !== owner()) {
    state.practice = { owner: owner(), examId: "", model: null, models: new Map(), route: resolvePracticeRoute(),
      screen: "catalog", reviewId: "", filter: "wrong", confirm: "", storageError: false, setup: null, showHint: false };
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
  const now = Date.now();
  const before = model.current;
  if (!before?.deadline || before.completedAt || now < before.deadline) return false;

  // Outra aba pode ter avançado desde que esta abriu a página do simulado.
  // Resolva a expiração com a versão mais recente antes de persistir o resultado.
  if (!demo && !ui.storageError) {
    try {
      const serialized = localStorage.getItem(practiceKey(owner(), model.bank));
      if (serialized) {
        const latest = restorePractice(serialized, model.bank);
        if (latest.current || JSON.parse(serialized)?.current === null) Object.assign(model, latest);
      }
    } catch { /* O estado em memória mantém o comportamento com armazenamento indisponível. */ }
  }

  const expired = expirePractice(model, now);
  if (ui.model === model && ui.screen === "attempt") {
    if (model.current?.completedAt) {
      Object.assign(ui, { screen: "result", reviewId: model.current.id, confirm: "", filter: "wrong", showHint: false });
    } else if (model.current?.id !== before.id) {
      Object.assign(ui, { screen: "exam", reviewId: "", confirm: "", showHint: false });
    }
  }
  if (expired) save(model);
  return expired || model.current !== before;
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
    reviewId: "", filter: "wrong", confirm: "", setup: null, showHint: false });
  if (route.exam) ui.model = modelFor(ui, route.exam.id);
  else if (route.screen === "level") for (const exam of route.exams) modelFor(ui, exam.id);
  return ui;
}

export function completedPracticeAttempts(certificationId) {
  if (!allowed()) return [];
  const account = owner();
  const ui = state.practice?.owner === account ? state.practice : null;
  return practiceExamsFor(certificationId).flatMap(({ id }) => {
    if (demo) return ui?.models.get(id)?.history || [];
    try {
      const stored = localStorage.getItem(practiceKey(account, id));
      return stored ? restorePractice(stored, id).history : ui?.models.get(id)?.history || [];
    } catch { return ui?.models.get(id)?.history || []; }
  });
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

export function changeContent(action) {
  if (!allowed() || state.view !== "practice") return;
  const ui = ensure(), { model } = ui;
  if (!model || !["attempt", "result"].includes(ui.screen)) return;
  const taking = ui.screen === "attempt";
  if (expireModel(ui, model) && taking) { render(); return { expired: true }; }
  const attempt = taking ? model.current : model.history.find(({ id }) => id === ui.reviewId) || model.current;
  if (!attempt) return;
  const question = taking ? questionById(attempt.questionIds[attempt.index], attempt.examId) : null;

  if (action === "hint") {
    if (!question || attempt.mode !== "study" || !questionContent(question, attempt.contentLanguage).highlights.length) return;
    ui.showHint = !ui.showHint;
  } else if (action === "language") {
    const toEnglish = attempt.contentLanguage !== "en";
    const available = question ? !!question.locales?.en :
      attempt.questionIds.some((id) => questionById(id, attempt.examId)?.locales?.en);
    if (toEnglish && !available) return;
    attempt.contentLanguage = toEnglish ? "en" : "pt-BR";
    if (model.current?.id === attempt.id) model.current.contentLanguage = attempt.contentLanguage;
    save();
  } else return;
  return { attempt, question, showHint: taking && attempt.mode === "study" && ui.showHint, storageError: ui.storageError };
}

export function action(name, value = "") {
  if (!allowed() || state.view !== "practice") return;
  const ui = ensure();
  if (!ui.model) return;
  expireModel(ui, ui.model);
  const attempt = ui.model.current;
  let moveFocus = false;
  if (name === "home") { ui.screen = "exam"; ui.confirm = ""; ui.showHint = false; moveFocus = true; }
  else if (name === "resume" && attempt && !attempt.completedAt) { ui.screen = "attempt"; ui.confirm = ""; ui.showHint = false; moveFocus = true; }
  else if (name === "setup" && (!attempt || attempt.completedAt)) {
    ui.setup = freshSetup(ui.examId); ui.screen = "setup"; ui.confirm = ""; moveFocus = true;
  } else if (name === "start" && ui.screen === "setup") {
    const settings = ui.setup;
    const timeLimitMinutes = !settings.extended ? practiceTimeLimits(ui.examId)[0] : settings.time === "none" ? null : Number(settings.time);
    if (startPractice(ui.model, { ...settings, timeLimitMinutes })) {
      ui.screen = "attempt"; ui.confirm = ""; ui.reviewId = ""; ui.showHint = false; moveFocus = true;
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
      if (index !== attempt.index) ui.showHint = false;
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
