// Contrato de autoria dos desafios AWS (V2). Ferramenta de verificação: não é carregada pelo app nem publicada pelo build.
// Usada por tests/aws-challenges-contract.mjs e pelo teste de cada módulo novo. Veja docs/desafios-conceituais-contrato-v2.md.
import { evaluateChallengeChoice } from "../../aws-challenges.js";
import { challengeDomain, challengeTaskDomainId, challengeTasks } from "./catalog.js";

export const challengeContractVersion = 1;
export const challengeIdPattern = /^clf-[a-z0-9]+(?:-[a-z0-9]+)*$/;
// Mecânicas aceitas: "cards" (conjuntos de itens), "diagram" (fluxo/diagrama com posições) e a resposta por lista, que todo
// desafio já oferece. Um `layout.kind` novo exige reserva na #138 e mudança em pages/aws-challenges.js.
export const challengeLayoutKinds = ["cards", "diagram"];
const isoDate = /^\d{4}-\d{2}-\d{2}$/;
const relatedRef = /^[sfc]:[a-z0-9]+(?:-[a-z0-9]+)*$/;
// Hostname e não o texto: "https://x.com?a.aws.amazon.com/" não é um endereço da AWS.
const officialUrl = (value) => {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password && !url.port &&
      (url.hostname === "aws.amazon.com" || url.hostname.endsWith(".aws.amazon.com"));
  } catch { return false; }
};
// Valida o instante antes de converter: toISOString lança RangeError para mês 13, dia 32 ou mês 00.
const realDate = (value) => {
  if (!isoDate.test(value ?? "")) return false;
  const instant = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(instant.getTime()) && instant.toISOString().slice(0, 10) === value;
};
const text = (value) => typeof value === "string" && value.trim() !== "";
const pairs = (list) => Array.isArray(list) && list.length > 0 && list.every((item) => Array.isArray(item) && item.length === 2 && item.every(text));

/** Valida o resumo do catálogo (catalog.js). Devolve a lista de erros; vazia quando válido. */
export function validateChallengeSummary(summary, { iconCatalog, resolveRelated } = {}) {
  const errors = [];
  const fail = (message) => errors.push(`${summary?.id ?? "?"}: ${message}`);
  if (!challengeIdPattern.test(summary?.id ?? "")) fail("id deve seguir clf-<slug> (minúsculas, números e hífens)");
  if (!Number.isInteger(summary?.version) || summary.version < 1) fail("version deve ser um inteiro a partir de 1");
  for (const key of ["title", "description", "domain"]) if (!text(summary?.[key])) fail(`${key} obrigatório`);
  if (!challengeTasks.includes(summary?.task)) fail("task principal deve ser uma das 19 tarefas do guia");
  if (!challengeDomain(summary?.domainId)) fail("domainId deve ser um dos quatro domínios oficiais");
  else if (challengeTaskDomainId(summary.task) !== summary.domainId) fail("domainId não corresponde ao domínio da tarefa principal");
  const secondary = summary?.secondaryTasks;
  if (!Array.isArray(secondary) || secondary.some((task) => !challengeTasks.includes(task)) ||
      new Set(secondary).size !== secondary.length || secondary.includes(summary?.task)) fail("secondaryTasks deve listar tarefas distintas da principal");
  const icon = summary?.icon;
  if (!Array.isArray(icon) || icon.length !== 2 || (iconCatalog && !Object.hasOwn(iconCatalog[icon[0]] ?? {}, icon[1]))) fail("icon deve ser [família, slug] de um ícone existente");
  if (!Array.isArray(summary?.related) || !summary.related.length ||
      summary.related.some((ref) => typeof ref !== "string" || !relatedRef.test(ref)) ||
      (resolveRelated && summary.related.some((ref) => !resolveRelated(ref)))) fail("related deve listar referências existentes (s:, f: ou c: e um slug)");
  return errors;
}

