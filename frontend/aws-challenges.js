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

// A paleta copia itens. Uma posição move seu item, trocando com o que estiver no destino.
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
