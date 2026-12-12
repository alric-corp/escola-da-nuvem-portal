import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, readdirSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { PrivatePlanError, generatePrivatePlans, renderHtml, renderMarkdown } from "../scripts/recovery_private_plans.mjs";
import { syntheticPlans } from "./fixtures/recovery-synthetic-plans.mjs";

const repo = resolve(fileURLToPath(new URL("..", import.meta.url)));
const script = join(repo, "scripts/recovery_private_plans.mjs");
const sandbox = () => mkdtempSync(join(tmpdir(), "recovery-private-"));
const writePlans = (dir, plans = syntheticPlans) => { const file = join(dir, "entrada.json"); writeFileSync(file, JSON.stringify(plans)); return file; };
const codeOf = (fn) => { try { fn(); } catch (error) { assert.ok(error instanceof PrivatePlanError, String(error)); return error.code; } assert.fail("esperava erro"); };

test("gera um arquivo por plano em HTML e Markdown fora do repositório, com a ressalva de contingência", () => {
  const dir = sandbox();
  const input = writePlans(dir);
  for (const format of ["html", "md"]) {
    const output = join(dir, `saida-${format}`);
    assert.deepEqual(generatePrivatePlans({ input, output, format }), { count: 8, format });
    const files = readdirSync(output).sort();
    assert.deepEqual(files, syntheticPlans.map(({ planId }) => `${planId}.${format}`));
    for (const file of files) {
      assert.equal(statSync(join(output, file)).mode & 0o077, 0, "arquivo privado (0600)");
      const text = readFileSync(join(output, file), "utf8");
      assert.match(text, /Não conclui o aceite no portal/);
      assert.match(text, /\?biblioteca=/);
      assert.match(text, /\?simulados=/);
      assert.match(text, /não há filtro de treino por tema/);
      assert.doesNotMatch(text, new RegExp(dir.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")), "sem caminho local");
    }
  }
  const sample = readFileSync(join(dir, "saida-md", "plan-sint-01.md"), "utf8");
  assert.match(sample, /Ainda não existe desafio publicado/);
  assert.match(sample, /Sem recurso de comparação/);
  const storage = readFileSync(join(dir, "saida-md", "plan-sint-07.md"), "utf8");
  assert.match(storage, /biblioteca=clf-c02%2Fdesafios%2Fclf-armazenamento-custos/);
});

test("--base-url exige https e gera links absolutos", () => {
  const dir = sandbox();
  const input = writePlans(dir, [syntheticPlans[0]]);
  assert.equal(codeOf(() => generatePrivatePlans({ input, output: join(dir, "a"), baseUrl: "http://exemplo.test/" })), "E_BASE_URL");
  assert.equal(codeOf(() => generatePrivatePlans({ input, output: join(dir, "a"), baseUrl: "https://u:p@exemplo.test/" })), "E_BASE_URL");
  generatePrivatePlans({ input, output: join(dir, "b"), baseUrl: "https://portal.exemplo.test/" });
  assert.match(readFileSync(join(dir, "b", "plan-sint-01.html"), "utf8"), /href="https:\/\/portal\.exemplo\.test\?biblioteca=/);
});

test("recusa entrada e saída dentro do repositório, inclusive por link simbólico, sem criar nada", () => {
  const dir = sandbox();
  const input = writePlans(dir);
  assert.equal(codeOf(() => generatePrivatePlans({ input: join(repo, "package.json"), output: join(dir, "x") })), "E_INPUT_IN_REPO");
  assert.equal(existsSync(join(dir, "x")), false);
  const inRepoOutput = join(repo, "tests", "nao-deve-existir-recovery");
  assert.equal(codeOf(() => generatePrivatePlans({ input, output: inRepoOutput })), "E_OUTPUT_IN_REPO");
  assert.equal(existsSync(inRepoOutput), false);
  assert.equal(codeOf(() => generatePrivatePlans({ input, output: repo })), "E_OUTPUT_IN_REPO");
  const link = join(dir, "atalho");
  symlinkSync(join(repo, "tests"), link);
  assert.equal(codeOf(() => generatePrivatePlans({ input, output: join(link, "nao-deve-existir-recovery") })), "E_OUTPUT_IN_REPO");
  assert.equal(existsSync(inRepoOutput), false);
  const linkedInput = join(dir, "entrada-link.json");
  symlinkSync(join(repo, "package.json"), linkedInput);
  assert.equal(codeOf(() => generatePrivatePlans({ input: linkedInput, output: join(dir, "y") })), "E_INPUT_IN_REPO");
});

test("não sobrescreve saída existente e recusa plano inválido ou duplicado", () => {
  const dir = sandbox();
  const input = writePlans(dir, [syntheticPlans[0]]);
  const output = join(dir, "saida");
  generatePrivatePlans({ input, output });
  assert.equal(codeOf(() => generatePrivatePlans({ input, output })), "E_OUTPUT_EXISTS");
  const broken = structuredClone(syntheticPlans[0]);
  broken.topics[0].steps[0].ref = "s:nao-existe";
  assert.equal(codeOf(() => generatePrivatePlans({ input: writePlans(dir, [broken]), output: join(dir, "i") })), "E_PLAN_INVALID_1");
  assert.equal(codeOf(() => generatePrivatePlans({ input: writePlans(dir, [syntheticPlans[0], syntheticPlans[0]]), output: join(dir, "d") })), "E_PLAN_DUPLICATE");
  assert.equal(existsSync(join(dir, "i")) || existsSync(join(dir, "d")), false, "validação acontece antes de gravar");
  assert.equal(codeOf(() => generatePrivatePlans({ input, output: join(dir, "f"), format: "pdf" })), "E_FORMAT");
});

test("erros e saída do CLI nunca incluem conteúdo da entrada nem caminhos", () => {
  const dir = sandbox();
  const secret = "CONTEUDO-PRIVADO-QWERTY";
  const badJson = join(dir, "quebrado.json");
  writeFileSync(badJson, `[{"planId": "${secret}", `);
  const withSecret = structuredClone(syntheticPlans[0]);
  withSecret.topics[0].reason = `${secret} contato aluno@exemplo.test`;
  withSecret[secret] = secret;
  const cases = [badJson, writePlans(dir, [withSecret])];
  for (const input of cases) {
    const run = spawnSync(process.execPath, [script, "--input", input, "--output", join(dir, "cli-out")], { encoding: "utf8" });
    assert.equal(run.status, 1);
    assert.match(run.stderr, /^E_[A-Z_0-9]+\n$/);
    assert.equal(run.stdout, "");
    assert.doesNotMatch(run.stderr + run.stdout, new RegExp(`${secret}|aluno@|${dir}`));
  }
  const inRepo = spawnSync(process.execPath, [script, "--input", join(repo, "package.json"), "--output", join(dir, "z")], { encoding: "utf8" });
  assert.equal(inRepo.stderr, "E_INPUT_IN_REPO\n");
  const ok = spawnSync(process.execPath, [script, "--input", writePlans(dir, [syntheticPlans[1]]), "--output", join(dir, "cli-ok"), "--format", "md"], { encoding: "utf8" });
  assert.equal(ok.status, 0);
  assert.equal(ok.stdout, "OK 1 plano(s) em md\n");
  assert.equal(ok.stderr, "");
});

test("a renderização escapa HTML e Markdown", () => {
  const plan = structuredClone(syntheticPlans[0]);
  plan.topics[0].reason = 'Texto com "aspas", & e [colchetes](x) *ênfase* suficiente para o tamanho mínimo.';
  const html = renderHtml(plan);
  assert.match(html, /&quot;aspas&quot;, &amp;/);
  assert.doesNotMatch(html, /<script|onerror/);
  assert.match(renderMarkdown(plan), /\\\[colchetes\\\]\\\(x\\\) \\\*ênfase\\\*/);
});
