import { e } from "../ui.js";
import { section } from "../pages/aws-library.js";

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