/** Valida uma definição completa (módulo). `context.today` (AAAA-MM-DD) impede data de fonte no futuro. */
export function validateChallengeDefinition(definition, context = {}) {
  const errors = validateChallengeSummary(definition, context);
  const fail = (message) => errors.push(`${definition?.id ?? "?"}: ${message}`);
  for (const key of ["taskDescription", "scenario"]) if (!text(definition?.[key])) fail(`${key} obrigatório`);
  if (!realDate(definition?.factsCheckedAt)) fail("factsCheckedAt deve ser uma data AAAA-MM-DD");
  else if (context.today && definition.factsCheckedAt > context.today) fail("factsCheckedAt está no futuro");
  if (!pairs(definition?.assumptions)) fail("assumptions deve ser uma lista de [título, texto]");
  if (!Array.isArray(definition?.hints) || !definition.hints.length || !definition.hints.every(text)) fail("hints obrigatório");
  if (!pairs(definition?.explanations)) fail("explanations deve ser uma lista de [título, texto]");
  if (!Array.isArray(definition?.references) || !definition.references.length ||
      !definition.references.every((ref) => pairs([ref]) && officialUrl(ref[1]))) fail("references deve listar [rótulo, URL oficial https://*.aws.amazon.com/]");
  if (!challengeLayoutKinds.includes(definition?.layout?.kind)) fail(`layout.kind deve ser ${challengeLayoutKinds.join(" ou ")}`);
  const pieceUse = definition?.layout?.pieceUse;
  if (pieceUse !== "single" && pieceUse !== "reusable") fail("layout.pieceUse deve ser single ou reusable");
  const reuseNote = definition?.layout?.reuseNote;
  if (reuseNote !== undefined && (pieceUse !== "reusable" || !text(reuseNote))) fail("layout.reuseNote exige texto e layout.pieceUse reusable");
  for (const key of ["title", "paletteTitle"]) if (!text(definition?.layout?.[key])) fail(`layout.${key} obrigatório`);

  const requirements = definition?.requirements ?? {};
  for (const [id, requirement] of Object.entries(requirements)) {
    if (!text(requirement?.label) || !text(requirement?.text)) fail(`requisito ${id} precisa de label e text`);
  }
  const options = Array.isArray(definition?.options) ? definition.options : [];
  const slots = Array.isArray(definition?.slots) ? definition.slots : [];
  if (options.length < 2) fail("options precisa de ao menos duas opções");
  if (!slots.length) fail("slots obrigatório");
  if (new Set(options.map(({ id }) => id)).size !== options.length) fail("options com id repetido");
  if (new Set(slots.map(({ id }) => id)).size !== slots.length) fail("slots com id repetido");
  for (const option of options) {
    if (!text(option?.id) || !text(option?.name)) fail("opção precisa de id e name");
    const icon = option?.icon;
    if (!Array.isArray(icon) || icon.length !== 2 || (context.iconCatalog && !Object.hasOwn(context.iconCatalog[icon[0]] ?? {}, icon[1]))) fail(`opção ${option?.id}: ícone inexistente (use um ícone existente)`);
  }
  // O renderizador lê estas listas sem checar: um ID inexistente derruba a ficha.
  const palette = definition?.layout?.paletteOrder;
  if (palette !== undefined && (!Array.isArray(palette) || palette.some((id) => !options.some((option) => option?.id === id)))) fail("layout.paletteOrder deve listar apenas IDs de options existentes");
  const scenario = definition?.scenarioRequirements;
  if (scenario !== undefined && (!Array.isArray(scenario) || scenario.some((id) => !Object.hasOwn(requirements, id)))) fail("scenarioRequirements deve listar apenas requisitos existentes");
  const used = new Set();
  for (const slot of slots) {
    if (!text(slot?.id) || !text(slot?.title) || !text(slot?.description)) fail("posição precisa de id, title e description");
    if (!Array.isArray(slot?.requirements) || !slot.requirements.length) fail(`posição ${slot?.id}: requirements obrigatório`);
    for (const id of slot?.requirements ?? []) {
      used.add(id);
      if (!requirements[id]) fail(`posição ${slot.id}: requisito ${id} não existe`);
      else if (!slot.assessments && !Array.isArray(requirements[id].checks)) fail(`requisito ${id}: sem checks nem assessments (critério não determinístico)`);
    }
    for (const [optionId, assessment] of Object.entries(slot?.assessments ?? {})) {
      if (!options.some(({ id }) => id === optionId)) fail(`posição ${slot.id}: assessment de opção inexistente ${optionId}`);
      if (!Array.isArray(assessment.fails) || assessment.fails.some((id) => !slot.requirements.includes(id)) || !text(assessment.explanation)) fail(`posição ${slot.id}/${optionId}: assessment inválido`);
    }
  }
  for (const id of Object.keys(requirements)) if (!used.has(id)) fail(`requisito ${id} não é usado por nenhuma posição`);
  if (!errors.length) {
    // Uma peça aceita em duas posições pode ser repetida em uma solução completa, ainda que haja alternativa sem repetir.
    const seen = new Set();
    for (const [id, choices] of Object.entries(challengeSolutions(definition))) {
      if (!choices.length) fail(`posição ${id}: nenhuma opção atende aos requisitos`);
      for (const option of choices) {
        if (pieceUse === "single" && seen.has(option)) fail(`layout.pieceUse single impede uma solução: ${option} também atende outra posição`);
        seen.add(option);
      }
    }
    if (definition.layout.kind === "diagram") {
      const placed = [];
      const walk = (steps) => steps?.forEach((step) => { if (step.slot) placed.push(step.slot); walk(step.branches); });
      walk(definition.layout.steps);
      if (!definition.layout.diagramLabel || [...placed].sort().join() !== slots.map(({ id }) => id).sort().join()) fail("layout.diagram precisa de diagramLabel e de todas as posições nos passos");
    }
  }
  return errors;
}

/** Valida o catálogo e o registro juntos: IDs únicos, uma definição por resumo, resumo e definição coerentes. */
export function validateChallengeRegistry(catalog, definitions, context = {}) {
  const errors = [];
  const ids = catalog.map(({ id }) => id);
  if (new Set(ids).size !== ids.length) errors.push("catálogo com id repetido");
  for (const entry of catalog) {
    const definition = definitions.get(entry.id);
    if (!definition) { errors.push(`${entry.id}: sem definição no registro`); continue; }
    errors.push(...validateChallengeSummary(entry, context));
    for (const key of ["version", "task", "domainId", "title"]) if (definition[key] !== entry[key]) errors.push(`${entry.id}: ${key} diverge do catálogo`);
    errors.push(...validateChallengeDefinition(definition, context));
  }
  for (const id of definitions.keys()) if (!ids.includes(id)) errors.push(`${id}: definição sem entrada no catálogo`);
  return errors;
}

/**
 * Matriz requisito × escolha: para cada posição, uma string por opção (na ordem de `definition.options`) com os requisitos
 * que a escolha não atende, separados por espaço, "papel" para opção de outro papel e "" quando atende. Mesmo formato das
 * matrizes dos V1 em tests/aws-challenges.mjs.
 */
export function challengeMatrix(definition) {
  return Object.fromEntries(definition.slots.map((slot) => [slot.id,
    definition.options.map((option) => evaluateChallengeChoice(definition, slot, option).failures.join(" "))]));
}

/** Opções válidas por posição, na ordem de `definition.options`. */
export const challengeSolutions = (definition) => Object.fromEntries(definition.slots.map((slot) => [slot.id,
  definition.options.filter((option) => evaluateChallengeChoice(definition, slot, option).ok).map(({ id }) => id)]));
