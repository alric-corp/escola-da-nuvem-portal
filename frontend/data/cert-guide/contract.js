// Guia da certificação CLF-C02 (#168): contrato v0 dos módulos de conteúdo (#169, #170, #171) e validador puro.
// Um módulo é um objeto de dados, sem HTML, funções, DOM, rede ou armazenamento. O validador devolve a lista de
// problemas (vazia quando o módulo cumpre o contrato); o integrador recusa o módulo se a lista não estiver vazia.
//
// Módulo: { id, version, certification: "clf-c02", title, summary, lastReviewed, sources[], sections[], interactions[] }
// - sources[]: ids de guideSources (sources.js) ou { id, label, url, reviewedAt } com URL https de um domínio oficial.
// - sections[]: { id, title, icon, disclosure: "open" | "collapsed", blocks[] }.
// - blocks: text, list, steps, comparison, callout (com title opcional), link e interaction (posiciona uma interação).
// - link: um único alvo, entre source (fonte oficial do módulo), section ("módulo/seção" do guia) e destination (área do
//   portal, de guideDestinations; o integrador resolve a rota canônica CLF-C02, sem URL escrita no módulo).
// - interactions[]: checklist (sem gravação; cada item é obrigatório, recomendado ou a confirmar na fonte oficial) e
//   quiz (múltipla escolha: 4 opções, 1 correta; múltipla resposta: 5 ou mais opções, 2 ou mais corretas; feedback por
//   opção, mostrado só depois da confirmação).
// - Fatos canônicos não se repetem: o texto cita {fact:<id>} ou {domain:<id>}, resolvidos por resolveFacts.
// - Ícones: nomes do catálogo existente, "ui:<nome>" (ui.js) ou "pictogram:<nome>" (aws-visual-pictograms.js).
import { pictogramNames } from "../../aws-visual-pictograms.js";
import { guideDomains, guideFactById } from "./facts.js";
import { guideSourceById, guideSources } from "./sources.js";

export const guideContractVersion = "0.3.0";
export const guideCertification = "clf-c02";

// Ícones de ui.js (o teste confere esta lista com o arquivo, que não pode ser importado fora do navegador).
export const guideUiIcons = Object.freeze(["grid", "book", "library", "clock", "upload", "users", "arrow", "bulb", "globe",
  "flag", "external", "check", "network", "out", "message", "inbox"]);
export const guideIcons = Object.freeze([...guideUiIcons.map((name) => `ui:${name}`), ...pictogramNames.map((name) => `pictogram:${name}`)]);

export const officialHosts = Object.freeze(["aws.amazon.com", "docs.aws.amazon.com", "skillbuilder.aws", "www.aws.training",
  "home.pearsonvue.com", "www.pearsonvue.com", "www.credly.com", "info.credly.com"]);

// Áreas do portal que um módulo pode indicar. A rota é a canônica de cada área para o CLF-C02; o Guia do curso não tem
// URL própria e abre pela tela do portal, opcionalmente na seção indicada por anchor.
export const guideDestinations = Object.freeze({
  library: Object.freeze({ label: "Biblioteca AWS", query: Object.freeze({ biblioteca: "clf-c02" }) }),
  tasks: Object.freeze({ label: "Tarefas do CLF-C02 na Biblioteca", query: Object.freeze({ biblioteca: "clf-c02/tarefas" }) }),
  journey: Object.freeze({ label: "Minha jornada de estudos", query: Object.freeze({ jornada: "clf-c02" }) }),
  practice: Object.freeze({ label: "Simulados AWS", query: Object.freeze({ simulados: "clf-c02" }) }),
  "course-guide": Object.freeze({ label: "Guia do curso", view: "course-guide", anchors: Object.freeze(["cg-voucher"]) }),
});

// Módulos de conteúdo e a issue de cada um. Os links "módulo/seção" só podem apontar para estes módulos. stage é a etapa
// que recebe uma seção que o roteiro (guideStages) ainda não lista, para nenhum conteúdo sumir da página.
export const guideModuleRegistry = Object.freeze([
  Object.freeze({ id: "exam", issue: 169, stage: "entender" }),
  Object.freeze({ id: "scheduling", issue: 170, stage: "agendar" }),
  Object.freeze({ id: "policies", issue: 171, stage: "depois" }),
]);

