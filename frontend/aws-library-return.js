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
  if (!node.checkVisibility() || top < (parseFloat(scrollPaddingTop) || 0) ||
    bottom > innerHeight - (parseFloat(scrollPaddingBottom) || 0)) return false;
  // Uma barra fixa pode cobrir o alvo. Em links de várias linhas, teste a primeira linha de texto.
  const line = node.getClientRects()[0];
  return Boolean(line && node.contains(document.elementFromPoint(line.left + line.width / 2, line.top + line.height / 2)));
}

// Depois do popstate, o navegador ainda repõe a rolagem antiga: o ajuste vale no quadro seguinte, se a página ainda for a
// mesma. Com fragmento no endereço ou saída gravada pelo Guia, o navegador e o Guia movem o foco e a rolagem nesse mesmo
// quadro, e o ajuste se repete no próximo. Conteúdo que chega mais tarde pode refazê-lo.
let onContent = () => {};
function afterBrowserRestore(action, whenContentArrives = () => {}) {
  const { href } = location;
  const here = (run) => () => { if (location.href === href) run(); };
  onContent = here(whenContentArrives);
  requestAnimationFrame(() => {
    here(action)();
    if (location.hash || history.state?.guideReturn) requestAnimationFrame(here(action));
  });
}

// O controle que recebeu o foco por aqui e a altura dele. Vale até o estudante rolar a página ou mudar o foco.
let held = null;
function hold(node, top) {
  const done = focusLinkAt(node, top);
  held = done ? { node, top, y: scrollY } : null;
  return done;
}

const label = (node) => node.textContent.replace(/\s+/g, " ").trim();
// Um controle é o mesmo se leva ao mesmo destino ou tem o mesmo id; sem eles, se tem o mesmo texto.
const controlKey = (node) => node.dataset.awsLibraryPath ?? node.dataset.practiceRoute ?? node.getAttribute("href") ??
  (node.id || (node.name ? choiceKey(node) : label(node)));
const sameControls = ({ tag, key }) => [...document.querySelectorAll(`main ${tag}`)].filter((node) => controlKey(node) === key);

/** O controle do conteúdo que tem o foco, para reencontrá-lo se a página for redesenhada. O título não conta. */
export function focusedControl() {
  const node = document.activeElement;
  if (!node?.closest("main") || node.matches("main, main h1")) return null;
  const { top, bottom } = node.getBoundingClientRect();
  const control = { node, tag: node.localName, key: controlKey(node), text: label(node), visible: bottom > 0 && top < innerHeight, top };
  return { ...control, index: sameControls(control).filter((twin) => label(twin) === control.text).indexOf(node) };
}

/**
 * Um módulo de conteúdo terminou de carregar. Se ele redesenhou a página, o controle que tinha o foco o recebe de volta,
 * na mesma altura: é a escolha mais recente do estudante, e Enter não pode abrir outra página.
 */
export function returnContentArrived(control) {
  onContent();
  if (!control) return;
  if (control.node.isConnected) return holdFocusedControl();
  const now = document.activeElement;
  // Quem já levou o foco a outro lugar da página (o fragmento do endereço) tem prioridade.
  if (location.hash && !now?.matches("body, main")) return;
  const all = sameControls(control), same = all.filter((node) => label(node) === control.text);
  const node = same[Math.min(control.index, same.length - 1)] ?? all[0];
  if (control.visible) hold(node, control.top);
  else if (node !== now) node?.focus({ preventScroll: true });
}

/** Um bloco entrou na página sem redesenhá-la, como o de leitura concluída: o controle posto aqui não sai do lugar. */
export function holdFocusedControl() {
  if (held?.node === document.activeElement && Math.abs(held.y - scrollY) < 1 && !location.hash) hold(held.node, held.top);
}

