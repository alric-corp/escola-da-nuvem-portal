import { exam as exam01 } from "./practice-exams/clf-c02-01.js";
import { exam as exam02 } from "./practice-exams/clf-c02-02.js";
import { exam as exam03 } from "./practice-exams/clf-c02-03.js";
import { exam as exam04 } from "./practice-exams/clf-c02-04.js";
import { exam as exam05 } from "./practice-exams/clf-c02-05.js";
import { exam as exam06 } from "./practice-exams/clf-c02-06.js";
import { exam as examEasy01 } from "./practice-exams/clf-c02-easy-01.js";
import { exam as examEasy02 } from "./practice-exams/clf-c02-easy-02.js";
import { exam as examEasy03 } from "./practice-exams/clf-c02-easy-03.js";
import { exam as examEasy04 } from "./practice-exams/clf-c02-easy-04.js";
import { exam as examEasy05 } from "./practice-exams/clf-c02-easy-05.js";
import { exam as examEasy06 } from "./practice-exams/clf-c02-easy-06.js";
import { exam as examHard01 } from "./practice-exams/clf-c02-hard-01.js";
import { exam as examHard02 } from "./practice-exams/clf-c02-hard-02.js";
import { exam as examHard03 } from "./practice-exams/clf-c02-hard-03.js";
import { exam as examHard04 } from "./practice-exams/clf-c02-hard-04.js";
import { exam as examHard05 } from "./practice-exams/clf-c02-hard-05.js";
import { exam as examHard06 } from "./practice-exams/clf-c02-hard-06.js";
import { exam as examVeryHard01 } from "./practice-exams/clf-c02-very-hard-01.js";
import { exam as examVeryHard02 } from "./practice-exams/clf-c02-very-hard-02.js";
import { exam as examVeryHard03 } from "./practice-exams/clf-c02-very-hard-03.js";
import { exam as examVeryHard04 } from "./practice-exams/clf-c02-very-hard-04.js";
import { exam as examVeryHard05 } from "./practice-exams/clf-c02-very-hard-05.js";
import { exam as examVeryHard06 } from "./practice-exams/clf-c02-very-hard-06.js";

export const practiceCategories = [
  { id: "foundational", title: "Foundational", description: "Certificações de entrada em nuvem e inteligência artificial." },
  { id: "associate", title: "Associate", description: "Certificações para funções técnicas na AWS." },
];

export const practiceLevels = [
  { id: "easy", title: "Fácil", order: 1,
    description: "Reconheça os conceitos fundamentais de nuvem e para que servem os principais serviços da AWS." },
  { id: "intermediate", title: "Intermediário", order: 2,
    description: "Identifique quais serviços e conceitos da AWS se aplicam a situações concretas.",
    recommendation: "Alinhado com a prova" },
  { id: "hard", title: "Difícil", order: 3,
    description: "Interprete os requisitos do cenário e diferencie alternativas plausíveis com características semelhantes." },
  { id: "very-hard", title: "Muito difícil", order: 4,
    description: "Interprete vários requisitos e pratique o raciocínio por eliminação diante de alternativas e serviços menos familiares." },
];

const certifications = [
  { id: "clf-c02", title: "AWS Certified Cloud Practitioner", shortTitle: "Cloud Practitioner", code: "CLF-C02",
    categoryId: "foundational", symbol: "CP", badge: "./assets/practitioner.png", available: true, minutes: 90,
    description: "Pratique fundamentos da nuvem AWS, segurança, serviços e cobrança com resoluções comentadas em português.",
    preparationNote: "Simulados e treinos apoiam a preparação para o CLF-C02 e podem incluir temas além do escopo principal. Os níveis seguem critérios editoriais do portal, sem calibração oficial da AWS.",
    guideUrl: "https://docs.aws.amazon.com/pt_br/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02.html",
    scoreNote: "A nota oficial usa uma escala de 100 a 1.000, com aprovação a partir de 700.",
    domains: [
      { id: "1", title: "Conceitos de nuvem", weight: 24 },
      { id: "2", title: "Segurança e conformidade", weight: 30 },
      { id: "3", title: "Tecnologia e serviços da nuvem", weight: 34 },
      { id: "4", title: "Cobrança, preços e suporte", weight: 12 },
    ] },
  { id: "aif-c01", title: "AWS Certified AI Practitioner", code: "AIF-C01", categoryId: "foundational",
    symbol: "AI", badge: "./assets/ai-practitioner.png", available: false },
  { id: "saa-c03", title: "AWS Certified Solutions Architect – Associate", code: "SAA-C03", categoryId: "associate",
    symbol: "SA", badge: "./assets/solutions-architect.png", available: false },
  { id: "dva-c03", title: "AWS Certified Developer – Associate", code: "DVA-C03", categoryId: "associate",
    symbol: "DV", badge: "./assets/developer.png", available: false },
];

// Os bancos anteriores conservam seus objetos e a numeração local de cada questão.
const intermediateExams = [exam01, exam02, exam03, exam04, exam05, exam06];
// Decisão do Owner (14/12/2026, D1): os intermediários 03 a 06 ficam publicados no catálogo do backend, mas fora do ar
// para os alunos (available: false) até a reaplicação do #210 (D2). Os IDs não são removidos.
const withheldExamIds = new Set([exam03.id, exam04.id, exam05.id, exam06.id]);
const hardExams = [examHard01, examHard02, examHard03, examHard04, examHard05, examHard06];
const easyExams = [examEasy01, examEasy02, examEasy03, examEasy04, examEasy05, examEasy06];
const veryHardExams = [examVeryHard01, examVeryHard02, examVeryHard03, examVeryHard04, examVeryHard05, examVeryHard06];
const banks = [...intermediateExams, ...hardExams, ...easyExams, ...veryHardExams]
  .map(({ id, questions }) => ({ id, certificationId: "clf-c02", questions }));
