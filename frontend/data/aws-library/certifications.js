import { fundamentalsGuide } from "./clf-c02/fundamentals/domains.js";

const guide = "https://docs.aws.amazon.com/aws-certification/latest/";

export const libraryLevels = [
  { id: "foundational", title: "Foundational", description: "Conceitos fundamentais de nuvem e IA." },
  { id: "associate", title: "Associate", description: "Design de arquiteturas e desenvolvimento de aplicações." },
];

export const libraryEditions = [
  {
    id: "clf-c02", code: "CLF-C02", level: "foundational", symbol: "library",
    title: "AWS Certified Cloud Practitioner", shortTitle: "Cloud Practitioner",
    description: "Conceitos de nuvem, segurança, serviços e cobrança. Estude como os componentes da AWS funcionam juntos.",
    status: "available", areas: ["services", "fundamentals", "comparison", "flashcards"], guideVersion: fundamentalsGuide.version, guideUrl: fundamentalsGuide.url,
  },
  {
    id: "aif-c01", code: "AIF-C01", level: "foundational", symbol: "bulb",
    title: "AWS Certified AI Practitioner", shortTitle: "AI Practitioner",
    description: "IA, machine learning e IA generativa, com casos de uso, segurança e IA responsável.",
    status: "preparing", areas: [], guideVersion: "1.2", guideUrl: guide + "ai-practitioner-01/ai-practitioner-01.html",
  },
  {
    id: "saa-c03", code: "SAA-C03", level: "associate", symbol: "network",
    title: "AWS Certified Solutions Architect – Associate", shortTitle: "Solutions Architect",
    description: "Arquiteturas seguras, resilientes, eficientes e otimizadas em custo.",
    status: "preparing", areas: [], guideVersion: "1.1", guideUrl: guide + "solutions-architect-associate-03/solutions-architect-associate-03.html",
  },
  {
    id: "dva-c03", code: "DVA-C03", level: "associate", symbol: "grid",
    title: "AWS Certified Developer – Associate", shortTitle: "Developer",
    description: "Desenvolvimento, segurança, testes, implantação e otimização de aplicações na AWS.",
    status: "preparing", areas: [], guideVersion: "DVA-C03", guideUrl: guide + "developer-associate-03/developer-associate-03.html",
  },
];

export const clfEdition = libraryEditions[0];

export function libraryCoverage(edition, tasks, scope, depth, review) {
  return {
    certification: edition.code,
    guideVersion: edition.guideVersion,
    domains: [...new Set(tasks.map((task) => task.split(".")[0]))],
    tasks: [...new Set(tasks)].sort(),
    scope,
    depth,
    review,
  };
}

// Execução de teste do CI seletivo (#217), temporária.
