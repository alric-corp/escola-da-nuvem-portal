// Exploração dos métodos de criptografia do Amazon S3 no fundamento f:criptografia (#108).
// O seletor usa rádios nativos e não depende de JavaScript: o CSS mostra só o painel do método escolhido
// (aws-visual.css, bloco "#108"). Sem suporte a :has(), os cinco painéis aparecem em sequência, sem perda de conteúdo.
import { architectureFlow, flowIcon } from "./aws-visual-flows.js";
import { comparisonTable } from "./pages/aws-library.js";
import {
  encryptionLayers, encryptionLevels, encryptionMethods, encryptionResponsibilities,
} from "./data/aws-library/visual/encryption-methods.js";
import { e } from "./ui.js";

export const encryptionExplorerTitle = "Explore os métodos";
const defaultMethod = "sse-s3";
const label = (method) => `<span lang="en">${e(method.label)}</span>`;
// Mesmo percurso com ícones dos fundamentos; o contêiner aplica a disposição horizontal quando há largura.
const flow = (steps, nodes, visual) =>
  `<div class="aws-crypto-flow aws-library-architecture-flow">${architectureFlow(steps, nodes, { nodes: visual })}</div>`;
// Texto corrido: os nomes dos métodos e de AES-256 não quebram no hífen, e a condição aws:SecureTransport pode quebrar
// depois dos dois-pontos. Assim, a 320 px com texto a 200%, nenhum termo técnico fica partido entre linhas.
const terms = /\b(?:DSSE-KMS|SSE-KMS|SSE-S3|SSE-C|AES-256)\b/g;
const prose = (text) => e(text).replace(terms, (term) => `<span class="aws-crypto-term">${term}</span>`)
  .replace("aws:SecureTransport", "aws:<wbr>SecureTransport");
const plural = (count) => (count === 1 ? "1 camada" : `${count} camadas`);

function layer({ label: title, nodes, visual, text }, id) {
  return `<div class="aws-crypto-layer" data-layer="${id}">
    <h3>${e(title)}</h3>
    ${flow([], nodes, visual)}
    <p>${prose(text)}</p>
  </div>`;
}

function layers() {
  return `<figure class="aws-crypto-layers">
    <figcaption>${e(encryptionLayers.title)}</figcaption>
    ${layer(encryptionLayers.transit, "transit")}
    ${layer(encryptionLayers.rest, "rest")}
    <ul class="aws-crypto-notes">${encryptionLayers.notes.map((note) => `<li>${prose(note)}</li>`).join("")}</ul>
  </figure>`;
}

function picker() {
  return `<fieldset class="aws-crypto-picker">
    <legend>Escolha um método para ver o percurso do objeto e quem controla a chave</legend>
    <div class="aws-crypto-options">${encryptionMethods.map((method) => `<label>
      <input type="radio" name="aws-crypto-method" value="${e(method.id)}"${method.id === defaultMethod ? " checked" : ""}>
      ${label(method)}</label>`).join("")}</div>
  </fieldset>`;
}

// Serviço de chaves fora do percurso do objeto: aparece ao lado do destino, ligado pela chave, não por uma seta do objeto.
function keyService(service) {
  if (!service) return "";
  return `<aside class="aws-crypto-key" aria-label="Fora do percurso do objeto: ${e(service.label)}">
    <span class="aws-crypto-key-icon" aria-hidden="true">${flowIcon(service.visual, 32)}</span>
    <p><strong>${e(service.label)}</strong> <span class="aws-crypto-key-tag">fora do percurso do objeto</span><br>${prose(service.text)}</p>
  </aside>`;
}

function panel(method) {
  const id = `aws-crypto-${method.id}`;
  const fields = [
    ["Onde cifra", method.where], ["Quem cifra", method.encrypts], ["Chave", method.key],
    ["Camadas nos dados", method.layersText],
  ];
  return `<section class="aws-crypto-panel" data-method="${e(method.id)}" aria-labelledby="${id}">
    <h3 id="${id}">${label(method)} <span class="aws-crypto-name">${e(method.name)}</span></h3>
    <p class="aws-crypto-level" data-level="${e(method.level)}">${e(encryptionLevels[method.level])}</p>
    ${flow(method.steps, method.nodes, method.visual)}
    ${keyService(method.keyService)}
    <p class="aws-crypto-count" data-layers="${method.layers}">
      <span class="aws-crypto-stack" aria-hidden="true">${"<span></span>".repeat(method.layers)}</span>
      <span>${e(plural(method.layers))} de criptografia aplicada${method.layers === 1 ? "" : "s"} por este método</span>
    </p>
    <dl class="aws-crypto-fields">${fields.map(([term, value]) => `<div><dt>${e(term)}</dt><dd>${prose(value)}</dd></div>`).join("")}</dl>
    ${method.note ? `<p class="aws-crypto-note">${prose(method.note)}</p>` : ""}
  </section>`;
}

function comparison() {
  return `<details class="aws-library-deepen aws-crypto-compare">
    <summary>Aprofundar: compare os cinco métodos</summary>
    ${comparisonTable({
      caption: "Métodos de criptografia do Amazon S3 lado a lado",
      headers: ["Método", "Onde cifra", "Controle da chave", "Auditoria", "Complexidade e custo", "Quando usar", "Na prova"],
      rows: encryptionMethods.map((method) => [
        method.label, method.where, method.key, method.audit, method.effort, method.useCase, encryptionLevels[method.level],
      ]),
    })}
  </details>`;
}

export function encryptionExplorer() {
  return `<div class="aws-crypto">
    ${layers()}
    <div class="aws-crypto-methods">${picker()}<div class="aws-crypto-panels">${encryptionMethods.map(panel).join("")}</div></div>
    <h3 class="aws-crypto-responsibilities-title">Quem responde por dados e chaves</h3>
    <ul class="aws-crypto-responsibilities">${encryptionResponsibilities.map((item) => `<li>${prose(item)}</li>`).join("")}</ul>
    ${comparison()}
  </div>`;
}
