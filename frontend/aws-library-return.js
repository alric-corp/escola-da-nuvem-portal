import { focusLinkAt } from "./aws-flashcards-navigation.js";

// Volta pelo navegador (#164): cada entrada do histórico guarda o link ou botão usado, a posição dele na tela, os blocos
// abertos, o que estava escolhido para ver e o desafio em andamento. Fica só na memória desta aba; o histórico recebe
// apenas o número da entrada.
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

// Escolhas que só mudam o que aparece, por CSS: dimensão do Comparador, etapa do diagrama e exemplos do S3. Respostas
// de exercícios ficam de fora.
const viewChoices = () => document.querySelectorAll("main :is([data-dimension-choice], [data-diagram-step], .s3-options input)");
const choiceKey = ({ name, value }) => `${name}=${value}`;

function inView(node) {
  const { top, bottom } = node.getBoundingClientRect();
  const { scrollPaddingTop, scrollPaddingBottom } = getComputedStyle(document.documentElement);
  return node.checkVisibility() && top >= (parseFloat(scrollPaddingTop) || 0) &&
    bottom <= innerHeight - (parseFloat(scrollPaddingBottom) || 0);
}

// Quando o redesenho troca o elemento com foco, o navegador o devolve ao corpo da página, e o portal, às vezes, ao <main>.
const focusLost = () => !document.activeElement || document.activeElement.matches("body, main");

// Depois do popstate, o navegador ainda repõe a rolagem antiga: o ajuste vale no quadro seguinte, se a página ainda for a
// mesma. Com fragmento no endereço, o navegador e o Guia levam o foco ao alvo nesse mesmo quadro, e o ajuste se repete
// no próximo. Conteúdo que chega mais tarde pode refazê-lo.
let onContent = () => {};
function afterBrowserRestore(action, whenContentArrives = () => {}) {
  const { href } = location;
  const here = (run) => () => { if (location.href === href) run(); };
  onContent = here(whenContentArrives);
  requestAnimationFrame(() => {
    here(action)();
    if (location.hash) requestAnimationFrame(here(action));
  });
}

/** Um módulo de conteúdo terminou de carregar e pode ter redesenhado a página. */
export function returnContentArrived() {
  onContent();
}

// Sair da página atual descarta as entradas que estavam à frente e refaz o registro desta: só valem os das anteriores.
function keepEarlierEntries() {
  const { navigation } = window;
  if (!navigation?.currentEntry) return;
  const earlier = new Set(navigation.entries().slice(0, navigation.currentEntry.index).map(({ key }) => key));
  for (const [id, { entry }] of points) if (!earlier.has(entry)) points.delete(id);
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
  // A mesma entrada reaproveita o número, para as idas e vindas não gastarem o limite. O Guia copia o estado para a
  // entrada de cada seção; o fragmento separa as duas.
  const { returnPoint, guideReturn, ...state } = history.state ?? {};
  const same = points.has(returnPoint) && new URL(points.get(returnPoint).href).hash === location.hash;
  const id = same ? returnPoint : `${performance.timeOrigin}-${++last}`;
  points.delete(id);
  keepEarlierEntries();
  points.set(id, {
    owner, generation, href: location.href, entry: window.navigation?.currentEntry?.key,
    source: selector ? { selector, index: [...document.querySelectorAll(`main ${selector}`)].indexOf(source), top: source.getBoundingClientRect().top } : null,
    open: new Map(disclosures().map(([key, { open }]) => [key, open])),
    views: new Set([...viewChoices()].filter(({ checked }) => checked).map(choiceKey)),
    challenge: document.querySelector("[data-challenge-root]"),
  });
  if (points.size > kept) points.delete(points.keys().next().value);
  history.replaceState({ ...state, returnPoint: id }, "", location.href);
}

// Um link interno do Guia grava a própria volta (guideReturn). Sair por aqui a apaga; se ela existe, é a mais recente.
const guideReturns = () => Boolean(history.state?.guideReturn);

/** Origem da entrada atual, se for da mesma conta, da mesma sessão e do mesmo endereço. */
export function currentReturnPoint({ owner, generation }) {
  const point = guideReturns() ? null : points.get(history.state?.returnPoint);
  return point && owner && point.owner === owner && point.generation === generation && point.href === location.href ? point : null;
}

/** Recompõe a página e devolve o foco à origem. Falso quando ela não está mais ali: quem chama leva o foco ao título. */
export function restoreReturnPoint({ source, open, views }) {
  for (const [key, details] of disclosures()) if (open.has(key)) details.open = open.get(key);
  for (const choice of viewChoices()) if (views.has(choiceKey(choice))) choice.checked = true;
  let link;
  const focus = () => {
    link = source && document.querySelectorAll(`main ${source.selector}`)[source.index];
    return Boolean(link) && focusLinkAt(link, source.top);
  };
  const restored = focus();
  if (restored) afterBrowserRestore(focus, () => { if (!link?.isConnected && focusLost()) focus(); });
  // A página mudou (um exame em andamento esvazia o desafio): ela recomeça pelo título, à vista.
  else if (source) afterBrowserRestore(() => document.activeElement?.closest("main h1")?.scrollIntoView({ block: "nearest", behavior: "instant" }));
  return restored;
}

/**
 * Sem origem para onde voltar, a leitura fica no lugar, e o foco do título escondido passa ao primeiro item à vista.
 * Enquanto a página carrega, o foco espera no título: o conteúdo provisório ainda vai ser trocado.
 */
export function keepFocusInView(loading) {
  if (location.hash || guideReturns()) return;
  const settle = () => {
    const title = document.activeElement?.closest("main h1");
    if (loading() || !(title ? !inView(title) : focusLost())) return;
    const target = [...document.querySelectorAll("main :is(h2, h3, a[href], button)")].find(inView);
    if (!target) return title?.scrollIntoView({ block: "nearest", behavior: "instant" });
    if (target.matches("h2, h3")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  };
  afterBrowserRestore(settle, settle);
}
