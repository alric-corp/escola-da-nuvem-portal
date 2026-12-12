// Gerador LOCAL de planos privados de recuperação (#165, parte C): contingência manual.
// Uso: node scripts/recovery_private_plans.mjs --input <plans.json> --output <pasta> [--format html|md] [--base-url https://host/]
// Entrada e saída ficam obrigatoriamente FORA do repositório. Nada do conteúdo é registrado em log
// nem incluído em erros: só códigos fixos. Não valida identidade nem conclui o aceite no portal.
import { closeSync, existsSync, mkdirSync, openSync, readFileSync, realpathSync, statSync, writeSync } from "node:fs";
import { dirname, isAbsolute, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { resolveStep, stepQuery, validatePlan } from "../frontend/recovery-content.js";

export class PrivatePlanError extends Error {
  constructor(code) { super(code); this.name = "PrivatePlanError"; this.code = code; }
}
const fail = (code) => { throw new PrivatePlanError(code); };

const repoRoot = realpathSync(resolve(dirname(fileURLToPath(import.meta.url)), ".."));
const maxInputBytes = 1_000_000, maxPlans = 50;

// Resolve links simbólicos no trecho existente do caminho e anexa o restante.
function realTarget(path) {
  let current = resolve(path);
  const rest = [];
  while (!existsSync(current)) {
    const parent = dirname(current);
    if (parent === current) break;
    rest.unshift(current.slice(parent.length + 1));
    current = parent;
  }
  return join(realpathSync(current), ...rest);
}
const insideRepo = (path) => {
  const rel = relative(repoRoot, path);
  return rel === "" || (!rel.startsWith("..") && !isAbsolute(rel));
};

const kindLabel = { read: "Ler", compare: "Comparar", flashcards: "Flashcards", challenge: "Desafio", training: "Treino" };
const gapText = {
  "no-reference": "Sem recurso de comparação ou leitura publicado para este tema.",
  "no-challenge": "Ainda não existe desafio publicado para este tema.",
  "no-theme-filter": "Treino geral: não há filtro de treino por tema.",
};
const banner = "Plano de contingência manual. Não conclui o aceite no portal: atribuição autenticada e isolamento por identidade não foram validados. Uso privado; não compartilhar nem publicar.";

const escapeHtml = (text) => String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const escapeMd = (text) => String(text).replace(/[\\`*_{}\[\]()#+!|<>~]/g, (c) => `\\${c}`);

function lines(plan, baseUrl) {
  return plan.topics.map((topic, index) => ({
    number: index + 1, title: topic.title, reason: topic.reason, minutes: topic.estimateMinutes,
    steps: topic.steps.map((step) => {
      const hit = step.ref === null ? null : resolveStep(step);
      return {
        label: kindLabel[step.kind], title: hit?.title ?? null,
        href: hit ? `${baseUrl}${stepQuery(hit)}`.replace(/[()]/g, encodeURIComponent) : null,
        gap: step.gap ? gapText[step.gap.code] : null,
      };
    }),
  }));
}

export function renderHtml(plan, baseUrl = "") {
  const body = lines(plan, baseUrl).map((topic) => `<section><h2>${topic.number}. ${escapeHtml(topic.title)}</h2>
<p>${escapeHtml(topic.reason)} <small>Estimativa indicativa: ${topic.minutes} min.</small></p><ol>
${topic.steps.map((step) => `<li>${escapeHtml(step.label)}: ${step.href ? `<a href="${escapeHtml(step.href)}">${escapeHtml(step.title)}</a>` : "indisponível"}${step.gap ? ` <em>${escapeHtml(step.gap)}</em>` : ""}</li>`).join("\n")}
</ol></section>`).join("\n");
  return `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="robots" content="noindex"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Minha trilha de recuperação (contingência)</title></head><body>
<h1>Minha trilha de recuperação</h1>
<p><strong>${escapeHtml(banner)}</strong></p>
${body}
</body></html>
`;
}

export function renderMarkdown(plan, baseUrl = "") {
  const body = lines(plan, baseUrl).map((topic) => `## ${topic.number}. ${escapeMd(topic.title)}

${escapeMd(topic.reason)} Estimativa indicativa: ${topic.minutes} min.

${topic.steps.map((step, i) => `${i + 1}. ${step.label}: ${step.href ? `[${escapeMd(step.title)}](${step.href})` : "indisponível"}${step.gap ? ` _${escapeMd(step.gap)}_` : ""}`).join("\n")}
`).join("\n");
  return `# Minha trilha de recuperação\n\n**${escapeMd(banner)}**\n\n${body}`;
}

/** Lê JSON por caminho, valida e escreve um arquivo por plano. Devolve só contagens. */
export function generatePrivatePlans({ input, output, format = "html", baseUrl = "" } = {}) {
  if (typeof input !== "string" || typeof output !== "string" || !input || !output) fail("E_ARGS");
  if (!["html", "md"].includes(format)) fail("E_FORMAT");
  let base = "";
  if (baseUrl) {
    let url;
    try { url = new URL(baseUrl); } catch { fail("E_BASE_URL"); }
    if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash) fail("E_BASE_URL");
    base = url.origin + (url.pathname === "/" ? "" : url.pathname.replace(/\/$/, ""));
  }
  if (!existsSync(input)) fail("E_INPUT_MISSING");
  const inputReal = realpathSync(input);
  if (insideRepo(inputReal)) fail("E_INPUT_IN_REPO");
  const outputReal = realTarget(output);
  if (insideRepo(outputReal) || insideRepo(resolve(output))) fail("E_OUTPUT_IN_REPO");
  const info = statSync(inputReal);
  if (!info.isFile() || info.size > maxInputBytes) fail("E_INPUT_INVALID");

  let data;
  try { data = JSON.parse(readFileSync(inputReal, "utf8")); } catch { fail("E_INPUT_INVALID"); }
  const plans = Array.isArray(data) ? data : data?.plans;
  if (!Array.isArray(plans) || !plans.length || plans.length > maxPlans) fail("E_INPUT_INVALID");
  const ids = new Set();
  plans.forEach((plan, index) => {
    const { valid } = validatePlan(plan);
    if (!valid) fail(`E_PLAN_INVALID_${index + 1}`);
    if (ids.has(plan.planId)) fail("E_PLAN_DUPLICATE");
    ids.add(plan.planId);
  });

  mkdirSync(outputReal, { recursive: true, mode: 0o700 });
  if (insideRepo(realpathSync(outputReal))) fail("E_OUTPUT_IN_REPO");
  const render = format === "md" ? renderMarkdown : renderHtml;
  const written = plans.map((plan) => {
    const file = join(outputReal, `${plan.planId}.${format}`);
    let fd;
    try { fd = openSync(file, "wx", 0o600); } catch { fail("E_OUTPUT_EXISTS"); }
    try { writeSync(fd, render(plan, base)); } finally { closeSync(fd); }
    return file;
  });
  return { count: written.length, format };
}

function main(argv) {
  const options = {};
  for (let i = 0; i < argv.length; i += 2) {
    const key = { "--input": "input", "--output": "output", "--format": "format", "--base-url": "baseUrl" }[argv[i]];
    if (!key || argv[i + 1] === undefined) return fail("E_ARGS");
    options[key] = argv[i + 1];
  }
  const result = generatePrivatePlans(options);
  process.stdout.write(`OK ${result.count} plano(s) em ${result.format}\n`);
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try { main(process.argv.slice(2)); }
  catch (error) {
    process.stderr.write(`${error instanceof PrivatePlanError ? error.code : "E_INTERNAL"}\n`);
    process.exitCode = 1;
  }
}
