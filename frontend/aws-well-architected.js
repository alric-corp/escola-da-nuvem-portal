import { e } from "./ui.js";
import { architectureFlow } from "./aws-visual-flows.js";
import { libraryRouteLink, officialLink } from "./pages/aws-library.js";
import { flashcardRoute } from "./aws-flashcards-navigation.js";
import { challengeForReference, challengePath } from "./aws-challenges-navigation.js";
import { awsLibraryCertifications } from "./data/aws-library/index.js";
import {
  wellArchitectedPillars, wellArchitectedPrinciples, wellArchitectedWaveAScenarios as cases,
} from "./data/aws-library/visual/well-architected-v2.js";

export const labTitle = "Laboratório de arquitetura";

function diagrams(architecture) {
  return [architecture, ...(architecture.continuations ?? [])].map(({ caption, nodes, steps }) => {
    const labels = nodes.map(({ label }) => label);
    const visual = { nodes: nodes.map(({ visual }) => visual) };
    return `<figure class="aws-library-foundation-flow">
      <figcaption>${e(caption)}</figcaption>${architectureFlow(steps, labels, visual)}
    </figure>`;
  }).join("");
}

function furtherStudy(refs) {
  const { id, services } = awsLibraryCertifications.find(({ id }) => id === "clf-c02");
  const links = services.filter(({ slug }) => refs.includes(`s:${slug}`))
    .map(({ slug, name }) => libraryRouteLink(`${id}/${slug}`, name));
  const challenge = challengeForReference("f:well-architected");
  links.push(libraryRouteLink(flashcardRoute(id, refs), "Flashcards relacionados"));
  if (challenge) links.push(libraryRouteLink(challengePath(challenge.id), challenge.title));
  return `<ul class="aws-library-source-links">${links.map((link) => `<li>${link}</li>`).join("")}</ul>`;
}

export function architectureLab(guard) {
  return `<p>Leia o requisito, percorra a arquitetura e escolha uma mudança. Depois de verificar, compare os efeitos de cada opção com o desenho revisado.</p>
    <div class="wa-lab">${cases.map(({ id, title, requirement, premises, beforeArchitecture, options }, index) =>
      `<details data-wa-case="${e(id)}"${index === 0 ? " open" : ""}>
        <summary><span>${String(index + 1).padStart(2, "0")}</span>${e(title)}</summary>
        <div class="wa-content">
          <p>${e(requirement)}</p>${premises.map((text) => `<p>${e(text)}</p>`).join("")}
          <div data-wa-before><h3>Arquitetura inicial</h3>${diagrams(beforeArchitecture)}</div>
          <fieldset>
            <legend>Qual mudança atende ao requisito?</legend>
            <div class="aws-decision-options">${options.map(({ label }, i) =>
              `<label><input type="radio" name="wa-${e(id)}" value="${i}"><span>${e(label)}</span></label>`).join("")}</div>
          </fieldset>
          <div${guard}>
            <button type="button" class="button secondary" data-aws-decision-check="${e(id)}">Verificar decisão</button>
            <p role="status" aria-atomic="true" data-wa-feedback></p>
            <div data-wa-review></div>
          </div>
        </div>
      </details>`).join("")}</div>`;
}

function review(item, selected) {
  const { primaryPillars, secondaryEffects, principles, options, tradeoff, sources, afterArchitecture } = item;
  const pillar = primaryPillars.map((id) => wellArchitectedPillars[id].portuguese).join(" e ");
  return `<div data-wa-after>
    <h3>${e(pillar)}</h3>
    <p>${e(secondaryEffects)}</p>
    <h4>Consequências das alternativas</h4>
    <ul class="wa-effects" role="list">${options.map((option) => {
      const accepted = item.accepted.includes(option.id);
      return `<li${accepted ? " data-wa-accepted" : ""}>
      <strong>${accepted ? "Atende" : "Não atende"}${option === selected ? " · Sua escolha" : ""}</strong>
      <p><b>${e(option.label)}</b></p><p>${e(option.feedback)}</p>
    </li>`;
    }).join("")}</ul>
    ${afterArchitecture ? `<h3>Arquitetura revisada</h3>${diagrams(afterArchitecture)}
      <p><b>Como verificar</b> · ${e(afterArchitecture.verification)}</p>` : ""}
    <h4>Princípios aplicados</h4>
    <ul class="wa-principles" role="list">${principles.map((code) => {
      const { portuguese, english, editorial } = wellArchitectedPrinciples[code];
      return `<li>
      <b>${e(portuguese)}</b>${editorial ? " (tradução editorial)" : ""}<br><span lang="en">${e(english)}</span>
      ${item.applications?.[code] ? `<p>${e(item.applications[code])}</p>` : ""}
    </li>`;
    }).join("")}</ul>
    ${tradeoff ? `<h4>Limites e compromissos</h4><p>${e(tradeoff)}</p>` : ""}
    <h4>Continue o estudo</h4>${furtherStudy(item.relatedRefs)}
    <ul class="aws-library-source-links">${sources.map((ref) => `<li>${officialLink(ref)}</li>`).join("")}</ul>
  </div>`;
}

export function checkLabDecision(button) {
  const card = button.closest("[data-wa-case]");
  if (!card || button.parentElement.hidden) return;
  const item = cases.find(({ id }) => id === card.dataset.waCase);
  const selected = item.options[card.querySelector("input:checked")?.value];
  const status = card.querySelector("[data-wa-feedback]");
  const result = card.querySelector("[data-wa-review]");
  if (!status.textContent) {
    card.addEventListener("change", () => {
      status.textContent = "";
      result.replaceChildren();
    }, { once: true });
  }
  const verdict = selected ? (item.accepted.includes(selected.id) ? "Correto." : "Ainda não.") : "Escolha uma mudança antes de verificar.";
  status.textContent = status.textContent === verdict ? verdict + "\u00a0" : verdict;
  if (selected) result.innerHTML = review(item, selected);
}
