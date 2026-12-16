import { awsLibraryCertifications, awsServiceTitle } from "./data/aws-library/index.js";

const comparisons = {
  eq: (actual, expected) => actual === expected,
  lt: (actual, expected) => actual < expected,
  lte: (actual, expected) => actual <= expected,
  gte: (actual, expected) => actual >= expected,
};

export function evaluateChallengeChoice(definition, slot, option) {
  const assessment = option && slot.assessments?.[option.id];
  const wrongRole = Boolean(option && slot.assessments && !assessment);
  const rows = slot.requirements.map((id) => {
    const { checks, explain, label, text } = definition.requirements[id];
    const ok = Boolean(option && (assessment ? !assessment.fails.includes(id) :
      !wrongRole && checks.every(([fact, operator, expected]) => comparisons[operator](option.facts[fact], expected))));
    return { id, label, text, ok, detail: option && explain ? explain(option.facts, ok) : "" };
  });
  return {
    rows,
    ok: rows.every(({ ok }) => ok),
    failures: wrongRole ? ["papel"] : rows.filter(({ ok }) => !ok).map(({ id }) => id),
    explanation: wrongRole ? slot.wrongRole : assessment?.explanation,
  };
}

export function validateChallenge(definition, placements) {
  const slots = definition.slots.map((slot) => {
    const option = definition.options.find(({ id }) => placements.get(slot.id) === id);
    const validOptions = definition.options.filter((candidate) => evaluateChallengeChoice(definition, slot, candidate).ok);
    return { slot, option, validOptions, ...evaluateChallengeChoice(definition, slot, option) };
  });
  return {
    slots,
    complete: slots.every(({ ok }) => ok),
    metRequirements: slots.flatMap(({ slot, rows }) => rows.filter(({ ok }) => ok).map(({ id }) => `${slot.id}:${id}`)),
  };
}

// Uso das peças (#257). Uma peça pode ocupar mais de uma posição quando o desafio diz isso ao aluno: `layout.reuseNote` ou,
// sem `scenarioRequirements`, a nota padrão que o cenário já mostra desde os V1. Sem essa declaração, cada peça ocupa uma
// posição. A regra lê só o que o desafio declara, nunca as opções aceitas em cada posição.
export const challengeDefaultReuseNote = "Uma classe pode ser usada em mais de um conjunto.";
export const challengeReuseNote = ({ layout, scenarioRequirements }) =>
  layout.reuseNote ?? (scenarioRequirements ? null : challengeDefaultReuseNote);

/** IDs das opções que a paleta oferece na montagem atual: todas, se a peça é reutilizável; senão, as que não estão posicionadas. */
export function availableChallengeOptions(definition, placements) {
  const placed = new Set(placements.values());
  const reusable = challengeReuseNote(definition) !== null;
  return new Set(definition.options.map(({ id }) => id).filter((id) => reusable || !placed.has(id)));
}

// Nomes das peças (#257). A fonte é a Biblioteca AWS (#103), sem cópia: só a peça que é o próprio serviço recebe nome curto e
// expansão oficial. Há três formas: o nome curto da Biblioteca; esse nome sem a marca, com o ícone do mesmo serviço ("S3"); ou
// o nome por extenso com a sigla entre parênteses ("AWS Certificate Manager (ACM)"). A peça que só cita um serviço, conceito ou
// recurso continua como o módulo escreveu, e o `name` do módulo não muda.
const libraryServices = awsLibraryCertifications.flatMap(({ services }) => services);
const brandless = (name) => name.replace(/^(?:Amazon|AWS) /, "");
export const challengeOptionService = ({ name, icon }) => libraryServices.find((service) => name === service.name ||
  (icon?.[0] === "services" && icon[1] === service.slug && name === brandless(service.name)) ||
  (service.fullName && name === `${service.fullName} (${brandless(service.name)})`));

/** Nome de apresentação da peça: "Amazon SQS (Simple Queue Service)" quando a Biblioteca tem a expansão; senão o nome do módulo. */
export function challengeOptionName(option) {
  const service = challengeOptionService(option);
  return service?.fullName ? awsServiceTitle(service).text : option.name;
}

// A paleta copia itens; quem chama oferece só as opções de availableChallengeOptions. Uma posição move seu item, trocando
// com o que estiver no destino.
export function placeChallengeOption(placements, destination, selection) {
  const current = placements.get(destination);
  if (selection?.from === destination || (!selection?.from && current === selection?.option)) return placements;
  const next = new Map(placements);
  if (selection) next.set(destination, selection.option);
  else next.delete(destination);
  if (selection?.from) {
    if (current) next.set(selection.from, current);
    else next.delete(selection.from);
  }
  return next;
}