const exams = [
  ...intermediateExams.map(({ questions, ...exam }) => ({
    ...exam, bankId: exam.id, certificationId: "clf-c02", difficultyId: "intermediate",
    ...(withheldExamIds.has(exam.id) ? { available: false } : {}),
  })),
  ...hardExams.map(({ questions, ...exam }) => ({
    ...exam, bankId: exam.id, certificationId: "clf-c02", difficultyId: "hard",
  })),
  ...easyExams.map(({ questions, ...exam }) => ({
    ...exam, bankId: exam.id, certificationId: "clf-c02", difficultyId: "easy",
  })),
  ...veryHardExams.map(({ questions, ...exam }) => ({
    ...exam, bankId: exam.id, certificationId: "clf-c02", difficultyId: "very-hard",
  })),
];

const stableId = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
function indexContent(items, label) {
  const index = new Map();
  for (const item of items) {
    if (typeof item.id !== "string" || !stableId.test(item.id) || index.has(item.id))
      throw new Error(`${label} com identificador inválido ou repetido: ${item.id}`);
    index.set(item.id, item);
  }
  return index;
}

export function createPracticeCatalog({ certifications, banks, exams }) {
  const byCertification = indexContent(certifications, "Certificação");
  const byBank = indexContent(banks, "Banco");
  const byExam = indexContent(exams, "Simulado");
  for (const certification of certifications) {
    if (!practiceCategories.some(({ id }) => id === certification.categoryId) || typeof certification.available !== "boolean")
      throw new Error(`Categoria ou disponibilidade inválida: ${certification.id}`);
    indexContent(certification.domains || [], "Domínio");
  }
  const questionsByBank = new Map();
  for (const bank of banks) {
    const certification = byCertification.get(bank.certificationId);
    if (!certification) throw new Error(`Banco sem certificação válida: ${bank.id}`);
    const domainIds = new Set((certification.domains || []).map(({ id }) => id));
    const questions = new Map();
    for (const question of bank.questions) {
      const { id, domain, options, correct } = question;
      const optionIds = options?.map((option) => option.id);
      if (!Number.isSafeInteger(id) || id < 1 || questions.has(id) || !domainIds.has(domain) || !question.prompt?.trim()
          || !optionIds || optionIds.length < 2 || new Set(optionIds).size !== optionIds.length
          || !correct?.length || correct.length >= optionIds.length || new Set(correct).size !== correct.length
          || !correct.every((answer) => optionIds.includes(answer)))
        throw new Error(`Questão inválida ou repetida: ${bank.id}/${id}`);
      questions.set(id, question);
    }
    questionsByBank.set(bank.id, questions);
  }

  const resolved = [...byExam.values()].map((exam) => {
    const certification = byCertification.get(exam.certificationId), bank = byBank.get(exam.bankId);
    if (!certification || bank?.certificationId !== exam.certificationId)
      throw new Error(`Banco de outra certificação ou inexistente: ${exam.id}`);
    if (!practiceLevels.some(({ id }) => id === exam.difficultyId))
      throw new Error(`Dificuldade inválida: ${exam.id}`);
    if (exam.alignedWithExam && exam.difficultyId !== "intermediate")
      throw new Error(`Recomendação incompatível com a dificuldade: ${exam.id}`);
    const bankQuestions = questionsByBank.get(bank.id);
    const ids = exam.questionIds ?? [...bankQuestions.keys()];
    if (!Array.isArray(ids) || new Set(ids).size !== ids.length || !ids.every((id) => bankQuestions.has(id)))
      throw new Error(`Referências de questões inválidas ou repetidas: ${exam.id}`);
    const minutes = exam.minutes ?? certification.minutes ?? 90;
    if (!Number.isSafeInteger(minutes) || minutes <= 0 || !Number.isSafeInteger(minutes * 120000))
      throw new Error(`Duração inválida: ${exam.id}`);
    const available = certification.available && exam.available !== false;
    if (available && !ids.length) throw new Error(`Simulado disponível sem questões: ${exam.id}`);
    return { ...exam, available, minutes, questions: ids.map((id) => bankQuestions.get(id)) };
  });
  if (certifications.some((certification) => certification.available &&
      !resolved.some((exam) => exam.certificationId === certification.id && exam.available)))
    throw new Error("Uma certificação disponível precisa ter um simulado disponível.");
  return { certifications, exams: resolved };
}

export const { certifications: practiceCertifications, exams: practiceExams } = createPracticeCatalog({ certifications, banks, exams });
export const defaultPracticeExamId = exam01.id;
export const practiceCertificationById = (id) => practiceCertifications.find((certification) => certification.id === id);
export const practiceExamById = (id) => practiceExams.find((exam) => exam.id === id);
export const practiceCertificationForExam = (examId) => practiceCertificationById(practiceExamById(examId)?.certificationId);
export const practiceExamsFor = (certificationId, levelId) => practiceExams.filter((exam) => exam.available && exam.certificationId === certificationId &&
  (levelId === undefined || exam.difficultyId === levelId));

export function practiceContentCount(exams) {
  const unique = new Set(exams.flatMap((exam) => exam.questions.map(({ id }) => `${exam.bankId}/${id}`)));
  return { exams: exams.length, questions: unique.size };
}

// Nomes usados pelo motor legado e pela configuração de tempo anterior. O primeiro ID é permanente.
export const practiceMetadata = practiceCertificationForExam(defaultPracticeExamId);
export const practiceDomains = practiceMetadata.domains;
