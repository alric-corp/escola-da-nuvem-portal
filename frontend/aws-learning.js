import { defaultPracticeExamId, practiceCertificationById, practiceExamById, practiceExams, practiceLevels } from "./practice-content.js";
import { practiceResult, questionById, restorePracticeAttempt, sameAnswers } from "./practice.js";
import { domainReport } from "./practice-domain-report.js";
import { practiceModePath, resolvePracticeRoute } from "./practice-navigation.js";

const types = {
  s: { label: "Serviço AWS", icon: "grid" },
  f: { label: "Fundamento", icon: "book" },
  c: { label: "Comparação", icon: "network" },
};
const levelById = new Map(practiceLevels.map((level) => [level.id, level]));
const existingVersion = (examId) => practiceExamById(examId ?? defaultPracticeExamId)?.bankId;
const stableOrder = (a, b) => a < b ? -1 : a > b ? 1 : 0;

// A revisão já verifica a conta, o histórico e a ausência de exame. Uma lista
// carregada ainda pode conter uma tentativa local aguardando sincronização.
export function questionTraining(attempt, id) {
  const exam = practiceExamById(attempt?.examId);
  if (!exam?.available || (attempt.bankVersion ?? exam.id) !== exam.bankId ||
      attempt.localOnly || attempt.legacy || attempt.transitionPending ||
      (attempt.status !== undefined && !["completed", "expired"].includes(attempt.status)) ||
      (attempt.syncVersion !== undefined && !attempt.remoteResult) ||
      !restorePracticeAttempt(attempt, exam.id, true) || !attempt.questionIds.includes(id)) return null;

  const question = questionById(id, exam.id), answers = attempt.answers[id];
  if (!question?.domain || answers?.length !== question.correct.length || sameAnswers(question, answers)) return null;
  const certification = practiceCertificationById(exam.certificationId);
  const matches = certification?.domains?.filter(({ id }) => id === question.domain);
  if (matches?.length !== 1 || !matches[0].title?.trim()) return null;
  if (attempt.remoteResult != null) {
    // Confronta o registro bruto com as escolhas locais, inclusive as identidades dos erros.
    const local = practiceResult({ ...attempt, remoteResult: null });
    if (domainReport(local, certification, attempt).classification !== "ready" ||
        local.domains.some(({ id, percent }) => attempt.remoteResult.domains.find((row) => row.id === id)?.percent !== percent)) return null;
  }
  const path = practiceModePath(certification.id, "quick", question.domain);
  const route = resolvePracticeRoute(path);
  return route.screen === "quick" && route.quickDomainId === question.domain
    ? { path, title: matches[0].title } : null;
}

