import { e } from "./ui.js";
import { architectureFlow } from "./aws-visual-flows.js";
import { comparisonTable, libraryRouteLink, officialLink } from "./pages/aws-library.js";
import { flashcardRoute } from "./aws-flashcards-navigation.js";
import { challengeForReference, challengePath } from "./aws-challenges-navigation.js";
import { comparisonPath, comparisonReference, getComparison } from "./aws-comparisons/index.js";
import {
  wellArchitectedPillars, wellArchitectedPrinciples, wellArchitectedScenarios as cases,
} from "./data/aws-library/visual/well-architected-v2.js";

export const labTitle = "Laboratório de arquitetura";

// O índice da Biblioteca abre o <details> de destino e move o foco para o resumo.
const caseLink = (id, label) =>
  `<a class="text-link" href="#wa-${e(id)}" data-aws-library-section="wa-${e(id)}">${e(label)}</a>`;

const segments = (architecture) => [architecture, ...(architecture.continuations ?? [])];

function diagrams(architecture) {
  return segments(architecture).map(({ caption, nodes, steps }) => {
    const labels = nodes.map(({ label }) => label);
    const visual = { nodes: nodes.map(({ visual }) => visual) };
    return `<figure class="aws-library-foundation-flow">
      <figcaption>${e(caption)}</figcaption>${architectureFlow(steps, labels, visual)}
    </figure>`;
  }).join("");
}

function furtherStudy(refs) {
  const links = refs.filter((ref) => ref !== "f:well-architected").map((ref) => {
    const [kind, slug] = ref.split(":");
    if (kind === "c") {
      const group = getComparison(slug);
      return libraryRouteLink(comparisonPath(group), `Comparar ${group.title}`);
    }
    const { path, title } = comparisonReference([kind === "s" ? "service" : "fundamental", slug]);
    return libraryRouteLink(path, title);
  });
  const challenge = challengeForReference("f:well-architected");
  links.push(libraryRouteLink(flashcardRoute("clf-c02", refs), "Flashcards relacionados"));
  if (challenge) links.push(libraryRouteLink(challengePath(challenge.id), challenge.title));
  return `<ul class="aws-library-source-links">${links.map((link) => `<li>${link}</li>`).join("")}</ul>`;
}

export function architectureLab(guard) {
  return `<p>Qual resultado a empresa precisa alcançar? Siga o fluxo e escolha uma mudança. Depois de verificar, compare os efeitos de cada opção.</p>
    <nav class="wa-jumps" aria-label="Grupos do laboratório">
      ${caseLink("A01", "A · Operação e proteção")}
      ${caseLink("B01", "B · Uso de recursos")}
      ${caseLink("C01", "C · Decisões entre pilares")}
    </nav>
    <div class="wa-lab">${cases.map(({ id, title, requirement, premises, beforeArchitecture, options, pilot }, index) =>
      `<details data-wa-case="${e(id)}" name="wa-laboratorio"${index === 0 ? " open" : ""}>
        <summary id="wa-${e(id)}"><span>${e(id)}</span>${e(title)}</summary>
        <div class="wa-content">
          <p>${e(requirement)}</p>${premises.map((text) => `<p>${e(text)}</p>`).join("")}
          <div data-wa-before><h3>Arquitetura inicial</h3>${diagrams(beforeArchitecture)}</div>
          ${pilot ? comparisonTable({ caption: "Resultados do piloto", headers: pilot.columns, rows: pilot.rows }) : ""}
          <fieldset>
            <legend>${id === "C12" ? "Escolha uma alternativa que atenda aos dois limites. Pode haver mais de uma."
              : "Qual mudança atende ao requisito?"}</legend>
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
  const pillars = primaryPillars.map((id) => wellArchitectedPillars[id]);
  const next = cases[cases.indexOf(item) + 1];
  const sameArchitecture = cases.filter((other) => other !== item && other.beforeArchitecture === item.beforeArchitecture);
  return `<div data-wa-after>
    <div class="wa-outcome">
      <h3>${e(pillars.map((p) => p.portuguese).join(" e "))}</h3>
      <span lang="en">${e(pillars.map((p) => p.english).join(" and "))}</span>
      <p>${e(secondaryEffects)}</p>
    </div>
    <h4>Consequências das alternativas</h4>
    <ul class="wa-effects" role="list">${options.map((option) => {
      const accepted = item.accepted.includes(option.id);
      return `<li${accepted ? " data-wa-accepted" : ""}>
      <strong>${accepted ? "Atende" : "Não atende"}${option === selected ? " · Sua escolha" : ""}</strong>
      <p><b>${e(option.label)}</b></p><p>${e(option.feedback)}</p>
    </li>`;
    }).join("")}</ul>
    ${afterArchitecture ? `<h3>Arquitetura revisada</h3>
      <div class="wa-original"><b>Antes</b>${segments(item.beforeArchitecture).map(({ summary }) => `<p>${e(summary)}</p>`).join("")}</div>
      ${diagrams(afterArchitecture)}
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
    ${sameArchitecture.length ? `<h4>Mesma arquitetura, outro requisito</h4>
      <p>Compare o que precisa ser medido nos outros casos do acervo. A mesma mudança ainda faria sentido?</p>
      <div class="wa-jumps">${sameArchitecture.map(({ id, title }) => caseLink(id, `${id} · ${title}`)).join("")}</div>` : ""}
    <h4>Continue o estudo</h4>${furtherStudy(item.relatedRefs)}
    <ul class="aws-library-source-links">${sources.map((ref) => `<li>${officialLink(ref)}</li>`).join("")}</ul>
    ${next ? `<div class="wa-jumps">${caseLink(next.id, `Próximo caso · ${next.id} · ${next.title}`)}</div>` : ""}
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
