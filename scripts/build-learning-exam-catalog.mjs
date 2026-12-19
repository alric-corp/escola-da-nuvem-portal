import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { isDeepStrictEqual, parseArgs } from "node:util";
import { practiceCertificationById, practiceExams } from "../frontend/practice-content.js";

const { values: args } = parseArgs({ options: { check: { type: "boolean" }, baseline: { type: "string" } } });
const catalogPath = "backend/learning_exam_catalog.json";
const root = new URL("../", import.meta.url);
const output = new URL(catalogPath, root);
const certification = practiceCertificationById("clf-c02");
const exams = practiceExams.filter(({ certificationId }) => certificationId === certification.id);
function questionProfile({ id, domain, options, correct }) {
  const optionIds = options.map(({ id }) => id);
  if (!optionIds.every((optionId) => /^[A-F]$/.test(optionId)))
    throw new Error(`Questão ${id} tem uma alternativa fora do contrato de sincronização.`);
  return [id, [domain, optionIds.join(""), [...correct].sort().join("")]];
}

const profiles = Object.fromEntries(exams.map((exam) => [exam.id, {
  bankVersion: exam.bankId,
  available: exam.available,
  minutes: exam.minutes,
  questions: Object.fromEntries(exam.questions.map(questionProfile)),
}]));

// Keep one question per line so a catalog diff is reviewable.
const examLines = Object.entries(profiles).map(([id, { questions, ...profile }]) => {
  const settings = Object.entries(profile).map(([key, value]) => `      ${JSON.stringify(key)}: ${JSON.stringify(value)}`);
  const rows = Object.entries(questions).map(([key, value]) => `        ${JSON.stringify(key)}: ${JSON.stringify(value)}`);
  return `    ${JSON.stringify(id)}: {\n${settings.join(",\n")},\n      "questions": {\n${rows.join(",\n")}\n      }\n    }`;
});
const domains = certification.domains.map(({ id }) => id);
let previous;
try {
  previous = readFileSync(output, "utf8");
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}

const isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
function adaptiveRegistry(catalog) {
  if (!Object.hasOwn(catalog, "adaptive")) return undefined;
  const { adaptive } = catalog;
  if (!isObject(adaptive) || !isObject(adaptive.revisions))
    throw new Error("O acervo editorial adaptativo precisa definir adaptive.revisions.");
  for (const [id, revision] of Object.entries(adaptive.revisions)) {
    if (!isObject(revision) || typeof revision.available !== "boolean" ||
        !Array.isArray(revision.questions) || !revision.questions.every(isObject))
      throw new Error(`A revisão editorial adaptativa ${id} precisa definir disponibilidade e questões.`);
  }
  return adaptive;
}

function checkRetainedRevisions(baseline, current) {
  // A revisão pode sair da seleção, mas o servidor ainda precisa dos mesmos perfis para corrigir suas tentativas.
  for (const [id, { available, ...published }] of Object.entries(baseline?.revisions ?? {})) {
    const revisions = current?.revisions ?? {};
    if (!Object.hasOwn(revisions, id))
      throw new Error(`Preserve a revisão editorial adaptativa ${id} e suas questões publicadas.`);
    const { available: currentAvailability, ...retained } = revisions[id];
    if (!isDeepStrictEqual(published, retained))
      throw new Error(`Preserve as questões publicadas da revisão editorial adaptativa ${id}.`);
  }
}

const current = previous ? JSON.parse(previous) : {};
const adaptive = adaptiveRegistry(current);
const editorial = adaptive ? `,\n  "adaptive": ${JSON.stringify(adaptive, null, 2).replaceAll("\n", "\n  ")}` : "";
const next = `{\n  "domains": ${JSON.stringify(domains)},\n  "exams": {\n${examLines.join(",\n")}\n  }${editorial}\n}\n`;

function checkPublished(published) {
  if (JSON.stringify(published.domains) !== JSON.stringify(domains))
    throw new Error("Preserve os domínios CLF-C02 para interpretar o histórico publicado.");
  for (const [id, { available, ...oldProfile }] of Object.entries(published.exams)) {
    const { available: currentAvailability, ...profile } = profiles[id] ?? {};
    if (JSON.stringify(oldProfile) !== JSON.stringify(profile))
      throw new Error(`Preserve o banco publicado ${id} e use outro ID para mudanças na correção, opções ou duração.`);
  }
}
if (previous) checkPublished(current);
if (args.baseline) {
  // The baseline runs in PR CI, so replacing both sources and generated JSON cannot
  // silently change scoring for an already published bank.
  const git = (argv) => execFileSync("git", argv, { cwd: root, encoding: "utf8" });
  const base = git(["rev-parse", "--verify", "--end-of-options", args.baseline + "^{commit}"]).trim();
  if (git(["ls-tree", base, "--", catalogPath]).trim()) {
    const published = JSON.parse(git(["show", base + ":" + catalogPath]));
    checkPublished(published);
    checkRetainedRevisions(adaptiveRegistry(published), adaptive);
  }
}
if (args.check) {
  if (previous !== next) throw new Error("Atualize a projeção dos simulados com node scripts/build-learning-exam-catalog.mjs.");
} else {
  writeFileSync(output, next);
}