// Só se sabe que foi Voltar comparando as posições no histórico; este aviso chega antes do popstate.
let wentBack = false;
globalThis.navigation?.addEventListener?.("currententrychange", ({ navigationType, from }) => {
  wentBack = navigationType === "traverse" && from.index > globalThis.navigation.currentEntry.index;
});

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
  // Quem chegou a uma seção do Guia pelo endereço e sai por ela volta ao resumo da seção, que o Guia abre e foca.
  const ownSection = location.hash && source?.closest(".cert-guide-section[id], .cert-guide-stage[id]")?.id === location.hash.slice(1);
  const selector = source && !ownSection && sourceSelector(source);
  // A mesma entrada reaproveita o número, para as idas e vindas não gastarem o limite. O Guia copia o estado para a
  // entrada de cada seção; o fragmento separa as duas.
  const { returnPoint, ...state } = history.state ?? {};
  if (guideReturns()) delete state.guideReturn;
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

// O Guia grava a própria volta (guideReturn). A de um link interno, se existe, é a mais recente, e sair por aqui a apaga.
// A de uma saída (com destination) é a mesma desta entrada: fica no histórico e vale quando esta memória já se perdeu.
const atGuideSection = () => location.hash.startsWith("#guia-");
const guideReturns = () => Boolean(history.state?.guideReturn && !history.state.guideReturn.destination);

/** Origem da entrada atual, se for da mesma conta, da mesma sessão e do mesmo endereço. */
export function currentReturnPoint({ owner, generation }) {
  const point = guideReturns() ? null : points.get(history.state?.returnPoint);
  if (!point || !owner || point.owner !== owner || point.generation !== generation || point.href !== location.href) return null;
  // No Guia, Avançar até uma seção leva ao resumo dela. Nas outras páginas, ao link usado, que está à vista.
  return atGuideSection() && !wentBack ? { ...point, source: null } : point;
}

/** Recompõe a página e devolve o foco à origem. Falso quando ela não está mais ali: quem chama leva o foco ao título. */
export function restoreReturnPoint({ source, open, views }) {
  for (const [key, details] of disclosures()) if (open.has(key)) details.open = open.get(key);
  for (const choice of viewChoices()) if (views.has(choiceKey(choice))) choice.checked = true;
  const focus = () => Boolean(source) && hold(document.querySelectorAll(`main ${source.selector}`)[source.index], source.top);
  const restored = focus();
  if (restored) afterBrowserRestore(focus);
  // A página mudou (um exame em andamento esvazia o desafio): ela recomeça pelo título, à vista.
  else if (source) afterBrowserRestore(() => document.activeElement?.closest("main h1")?.scrollIntoView({ block: "nearest", behavior: "instant" }));
  return restored;
}

/**
 * Sem origem para onde voltar, a leitura fica no lugar, e o foco do título escondido passa ao primeiro item à vista.
 * A página nunca rola por isso. Enquanto a página carrega, o foco espera no título: o conteúdo provisório ainda vai ser trocado. Só o título cede o foco.
 */
export function keepFocusInView(loading) {
  if (atGuideSection() || guideReturns()) return;
  const settle = () => {
    const title = document.activeElement?.closest("main h1");
    if (loading() || !title || inView(title)) return;
    const target = [...document.querySelectorAll("main :is(h2, h3, a[href], button)")].find(inView);
    // Um diagrama, um texto longo ou um cartão podem não caber na tela: o foco vai ao bloco do meio ou, num vão, ao
    // primeiro texto que aparece em parte. A página não rola.
    const block = target ?? document.elementFromPoint(innerWidth / 2, innerHeight / 2)?.closest("main :is(figure, section, article)") ??
      [...document.querySelectorAll("main :is(h2, h3, a[href], button, p, li)")].find((node) => {
        const { top, bottom } = node.getBoundingClientRect();
        return node.checkVisibility() && bottom > 0 && top < innerHeight;
      });
    if (block && block.tabIndex < 0) block.setAttribute("tabindex", "-1");
    if (target) hold(target, target.getBoundingClientRect().top);
    else block?.focus({ preventScroll: true });
  };
  afterBrowserRestore(settle, settle);
}
