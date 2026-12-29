import { focusLinkAt } from "./aws-flashcards-navigation.js";

// Volta pelo navegador (#164): cada entrada do histórico guarda o link ou botão usado, a posição dele na tela, os
// blocos abertos e o desafio em andamento. Fica só na memória desta aba; o histórico recebe apenas o número da entrada.
const kept = 20;
const points = new Map();
let last = 0;

const sourceSelector = ({ id, dataset: { awsLibraryPath, practiceRoute } }) =>
  awsLibraryPath !== undefined ? `a[data-aws-library-path="${CSS.escape(awsLibraryPath)}"]` :
  practiceRoute !== undefined ? `a[data-practice-route="${CSS.escape(practiceRoute)}"]` : `button[id="${CSS.escape(id)}"]`;

// Um bloco recolhível é reconhecido pelo id ou pelo título; o número separa os de mesmo título.
function disclosures() {
  const seen = new Map();
  return [...document.querySelectorAll("main details")].map((details) => {
    const name = details.id || details.querySelector(":scope > summary")?.textContent.replace(/\s+/g, " ").trim() || "";
    const index = seen.get(name) || 0;
    seen.set(name, index + 1);
    return [`${index}:${name}`, details];
  });
}

/** Outra conta ou outra sessão não herda nada: descarta o que não é da identidade atual. */
export function dropReturnPoints({ owner, generation }) {
  for (const [id, point] of points) if (point.owner !== owner || point.generation !== generation) points.delete(id);
}

/** Guarda a origem na entrada atual do histórico, antes de o portal abrir a próxima página. */
export function keepReturnPoint(link, { owner, generation }) {
  if (!owner) return;
  // Sem link, a saída foi por um botão da página, que ainda tem o foco.
  const source = (link ?? document.activeElement)?.closest("main a, main button");
  const selector = source && sourceSelector(source);
  const id = `${performance.timeOrigin}-${++last}`;
  points.set(id, {
    owner, generation, href: location.href,
    source: selector ? { selector, index: [...document.querySelectorAll(`main ${selector}`)].indexOf(source), top: source.getBoundingClientRect().top } : null,
    open: new Map(disclosures().map(([key, { open }]) => [key, open])),
    challenge: document.querySelector("[data-challenge-root]"),
  });
  if (points.size > kept) points.delete(points.keys().next().value);
  history.replaceState({ ...history.state, returnPoint: id }, "", location.href);
}

/** Origem da entrada atual, se for da mesma conta, da mesma sessão e do mesmo endereço. */
export function currentReturnPoint({ owner, generation }) {
  const point = points.get(history.state?.returnPoint);
  return point && owner && point.owner === owner && point.generation === generation && point.href === location.href ? point : null;
}

/** Reabre os blocos e devolve o foco à origem. Falso quando ela não está mais na página: quem chama leva o foco ao título. */
export function restoreReturnPoint({ source, open, href }) {
  for (const [key, details] of disclosures()) if (open.has(key)) details.open = open.get(key);
  const focus = () => Boolean(source) && focusLinkAt(document.querySelectorAll(`main ${source.selector}`)[source.index], source.top);
  const restored = focus();
  // Depois do popstate, o navegador ainda leva o foco ao alvo do fragmento e repõe a rolagem antiga, que esconderia o título.
  const settle = restored ? location.hash && focus :
    source && (() => document.activeElement?.closest("main h1")?.scrollIntoView({ block: "nearest", behavior: "instant" }));
  if (settle) requestAnimationFrame(() => { if (location.href === href) settle(); });
  return restored;
}