// Roteiro de preparação: a página é lida por etapa do estudante, não por módulo. Cada etapa lista, na ordem de leitura,
// as seções ("módulo/seção") que continuam pertencendo aos módulos. when: antes, durante ou depois da prova.
const stage = (id, when, short, title, summary, sections) => Object.freeze({ id, when, short, title, summary, sections: Object.freeze(sections) });
export const guideStages = Object.freeze([
  stage("entender", "antes", "Entender", "Entender o exame", "Formato, domínios, tipos de questão, nota e diferença para os simulados.",
    ["exam/visao-geral", "exam/dominios", "exam/formatos", "exam/pontuacao"]),
  stage("agendar", "antes", "Agendar", "Agendar a prova", "Conta, modalidade, voucher, idioma, data e horário e remarcação.",
    ["scheduling/agendamento", "scheduling/modalidades", "scheduling/voucher", "scheduling/idioma-e-acomodacoes",
      "scheduling/data-e-horario", "policies/cancelamento-e-reagendamento"]),
  stage("preparar", "antes", "Preparar", "Preparar-se", "Checklist, teste do sistema, documentos e organização do dia.",
    ["scheduling/preparo-onvue", "scheduling/documentacao-e-idiomas", "scheduling/dia-da-prova"]),
  stage("realizar", "durante", "Fazer a prova", "Fazer a prova", "Check-in, regras, tempo e o que fazer se algo der errado.",
    ["scheduling/check-in-onvue", "scheduling/durante-a-prova", "exam/estrategia", "scheduling/dificuldades"]),
  stage("depois", "depois", "Depois", "Depois da prova", "Resultado, certificado, badge, nova tentativa e renovação.",
    ["policies/resultado", "policies/resultado-aprovado", "policies/resultado-nao-aprovado", "policies/recertificacao",
      "policies/perguntas-frequentes"]),
]);

// Dúvidas frequentes: atalhos do topo da página para a seção que responde cada uma.
export const guideQuickAnswers = Object.freeze([
  ["Voucher", "scheduling/voucher"],
  ["Como agendar", "scheduling/agendamento"],
  ["Data e horário", "scheduling/data-e-horario"],
  ["Documentos", "scheduling/documentacao-e-idiomas"],
  ["Requisitos da prova online", "scheduling/preparo-onvue"],
  ["Check-in", "scheduling/check-in-onvue"],
  ["Remarcar ou cancelar", "policies/cancelamento-e-reagendamento"],
  ["Resultado", "policies/resultado"],
  ["Passei: e agora?", "policies/resultado-aprovado"],
  ["Não passei: e agora?", "policies/resultado-nao-aprovado"],
].map(([label, section]) => Object.freeze({ label, section })));

export const blockTypes = Object.freeze(["text", "list", "steps", "comparison", "callout", "link", "interaction"]);
export const interactionTypes = Object.freeze(["checklist", "quiz"]);
export const checklistLevels = Object.freeze(["required", "recommended", "confirm"]);
const calloutTones = ["info", "warning", "note"];
const disclosures = ["open", "collapsed"];

const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const date = /^\d{4}-\d{2}-\d{2}$/;
const semver = /^\d+\.\d+\.\d+$/;
const markup = /<\/?[a-z!][^>]*>|&[a-z]+;|&#\d+;/i;
const token = /\{(fact|domain):([^}]+)\}/g;
// Números canônicos escritos por extenso no texto, em vez de citados pelo id. "700 = 70%" nunca aparece.
const literalFacts = [
  [/\b90\s*min/i, "duration"], [/\b65\s*quest/i, "questions"], [/\b50\s*(?:questões\s*)?pontuad/i, "scored"],
  [/\b15\s*(?:questões\s*)?não\s*pontuad/i, "unscored"], [/\b700\b/, "passing"], [/\b1\.?000\b/, "scale"],
  [/(?:USD|US\$)\s*100\b|\b100\s*(?:USD|dólares)/i, "price"], [/\b3\s*anos\b/i, "validity-years"],
  [/\b(?:24|30|34|12)\s*%/, "domain"], [/\b70\s*%/, "70%"],
];

// Data de calendário real: 2027-02-30 é recusada (Date normalizaria para 2 de março).
const isDate = (value) => typeof value === "string" && date.test(value) &&
  !Number.isNaN(Date.parse(`${value}T00:00:00Z`)) && new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) === value;
const nonEmpty = (value) => typeof value === "string" && value.trim().length > 0;

function officialUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && officialHosts.includes(url.hostname) && !url.username && !url.password;
  } catch {
    return false;
  }
}

