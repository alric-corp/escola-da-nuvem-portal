import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { awsLibraryCertifications } from "../frontend/data/aws-library/index.js";
import { fundamentals, fundamentalDomains, fundamentalsGuide } from "../frontend/data/aws-library/clf-c02/fundamentals/index.js";
import { comparisons, comparisonPath } from "../frontend/aws-comparisons/index.js";
import { flashcardTypes } from "../frontend/aws-flashcards.js";
import { practiceExams } from "../frontend/practice-content.js";
import services from "../frontend/data/aws-flashcards/services.js";
import concepts from "../frontend/data/aws-flashcards/concepts.js";
import depth from "../frontend/data/aws-flashcards/depth.js";
import coverage from "../frontend/data/aws-flashcards/coverage.js";
import waveD1 from "../frontend/data/aws-flashcards/wave-d1.js";
import waveD2 from "../frontend/data/aws-flashcards/wave-d2.js";

export const reviewDate = "2026-12-04";
const certification = awsLibraryCertifications.find(({ code }) => code === "CLF-C02");
const serviceCategory = new Map(certification.services.map(({ slug, category }) => [slug, category]));
const comparisonCategories = {
  computacao: "compute", armazenamento: "storage", "bancos-de-dados": "database", redes: "networking",
  integracao: "integration", seguranca: "security", finops: "financial", "inteligencia-artificial": "machine-learning",
  analytics: "analytics", conceitos: "general",
};
const official = (value) => {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password && !url.port &&
      /(?:^|\.)aws\.amazon\.com$|^(?:repost|calculator)\.aws$/.test(url.hostname);
  } catch { return false; }
};
const normalize = (value) => value.normalize("NFC").trim().replace(/\s+/g, " ").toLowerCase();
const validReviewDate = (value) => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
};
const certRoot = certification.id;
const taskIds = new Set(fundamentalDomains.flatMap(({ tasks }) => tasks.map(({ id }) => id)));
const practicePrompts = new Set(practiceExams.flatMap(({ questions }) => questions.map(({ prompt }) => normalize(prompt))));
const domainIds = (coverage) => [...new Set(coverage.flatMap(({ tasks }) => tasks.map((task) => task.split(".")[0])))].sort();

export function buildFlashcards(rows = [...services, ...concepts, ...depth, ...coverage, ...waveD1, ...waveD2], { requireCoverage = true } = {}) {
  const content = new Map([
    ...certification.services.map(({ slug, name, category, aliases, officialLinks, studyVersion, coverage }) => [
      `s:${slug}`, { name, path: `${certRoot}/${slug}`, category, aliases, sources: officialLinks, studyVersion, domains: domainIds(coverage) },
    ]),
    ...fundamentals.map(({ id, title, english, aliases, services, references, studyVersion, coverage }) => [
      `f:${id}`, { name: title, path: `${certRoot}/fundamentos/${id}`, category: serviceCategory.get(services[0]) || "general",
        aliases: [english, ...(aliases ?? [])], sources: references, studyVersion, domains: domainIds(coverage) },
    ]),
    ...comparisons.map((group) => [
      `c:${group.id}`, { name: group.title, path: comparisonPath(group), category: comparisonCategories[group.category],
        aliases: group.participants.map(({ label }) => label),
        sources: group.sources.map(([label, url]) => ({ label, url })), studyVersion: group.studyVersion, domains: domainIds(group.coverage) },
    ]),
  ]);
  const ids = new Set(), prompts = new Set(), counts = new Map();
  const cards = rows.map(([id, task, type, question, answer, explanation, refs, url, version = 1, reviewedAt = reviewDate]) => {
    if (typeof id !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || ids.has(id) ||
        !taskIds.has(task) || !Object.hasOwn(flashcardTypes, type) || !Number.isSafeInteger(version) || version < 1 ||
        ![question, answer, explanation].every((value) => typeof value === "string" && value.trim()))
      throw new Error(`Cartão incompleto, com metadados inválidos ou ID duplicado: ${id}`);
    if (!validReviewDate(reviewedAt)) throw new Error(`Data de revisão inválida: ${id}`);
    const prompt = normalize(question);
    if (prompts.has(prompt) || practicePrompts.has(prompt)) throw new Error(`Pergunta repetida: ${id}`);
    if (!Array.isArray(refs) || !refs.length || new Set(refs).size !== refs.length || !refs.every((ref) => content.has(ref)))
      throw new Error(`Conteúdos canônicos inválidos: ${id} → ${refs}`);
    if (url !== undefined && !official(url)) throw new Error(`Referência oficial inválida: ${id}`);
    ids.add(id);
    prompts.add(prompt);
    for (const ref of refs) counts.set(ref, (counts.get(ref) ?? 0) + 1);
    const focal = content.get(refs[0]);
    const sources = new Map();
    if (url) sources.set(url, { label: "Documentação oficial do tópico", url });
    for (const ref of refs) {
      const source = content.get(ref).sources.find((entry) => official(entry.url));
      if (source && !sources.has(source.url)) sources.set(source.url, source);
    }
    if (!sources.size) throw new Error(`Cartão sem referência oficial: ${id}`);
    return {
      id, version, certification: certRoot, task, domain: task[0], category: focal.category, type,
      question, answer, explanation, refs, sources: [...sources.values()].slice(0, 3), reviewedAt,
      search: [question, ...refs.flatMap((ref) => [content.get(ref).name, ...content.get(ref).aliases])].join(" "),
    };
  });
  const missing = [...content.keys()].filter((ref) => !counts.has(ref));
  if (requireCoverage && missing.length) throw new Error(`Conteúdos sem cartão: ${missing.join(", ")}`);
  const references = Object.fromEntries([...content].map(([ref, { name, path, studyVersion, domains }]) => [
    ref, { name, path, count: counts.get(ref) || 0, domains, ...(studyVersion ? { studyVersion } : {}) },
  ]));
  const categories = certification.categories.map(({ id, name }) => ({ id, name }));
  if (cards.some(({ category }) => category === "general")) categories.push({ id: "general", name: "Conceitos transversais" });
  const domains = fundamentalDomains.map(({ id, title }) => ({ id, name: title }));
  return { cards, categories, domains, references, guideVersion: fundamentalsGuide.version, reviewedAt: reviewDate };
}

export function flashMatrix(deck) {
  return [["Tipo", "ID", "Conteúdo", "Quantidade", "Cartões"], ...Object.entries(deck.references).map(([ref, item]) => [
    { s: "Serviço", f: "Fundamento", c: "Comparação" }[ref[0]], ref.slice(2), item.name, item.count,
    deck.cards.filter((card) => card.refs.includes(ref)).map((card) => card.id).join(" ") || "—",
  ])].map((row) => row.join("\t")).join("\n") + "\n";
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const deck = buildFlashcards();
  if (process.argv[2] === "--matrix") {
    writeFileSync(fileURLToPath(new URL("../docs/matriz-flashcards-clf-c02.tsv", import.meta.url)), flashMatrix(deck));
  } else {
    const { references, ...body } = deck;
    const directory = process.argv[2];
    mkdirSync(directory, { recursive: true });
    writeFileSync(join(directory, "deck.json"), JSON.stringify(body) + "\n");
    writeFileSync(join(directory, "references.json"), JSON.stringify(references) + "\n");
    const schedule = body.cards.map(({ id, version, certification, domain, refs }) => ({ id, version, certification, domain, refs }));
    writeFileSync(join(directory, "schedule.json"), JSON.stringify(schedule) + "\n");
  }
}
