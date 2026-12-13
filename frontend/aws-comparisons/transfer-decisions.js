import { e, icon } from "../ui.js";
import { section } from "../pages/aws-library.js";
import { awsIconTile, comparisonIcon } from "../aws-library-icons.js";

export function transferDecisions(group) {
  const names = new Map(group.participants.map(({ id, label }) => [id, label]));
  return section("compare-scenarios", "Pratique a escolha", `<p>Escolha uma ferramenta para ver a justificativa.</p>
    <ol class="aws-decisions">${group.decisionScenarios
    .map(({ id, prompt, options, correctId }) => `
      <li class="aws-decision">
        <h3>${e(prompt)}</h3>
        <div class="aws-decision-options">${options.map((option) => {
          const correct = option.id === correctId;
          return `<details name="${e(`transfer-choice-${id}`)}" data-transfer-choice="${e(option.id)}">
            <summary><span class="text-link">${e(names.get(option.id))}</span></summary>
            <p class="aws-decision-feedback" data-result="${correct ? "correct" : "incorrect"}">
              <strong>${correct ? "Escolha adequada." : "Tente outra ferramenta."}</strong>
              ${e(option.feedback)}
            </p>
          </details>`;
        }).join("")}</div>
      </li>`).join("")}</ol>`);
}

// #189 (O1 · Pratique a diferença). `group.practice` lista as situações na ordem de apresentação: o ID de um
// participante usa o cenário dele; um objeto traz uma situação extra com `answer`. Cada situação oferece todos os
// participantes do grupo como opções e explica cada uma: a resposta pelo `reason`, outra resposta aceita por
// `alsoValid[id]` e as demais por `whyNot[id]`. A pista decisiva (`clue`) aparece depois de qualquer escolha.
// `group.practicePremise`, opcional, fixa uma premissa que vale para todas as situações e aparece antes delas.
export function practiceSituations(group) {
  const participants = new Map(group.participants.map((participant) => [participant.id, participant]));
  return group.practice.map((entry) => {
    const scenario = typeof entry === "string" ? participants.get(entry).scenario : entry;
    const answer = typeof entry === "string" ? entry : entry.answer;
    return {
      id: typeof entry === "string" ? entry : entry.id,
      answer,
      situation: scenario.situation,
      clue: scenario.clue,
      options: group.participants.map((participant) => {
        if (participant.id === answer) return { participant, result: "correct", feedback: scenario.reason };
        if (scenario.alsoValid && Object.hasOwn(scenario.alsoValid, participant.id)) {
          return { participant, result: "also", feedback: scenario.alsoValid[participant.id] };
        }
        return { participant, result: "incorrect", feedback: scenario.whyNot?.[participant.id] };
      }),
    };
  });
}

// O resultado é dito em texto e marcado por ícone. A cor da borda só reforça.
const verdicts = {
  correct: [icon("check", 18), "Atende ao requisito."],
  also: [icon("check", 18), "Também atende."],
  incorrect: ['<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    "Não atende ao requisito."],
};
const practiceAnchor = (index) => `aws-library-compare-practice-${index + 1}`;
// Nomes de serviço e de recurso ficam em inglês e não são hifenizados (regra de .aws-decisions [lang="en"]). Um nome longo
// em português pode trazer `practiceLabel`, com hífen opcional (U+00AD), só para caber a 320 px com texto a 200%.
const optionName = ({ label, practiceLabel, ref, feature }) => ref[0] === "service" || feature
  ? `<span lang="en">${e(label)}</span>` : `<span>${e(practiceLabel ?? label)}</span>`;

// Cada opção é um <details> nativo: a justificativa fica recolhida até a escolha e abre sem depender de script.
// O name deixa uma opção aberta por situação. "Próxima situação" usa o vínculo de seção da Biblioteca, que também
// funciona como âncora comum. Nada é gravado nem enviado.
export function comparisonPractice(group) {
  const situations = practiceSituations(group);
  const total = situations.length;
  return section("compare-scenarios", "Pratique a escolha", `<p>Escolha uma opção em cada situação. A prática usa o grupo inteiro, e não só a seleção da tabela. A justificativa aparece depois da escolha, e você pode abrir as outras opções para comparar.</p>
    ${group.practicePremise ? `<p><strong>Premissa:</strong> ${e(group.practicePremise)}</p>` : ""}
    <ol class="aws-decisions aws-decisions-compare">${situations.map((situation, index) => {
      const next = index + 1 < total
        ? `<a class="text-link" href="#${practiceAnchor(index + 1)}" data-aws-library-section="${practiceAnchor(index + 1)}">Próxima situação <span aria-hidden="true">→</span></a>`
        : '<a class="text-link" href="#aws-library-compare-table" data-aws-library-section="aws-library-compare-table">Rever a tabela <span aria-hidden="true">→</span></a>';
      return `<li class="aws-decision" data-practice-situation="${e(situation.id)}">
        <h3 id="${practiceAnchor(index)}"><span class="aws-decision-count">Situação ${index + 1} de ${total}</span> ${e(situation.situation)}</h3>
        <div class="aws-decision-options">${situation.options.map(({ participant, result, feedback }) => {
          const [mark, verdict] = verdicts[result];
          return `<details name="${e(`aws-compare-practice-${group.id}-${index + 1}`)}" data-practice-option="${e(participant.id)}">
            <summary class="aws-decision-choice">${awsIconTile(...comparisonIcon(participant), { size: 28 })}${optionName(participant)}</summary>
            <div class="aws-decision-feedback" data-result="${result}">
              <p class="aws-decision-verdict">${mark}<strong>${verdict}</strong></p>
              <p>${e(feedback)}</p>
              <p><strong>Pista decisiva:</strong> ${e(situation.clue)}</p>
              ${next}
            </div>
          </details>`;
        }).join("")}</div>
      </li>`;
    }).join("")}</ol>`);
}