/** Troca {fact:id} pelo texto canônico e {domain:id} por "Título (peso%)". Token desconhecido fica como está. */
export function resolveFacts(text) {
  return text.replace(token, (whole, kind, id) => {
    if (kind === "fact") return guideFactById(id)?.text ?? whole;
    const domain = guideDomains.find((item) => item.id === id);
    return domain ? `${domain.title} (${domain.weight}%)` : whole;
  });
}

// Percorre todo o módulo: nenhuma função, nenhum valor fora de JSON e nenhum HTML em texto.
function walk(value, path, problems, visit) {
  if (typeof value === "function") return problems.push(`${path}: função não é permitida`);
  if (typeof value === "string") return visit(value, path);
  if (value === null || typeof value === "boolean") return;
  if (typeof value === "number") return Number.isFinite(value) || problems.push(`${path}: número inválido`);
  if (Array.isArray(value)) return value.forEach((item, index) => walk(item, `${path}[${index}]`, problems, visit));
  if (typeof value === "object") {
    if (Object.getPrototypeOf(value) !== Object.prototype) return problems.push(`${path}: só objetos simples`);
    return Object.entries(value).forEach(([key, item]) => walk(item, `${path}.${key}`, problems, visit));
  }
  problems.push(`${path}: tipo ${typeof value} não é permitido`);
}

