import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { awsLibraryCertifications } from "../frontend/data/aws-library/index.js";
import { fundamentals } from "../frontend/data/aws-library/clf-c02/fundamentals/index.js";
import { comparisons, comparisonPath } from "../frontend/aws-comparisons/index.js";
import { practiceExams, practiceLevels } from "../frontend/practice-content.js";
import { resolveAwsLibraryRoute } from "../frontend/aws-library-navigation.js";
import easy from "../frontend/data/aws-learning/easy.js";
import intermediate from "../frontend/data/aws-learning/intermediate.js";
import hard from "../frontend/data/aws-learning/hard.js";
import veryHard from "../frontend/data/aws-learning/very-hard.js";

const certification = awsLibraryCertifications.find(({ code }) => code === "CLF-C02");
const catalogs = [
  ["s", certification.services, ({ slug, name, summary }) => [slug, name, summary, `${certification.id}/${slug}`]],
  ["f", fundamentals, ({ id, title, summary }) => [id, title, summary, `${certification.id}/fundamentos/${id}`]],
  ["c", comparisons, (group) => [group.id, group.title, group.description, comparisonPath(group)]],
];
const canonical = new Map(catalogs.flatMap(([prefix, items, read]) => items.map((item) => {
  const [id, title, summary, route] = read(item);
  return [`${prefix}:${id}`, [title, summary, route]];
})));

export function buildLearningIndex(groups = [easy, intermediate, hard, veryHard], exams = practiceExams) {
  const banks = new Map();
  for (const group of groups) {
    for (const [version, mapping] of Object.entries(group)) {
      if (banks.has(version)) throw new Error(`Mapeamento duplicado para ${version}`);
      banks.set(version, mapping);
    }
  }

  const supportedExams = exams.filter((exam) => exam.certificationId === certification.id);
  const knownVersions = new Map();
  const required = new Set();
  for (const exam of supportedExams) {
    const ids = knownVersions.get(exam.bankId) || new Set();
    for (const { id } of exam.questions) {
      ids.add(String(id));
      if (exam.available) required.add(`${exam.bankId}/${id}`);
    }
    knownVersions.set(exam.bankId, ids);
  }

  const used = new Map();
  const questions = Object.create(null);
  const exceptions = Object.create(null);
  for (const [version, mapping] of banks) {
    const known = knownVersions.get(version);
    if (!known) throw new Error(`Versão de banco não reconhecida: ${version}`);
    questions[version] = Object.create(null);
    for (const [id, row] of Object.entries(mapping)) {
      const key = `${version}/${id}`;
      if (!known.has(id)) throw new Error(`Questão não encontrada: ${key}`);
      if (!Array.isArray(row) || row.length < 2 || row.length > 3) throw new Error(`Entrada inválida: ${key}`);
      const [primary, supplementary, exception] = row;
      if (!Array.isArray(primary) || !primary.length || !Array.isArray(supplementary) ||
          (exception !== undefined && (typeof exception !== "string" || !exception.trim())))
        throw new Error(`Relevância ou exceção inválida: ${key}`);
      const refs = [...primary, ...supplementary];
      if (new Set(refs).size !== refs.length) throw new Error(`Conteúdo repetido: ${key}`);
      for (const ref of refs) {
        const content = canonical.get(ref);
        if (!content) throw new Error(`Conteúdo canônico não encontrado: ${key} → ${ref}`);
        const route = resolveAwsLibraryRoute(content[2]);
        if (route.unknown || !(route.service || route.foundation || route.comparison))
          throw new Error(`Rota inválida: ${ref}`);
        used.set(ref, content);
      }
      required.delete(key);
      questions[version][id] = [primary, supplementary];
      if (exception) exceptions[key] = exception;
    }
  }
  if (required.size) throw new Error(`${required.size} questões ativas sem associação, incluindo ${[...required].slice(0, 8).join(", ")}`);
  return { content: Object.fromEntries(used), questions, exceptions };
}

export function coverageMatrix(index, exams = practiceExams) {
  const rows = [["Simulado", "Dificuldade", "ID do simulado", "Versão do banco", "Questão", "Principais", "Complementares", "Tipos", "Referências", "Exceção"]];
  for (const exam of exams.filter(({ available, certificationId }) => available && certificationId === certification.id)) {
    const level = practiceLevels.find(({ id }) => id === exam.difficultyId);
    for (const { id } of exam.questions) {
      const [primary, supplementary] = index.questions[exam.bankId][id];
      const types = { s: "serviço", f: "fundamento", c: "comparação" };
      const typeNames = [...new Set([...primary, ...supplementary].map((ref) => types[ref[0]]))];
      rows.push([exam.title, level.title, exam.id, exam.bankId, id, primary.join(" "), supplementary.join(" "), typeNames.join(" "),
        "válidas", index.exceptions[`${exam.bankId}/${id}`] || "—"]);
    }
  }
  return rows.map((row) => row.map((value) => String(value).replace(/[\t\r\n]+/g, " ")).join("\t")).join("\n") + "\n";
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const index = buildLearningIndex();
  if (process.argv[2] === "--matrix") {
    writeFileSync(fileURLToPath(new URL("../docs/matriz-aprendizagem-clf-c02.tsv", import.meta.url)), coverageMatrix(index));
  } else {
    const { content, questions } = index;
    writeFileSync(process.argv[2], JSON.stringify({ content, questions }) + "\n");
    if (process.argv[3]) {
      const { cards } = JSON.parse(readFileSync(process.argv[4], "utf8"));
      const counts = { [certification.id]: {
        fundamentals: fundamentals.length, comparisons: comparisons.length, flashcards: cards.length,
      } };
      writeFileSync(process.argv[3], `export const librarySectionCounts = ${JSON.stringify(counts)};\n`);
    }
  }
}