export function createLearningIndex({ content, questions }, exams = practiceExams) {
  const entries = new Map(Object.entries(content).map(([key, [title, summary, path]]) => [
    key, { key, title, summary, path, ...types[key[0]] },
  ]));
  const associations = new Map(Object.entries(questions).map(([bank, rows]) => [
    bank, new Map(Object.entries(rows).map(([id, [primary, supplementary]]) => [Number(id), { primary, supplementary }])),
  ]));
  const practiceByContent = new Map();
  const domainsByContent = new Map();
  for (const exam of exams.filter(({ available }) => available)) {
    const refs = new Map();
    const bank = associations.get(exam.bankId);
    const domainMetaById = new Map((practiceCertificationById(exam.certificationId)?.domains || []).map((domain) => [String(domain.id), domain]));
    for (const { id, domain } of exam.questions) {
      const row = bank?.get(id);
      if (!row) continue;
      const domainMeta = domain !== undefined && domainMetaById.get(String(domain));
      for (const key of [...row.primary, ...row.supplementary]) {
        refs.set(key, (refs.get(key) || 0) + 1);
        if (domainMeta) {
          if (!domainsByContent.has(key)) domainsByContent.set(key, new Map());
          const byDomain = domainsByContent.get(key);
          const current = byDomain.get(domainMeta.id) || { ...domainMeta, certificationId: exam.certificationId, count: 0 };
          current.count += 1;
          byDomain.set(domainMeta.id, current);
        }
      }
    }
    for (const [key, count] of refs) {
      if (!practiceByContent.has(key)) practiceByContent.set(key, []);
      practiceByContent.get(key).push({ exam, count, level: levelById.get(exam.difficultyId) });
    }
  }
  for (const list of practiceByContent.values()) list.sort((a, b) =>
    b.count - a.count || a.level.order - b.level.order || stableOrder(a.exam.id, b.exam.id));
  const orderedDomains = new Map([...domainsByContent].map(([key, byDomain]) => [
    key,
    [...byDomain.values()].sort((a, b) => b.count - a.count || stableOrder(String(a.id), String(b.id))),
  ]));

  function questionReferences(examId, id) {
    const row = associations.get(existingVersion(examId))?.get(id);
    return row ? [...row.primary, ...row.supplementary] : [];
  }

  function primaryReferences(bankVersion, id) {
    const keys = associations.get(bankVersion)?.get(id)?.primary ?? [];
    return keys.map((key) => entries.get(key)).filter(Boolean);
  }

  function missedQuestions(attempts) {
    const mistakes = new Map();
    for (const attempt of attempts) {
      if (!attempt.completedAt) continue;
      const examId = attempt.examId ?? defaultPracticeExamId;
      const bank = existingVersion(examId);
      if (!bank) continue;
      for (const id of attempt.questionIds) {
        const question = questionById(id, examId);
        const answers = attempt.answers[id] || [];
        if (!question || answers.length !== question.correct.length || sameAnswers(question, answers)) continue;
        const refs = questionReferences(examId, id);
        if (refs.length) mistakes.set(`${bank}/${id}`, refs);
      }
    }
    return mistakes;
  }

  function recommendations(examId, id) {
    const row = associations.get(existingVersion(examId))?.get(id);
    if (!row) return [];
    // Conserve o foco principal e dê preferência à comparação entre os complementos.
    const complementary = [...row.supplementary].sort((a, b) => Number(b[0] === "c") - Number(a[0] === "c"));
    const focus = row.primary.slice(0, 3);
    if (focus.length === 3 && complementary[0]?.startsWith("c:") && !focus.some((key) => key[0] === "c"))
      focus[2] = complementary[0];
    const selected = [...new Set([...focus, ...complementary])].slice(0, 3);
    return selected.map((key) => ({
      ...entries.get(key), relevance: row.primary.includes(key) ? "Principal" : "Complementar",
    }));
  }

  function reviewPlan(attempt) {
    const findings = new Map();
    const examId = attempt.examId ?? defaultPracticeExamId;
    const bank = associations.get(existingVersion(examId));
    let incomplete = 0, incorrect = 0, unmatched = 0;
    for (const id of attempt.questionIds) {
      const question = questionById(id, examId);
      if (!question) continue;
      const answers = attempt.answers[id] || [];
      if (answers.length !== question.correct.length) { incomplete++; continue; }
      if (sameAnswers(question, answers)) continue;
      incorrect++;
      const row = bank?.get(id);
      if (!row) { unmatched++; continue; }
      for (const key of [...row.primary, ...row.supplementary]) {
        if (!findings.has(key)) findings.set(key, { ...entries.get(key), primary: 0, ids: new Set() });
        const finding = findings.get(key);
        finding.ids.add(id);
        if (row.primary.includes(key)) finding.primary++;
      }
    }
    // Reúna erros equiparáveis antes de listar fichas isoladas sobre o mesmo assunto.
    const band = ({ primary, ids, key }) => {
      if (primary > 1) return 0;
      if (ids.size > 1 && key[0] !== "s") return 1;
      return primary ? 2 : 3;
    };
    const ranked = [...findings.values()].sort((a, b) =>
      band(a) - band(b) || b.primary - a.primary || b.ids.size - a.ids.size ||
      Number(b.key[0] === "c") - Number(a.key[0] === "c") || stableOrder(a.key, b.key));
    const covered = new Set();
    const items = [];
    for (const item of ranked) {
      if ([...item.ids].every((id) => covered.has(id))) continue;
      for (const id of item.ids) covered.add(id);
      const { ids, primary, ...contentEntry } = item;
      items.push({ ...contentEntry, count: ids.size, priority: primary > 1 ? "Alta" : primary ? "Principal" : "Complementar" });
    }
    return { incomplete, incorrect, unmatched, items };
  }

  return { recommendations, reviewPlan, questionReferences, primaryReferences, missedQuestions,
    relatedExams: (key) => practiceByContent.get(key) || [],
    relatedDomains: (key) => orderedDomains.get(key) || [] };
}