function checkText(text, path, problems) {
  if (markup.test(text)) problems.push(`${path}: HTML não é permitido`);
  // Token malformado ({fact:}, {domain: 1}, "{fact:x" sem fechar) não seria resolvido e apareceria cru na página.
  const loose = text.replace(token, "");
  if (/\{\s*(?:fact|domain)\s*:/.test(loose)) problems.push(`${path}: token {fact:…}/{domain:…} malformado`);
  for (const [, kind, id] of text.matchAll(token)) {
    if (!/^[a-z0-9-]+$/.test(id)) { problems.push(`${path}: {${kind}:${id}} malformado`); continue; }
    const known = kind === "fact" ? guideFactById(id) : guideDomains.some((item) => item.id === id);
    if (!known) problems.push(`${path}: {${kind}:${id}} não existe`);
  }
  if (path.endsWith(".url")) return;
  const plain = text.replace(token, "");
  for (const [pattern, id] of literalFacts) {
    if (pattern.test(plain)) problems.push(`${path}: número canônico escrito no texto (${id}); use {fact:…} ou {domain:…}`);
  }
}

function checkBlock(block, path, problems, ids) {
  if (!blockTypes.includes(block?.type)) return problems.push(`${path}: tipo de bloco inválido (${block?.type})`);
  const need = (field, ok, message) => ok || problems.push(`${path}.${field}: ${message}`);
  switch (block.type) {
    case "text": need("text", nonEmpty(block.text), "texto obrigatório"); break;
    case "list": need("items", Array.isArray(block.items) && block.items.length > 0 && block.items.every(nonEmpty), "lista de textos"); break;
    case "steps":
      need("items", Array.isArray(block.items) && block.items.length > 1 && block.items.every((step) =>
        nonEmpty(step?.title) && nonEmpty(step?.text) && (step.icon === undefined || guideIcons.includes(step.icon))), "dois ou mais passos com título, texto e ícone do catálogo");
      break;
    case "comparison": {
      const columns = Array.isArray(block.columns) ? block.columns : [];
      const columnIds = columns.map((column) => column?.id);
      need("columns", columns.length >= 2 && columns.every((column) => typeof column?.id === "string" && slug.test(column.id) && nonEmpty(column.title) &&
        (column.icon === undefined || guideIcons.includes(column.icon))), "duas ou mais colunas com id, título e ícone do catálogo");
      need("columns", new Set(columnIds).size === columnIds.length, "ids de coluna únicos");
      // Cada linha tem exatamente as chaves das colunas: nenhum valor órfão nem coluna sem valor.
      const sameKeys = (values) => values && typeof values === "object" && !Array.isArray(values) &&
        Object.keys(values).length === columnIds.length && columnIds.every((id) => Object.hasOwn(values, id) && nonEmpty(values[id]));
      need("rows", Array.isArray(block.rows) && block.rows.length > 0 && block.rows.every((row) => nonEmpty(row?.label) && sameKeys(row.values)),
        "cada linha tem rótulo e exatamente um valor por coluna, com as mesmas chaves");
      break;
    }
    case "callout":
      need("tone", calloutTones.includes(block.tone), `um de ${calloutTones.join(", ")}`);
      need("text", nonEmpty(block.text), "texto obrigatório");
      if (block.title !== undefined) need("title", nonEmpty(block.title), "título opcional, não vazio");
      break;
    case "link":
      need("label", nonEmpty(block.label), "rótulo obrigatório");
      need("target", ["source", "section", "destination"].filter((key) => block[key] !== undefined).length === 1,
        "exatamente um alvo: source (fonte oficial), section (seção do guia) ou destination (área do portal)");
      if (block.source !== undefined) need("source", typeof block.source === "string" && ids.sources.has(block.source), "fonte não declarada no módulo");
      if (block.section !== undefined) {
        const valid = typeof block.section === "string" && /^[a-z0-9-]+\/[a-z0-9-]+$/.test(block.section);
        need("section", valid, "formato módulo/seção");
        if (valid) {
          need("section", guideModuleRegistry.some(({ id }) => id === block.section.split("/")[0]), "módulo fora de guideModuleRegistry; para o portal, use destination");
          ids.links.push(block.section);
        }
      }
      if (block.destination !== undefined) {
        // Só chave própria da enumeração: "toString" e outras herdadas de Object não são destinos.
        const destination = typeof block.destination === "string" && Object.hasOwn(guideDestinations, block.destination) ? guideDestinations[block.destination] : undefined;
        need("destination", Boolean(destination), `um de ${Object.keys(guideDestinations).join(", ")}`);
        if (block.anchor !== undefined) need("anchor", destination?.anchors?.includes(block.anchor), "âncora não prevista para o destino");
      } else if (block.anchor !== undefined) problems.push(`${path}.anchor: só com destination`);
      break;
    case "interaction": need("id", typeof block.id === "string" && ids.interactions.has(block.id), "interação não declarada"); ids.placed.push(block.id); break;
  }
}

function checkInteraction(item, path, problems, sourceIds) {
  if (!interactionTypes.includes(item?.type)) return problems.push(`${path}: tipo de interação inválido (${item?.type})`);
  if (!slug.test(item.id ?? "")) problems.push(`${path}.id: id em minúsculas com hífens`);
  if (item.type === "checklist") {
    if (!nonEmpty(item.title)) problems.push(`${path}.title: título obrigatório`);
    const items = Array.isArray(item.items) ? item.items : [];
    if (!items.length) problems.push(`${path}.items: um ou mais itens`);
    const seen = new Set();
    items.forEach((entry, index) => {
      if (!slug.test(entry?.id ?? "") || seen.has(entry.id)) problems.push(`${path}.items[${index}].id: id único`);
      seen.add(entry?.id);
      if (!nonEmpty(entry?.text)) problems.push(`${path}.items[${index}].text: texto obrigatório`);
      if (!checklistLevels.includes(entry?.level)) problems.push(`${path}.items[${index}].level: um de ${checklistLevels.join(", ")}`);
      // Referências declaradas no item apontam para fontes do módulo.
      if (entry?.sourceIds !== undefined && !(Array.isArray(entry.sourceIds) && entry.sourceIds.length && entry.sourceIds.every((id) => typeof id === "string" && sourceIds.has(id))))
        problems.push(`${path}.items[${index}].sourceIds: ids de fontes declaradas no módulo`);
    });
    // Concluir o checklist não é aprovação nem admissão: o aviso é obrigatório.
    if (!nonEmpty(item.disclaimer)) problems.push(`${path}.disclaimer: aviso de que o checklist não garante aprovação nem admissão`);
    if ("persist" in item || "storageKey" in item) problems.push(`${path}: o checklist não grava estado`);
    return;
  }
  if (!nonEmpty(item.prompt)) problems.push(`${path}.prompt: enunciado obrigatório`);
  const options = Array.isArray(item.options) ? item.options : [];
  const correct = Array.isArray(item.correct) ? item.correct : [];
  const optionIds = options.map((option) => option?.id);
  if (new Set(optionIds).size !== options.length || !optionIds.every((id) => /^[A-Z]$/.test(id ?? ""))) problems.push(`${path}.options: ids A, B, C… únicos`);
  options.forEach((option, index) => {
    if (!nonEmpty(option?.text)) problems.push(`${path}.options[${index}].text: texto obrigatório`);
    if (!nonEmpty(option?.feedback)) problems.push(`${path}.options[${index}].feedback: explicação obrigatória por opção`);
  });
  if (!correct.every((id) => optionIds.includes(id)) || new Set(correct).size !== correct.length) problems.push(`${path}.correct: ids das opções, sem repetição`);
  if (item.cardinality === "single") {
    if (options.length !== 4 || correct.length !== 1) problems.push(`${path}: múltipla escolha tem 4 opções e 1 correta`);
  } else if (item.cardinality === "multiple") {
    if (options.length < 5 || correct.length < 2 || correct.length >= options.length) problems.push(`${path}: múltipla resposta tem 5 ou mais opções e 2 ou mais corretas`);
  } else problems.push(`${path}.cardinality: single ou multiple`);
  // A instrução diz quantas escolher e precisa bater com as corretas; quizInstruction gera o texto padrão.
  if (!nonEmpty(item.instruction)) problems.push(`${path}.instruction: diga quantas opções escolher (quizInstruction)`);
  else if (instructionCount(item.instruction) !== correct.length) problems.push(`${path}.instruction: "${item.instruction}" não corresponde a ${correct.length} resposta(s) correta(s)`);
}

// Quantidades por extenso (feminino, como em "respostas") e em algarismos, de 1 a 9. O \b do JavaScript não reconhece
// letras acentuadas como parte da palavra, por isso as fronteiras usam classes explícitas.
const countNames = ["", "uma", "duas", "três", "quatro", "cinco", "seis", "sete", "oito", "nove"];
const word = (alternatives) => new RegExp(`(?:^|[^\\p{L}\\d])(?:${alternatives})(?=$|[^\\p{L}\\d])`, "iu");
const countWords = countNames.slice(1).map((name, index) => [index + 1,
  word([name, String(index + 1), index === 0 ? "um" : index === 1 ? "dois" : null].filter(Boolean).join("|"))]);
// Quantas respostas a instrução pede; null quando não diz ou diz mais de uma quantidade.
export function instructionCount(text) {
  if (typeof text !== "string") return null;
  const found = new Set(countWords.filter(([, pattern]) => pattern.test(text)).map(([count]) => count));
  // Qualquer outro número escrito ("2 ou 10") torna a instrução ambígua.
  for (const [number] of text.matchAll(/\d+/g)) found.add(Number(number));
  return found.size === 1 ? [...found][0] : null;
}
export const quizInstruction = (correctCount) => correctCount === 1 ? "Escolha uma resposta." : `Escolha ${countNames[correctCount] || correctCount} respostas.`;

/** Valida um módulo do guia. Devolve a lista de problemas; vazia quando o módulo cumpre o contrato v0. */
export function validateGuideModule(module) {
  const problems = [];
  if (!module || typeof module !== "object" || Array.isArray(module)) return ["o módulo é um objeto"];
  walk(module, "módulo", problems, (text, path) => checkText(text, path, problems));
  if (!slug.test(module.id ?? "")) problems.push("id: minúsculas com hífens");
  if (!semver.test(module.version ?? "")) problems.push("version: x.y.z");
  if (module.certification !== guideCertification) problems.push(`certification: "${guideCertification}"`);
  if (!nonEmpty(module.title)) problems.push("title: obrigatório");
  if (!nonEmpty(module.summary)) problems.push("summary: obrigatório");
  if (!isDate(module.lastReviewed)) problems.push("lastReviewed: data AAAA-MM-DD");

  const sources = Array.isArray(module.sources) ? module.sources : [];
  if (!sources.length) problems.push("sources: uma ou mais fontes oficiais");
  const sourceIds = new Set();
  sources.forEach((source, index) => {
    const resolved = typeof source === "string" ? guideSourceById(source) : source;
    if (!resolved) return problems.push(`sources[${index}]: fonte ${source} não existe em sources.js`);
    if (!slug.test(resolved.id ?? "") || sourceIds.has(resolved.id)) problems.push(`sources[${index}].id: id único`);
    if (!nonEmpty(resolved.label)) problems.push(`sources[${index}].label: obrigatório`);
    if (!officialUrl(resolved.url)) problems.push(`sources[${index}].url: https de domínio oficial (${officialHosts.join(", ")})`);
    if (!isDate(resolved.reviewedAt)) problems.push(`sources[${index}].reviewedAt: data AAAA-MM-DD`);
    else if (isDate(module.lastReviewed) && resolved.reviewedAt > module.lastReviewed) problems.push(`sources[${index}].reviewedAt: depois de lastReviewed`);
    // Ids canônicos são reservados: uma fonte local não pode reaproveitá-los com outro rótulo ou URL.
    if (typeof source !== "string" && guideSourceById(resolved.id)) problems.push(`sources[${index}].id: "${resolved.id}" é canônico; cite-o pelo id`);
    sourceIds.add(resolved.id);
  });

  const interactions = Array.isArray(module.interactions) ? module.interactions : [];
  if (!Array.isArray(module.interactions)) problems.push("interactions: lista (pode ser vazia)");
  const interactionIds = new Set();
  interactions.forEach((item, index) => {
    checkInteraction(item, `interactions[${index}]`, problems, sourceIds);
    if (interactionIds.has(item?.id)) problems.push(`interactions[${index}].id: repetido`);
    interactionIds.add(item?.id);
  });

  const sections = Array.isArray(module.sections) ? module.sections : [];
  if (!sections.length) problems.push("sections: uma ou mais seções");
  const sectionIds = new Set();
  const ids = { sources: sourceIds, interactions: interactionIds, placed: [], links: [] };
  sections.forEach((section, index) => {
    const path = `sections[${index}]`;
    if (!slug.test(section?.id ?? "") || sectionIds.has(section.id)) problems.push(`${path}.id: id único em minúsculas com hífens`);
    sectionIds.add(section?.id);
    if (!nonEmpty(section?.title)) problems.push(`${path}.title: obrigatório`);
    if (!guideIcons.includes(section?.icon)) problems.push(`${path}.icon: ${section?.icon} não está no catálogo (informe no handoff)`);
    if (!disclosures.includes(section?.disclosure)) problems.push(`${path}.disclosure: open ou collapsed`);
    const blocks = Array.isArray(section?.blocks) ? section.blocks : [];
    if (!blocks.length) problems.push(`${path}.blocks: um ou mais blocos`);
    blocks.forEach((block, position) => checkBlock(block, `${path}.blocks[${position}]`, problems, ids));
  });
  for (const id of interactionIds) {
    const count = ids.placed.filter((placed) => placed === id).length;
    if (count !== 1) problems.push(`interactions: ${id} aparece ${count} vezes nas seções (exatamente 1)`);
  }
  return problems;
}

// O registro percorre só valores bem formados; os malformados já aparecem nos diagnósticos de validateGuideModule.
const objects = (value) => (Array.isArray(value) ? value : []).filter((item) => item && typeof item === "object" && !Array.isArray(item));
const moduleSections = (module) => objects(module?.sections).filter(({ id }) => typeof id === "string").map(({ id }) => `${module.id}/${id}`);
const sectionLinks = (module) => objects(module?.sections).flatMap(({ blocks }) => objects(blocks))
  .filter((block) => block.type === "link" && typeof block.section === "string" && block.section.includes("/")).map(({ section }) => section);

/**
 * Valida o conjunto de módulos do guia: cada módulo cumpre o contrato e está em guideModuleRegistry, sem repetição;
 * links "módulo/seção" apontam para seções que existem; uma fonte local não repete a URL de uma fonte canônica
 * (sources.js), que deve ser citada pelo id. Devolve os problemas com o id do módulo.
 */
export function validateGuideRegistry(modules) {
  if (!Array.isArray(modules)) return ["o registro recebe uma lista de módulos"];
  const problems = [];
  const ids = modules.map((module) => module?.id);
  ids.forEach((id, index) => {
    if (!guideModuleRegistry.some((entry) => entry.id === id)) problems.push(`${id}: fora de guideModuleRegistry`);
    if (ids.indexOf(id) !== index) problems.push(`${id}: módulo repetido`);
  });
  for (const module of modules) problems.push(...validateGuideModule(module).map((problem) => `${module?.id}: ${problem}`));
  const sections = new Set(modules.flatMap(moduleSections));
  const present = new Set(ids);
  for (const module of modules) {
    for (const link of sectionLinks(module)) {
      // Seção de um módulo ainda não integrado não é erro aqui: a página não mostra o link (sem link vazio).
      if (present.has(link.split("/")[0]) && !sections.has(link)) problems.push(`${module.id}: link para ${link}, seção inexistente`);
    }
    for (const source of objects(module?.sources)) {
      const canonical = guideSources.find(({ url }) => url === source.url);
      if (canonical) problems.push(`${module.id}: a fonte ${source.id} repete ${canonical.id}; cite "${canonical.id}"`);
    }
  }
  return problems;
}
