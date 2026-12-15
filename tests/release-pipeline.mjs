// Pipeline de deploy do frontend: invariantes estáticas do workflow, das composite actions e dos scripts de release,
// e a D1 (config.json relativa ao módulo). Lê os arquivos; não executa o workflow nem acessa rede ou AWS.
// O comportamento dos scripts é coberto em tests/integration/test_frontend_release_*.py e no Chromium em
// tests/release-cache-browser.mjs.
import assert from "node:assert/strict";
import test from "node:test";
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import bundle from "playwright-core/lib/utilsBundle";

const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
const yaml = (file) => {
  const document = bundle.yaml.parseDocument(read(file), { uniqueKeys: true });
  assert.equal(document.errors.length, 0, `${file}: ${document.errors.map((e) => e.message).join("; ")}`);
  return document.toJS({ maxAliasCount: 0 });
};
// Contrato único dos nomes dos jobs do CI (o gate de deploy e o ruleset usam os mesmos nomes).
const CONTRACT = JSON.parse(execFileSync("python3", ["-B", "-c",
  "import json, sys; sys.path.insert(0, '.github/scripts'); import ci_frontend_contract as c; "
  + "print(json.dumps({'checks': list(c.CHECKS), 'frontend': c.FRONTEND, 'browser': c.BROWSER_SHARDS, "
  + "'release': c.RELEASE_MUTATION_SHARDS, 'classify': c.CLASSIFY_JOB, 'docs': c.DOCS_JOB, "
  + "'keys': {k: list(v) for k, v in c.HEAVY_KEYS.items()}, 'aggregators': {k: [n, list(h)] for k, (n, h) in c.AGGREGATORS.items()}}))"],
  { cwd: new URL("../", import.meta.url), encoding: "utf8" }));
const MATRIX_KEYS = { "frontend-browser": CONTRACT.browser, "frontend-release-mutations": CONTRACT.release };
// Nomes que um job produz: a matriz gera um job por shard (`${{ matrix.shard }}` substituído).
const jobNamesOf = (job, key) => (MATRIX_KEYS[key]
  ? job.strategy.matrix.shard.map((shard) => job.name.replace("${{ matrix.shard }}", String(shard)))
  : [job.name]);
const WORKFLOW = ".github/workflows/deploy-frontend.yml";
const ACTIONS = ["build-frontend", "validate-release", "setup-deploy-python", "publish-release", "activate-release"];
const workflow = yaml(WORKFLOW);
const actions = Object.fromEntries(ACTIONS.map((name) => [name, yaml(`.github/actions/${name}/action.yml`)]));
const jobs = workflow.jobs;
const steps = (job) => jobs[job].steps;
const usesOf = (step) => (step.uses || "").split("@")[0];
const AWS_ACTION = "aws-actions/configure-aws-credentials";
const ENV_GATE = "python3 -B .github/scripts/check-deploy-gate.py --stage environment";
// Depois do gate, operação, origem e SHA esperado vêm só dos outputs do gate (no automático não há inputs).
const GATE_OUT = (key) => `\${{ needs.gate.outputs.${key} }}`;
// Argumentos de cada chamada `name(...)`, com parênteses balanceados (o texto Python tem chamadas aninhadas).
function callArgs(text, name) {
  const found = [];
  for (let start = text.indexOf(name); start >= 0; start = text.indexOf(name, start + 1)) {
    let depth = 1, i = start + name.length;
    for (; i < text.length && depth; i++) depth += text[i] === "(" ? 1 : text[i] === ")" ? -1 : 0;
    found.push(text.slice(start + name.length, i - 1));
  }
  return found;
}
const SCRIPTS = readdirSync(new URL("../.github/scripts/", import.meta.url), { withFileTypes: true })
  .filter((entry) => entry.isFile()).map((entry) => `.github/scripts/${entry.name}`);

test("governança: checks obrigatórios cobrem todo PR sem credenciais nem aprovação humana", () => {
  const ci = yaml(".github/workflows/ci.yml");
  const ruleset = JSON.parse(read(".github/rulesets/main.json"));
  assert.deepEqual(ci.on, { pull_request: { branches: ["main", "test/217-base2"], types: ["opened", "synchronize", "reopened"] } });
  assert.deepEqual(ci.concurrency, { group: "ci-pr-${{ github.event.pull_request.number }}", "cancel-in-progress": true });
  assert.deepEqual(ci.permissions, { contents: "read" });
  assert.equal(ruleset.enforcement, "active");
  assert.deepEqual(ruleset.bypass_actors, []);
  assert.deepEqual(ruleset.conditions, { ref_name: { include: ["refs/heads/main"], exclude: [] } });
  assert.deepEqual(ruleset.rules.map((r) => r.type).sort(), ["deletion", "non_fast_forward", "pull_request", "required_status_checks"]);
  const pr = ruleset.rules.find((r) => r.type === "pull_request").parameters;
  assert.deepEqual(pr, {
    required_approving_review_count: 0, dismiss_stale_reviews_on_push: false,
    require_code_owner_review: false, require_last_push_approval: false, required_review_thread_resolution: false,
  });
  const checks = ruleset.rules.find((r) => r.type === "required_status_checks").parameters;
  assert.equal(checks.strict_required_status_checks_policy, true);
  assert.equal(checks.do_not_enforce_on_create, false);
  assert.equal(checks.required_status_checks.length, 4);
  const contexts = checks.required_status_checks.map((c) => c.context).sort();
  assert.deepEqual(contexts, [...CONTRACT.checks].sort(), "o ruleset continua exigindo exatamente os quatro checks");
  for (const check of checks.required_status_checks) assert.equal(check.integration_id, 15368);
  // Cada check obrigatório é um agregador; os demais jobs são exatamente classificação, validação documental e suítes pesadas.
  const produced = Object.entries(ci.jobs).flatMap(([key, job]) => jobNamesOf(job, key));
  const heavy = Object.values(CONTRACT.keys).flat();
  assert.deepEqual([...produced].sort(), [...CONTRACT.checks, CONTRACT.classify, CONTRACT.docs, ...heavy].sort());
  assert.equal(new Set(produced).size, produced.length, "nomes de jobs duplicados");
  for (const [key, names] of Object.entries(CONTRACT.keys)) assert.deepEqual(jobNamesOf(ci.jobs[key], key), names, key);
  // F4 (#217): FULL_CI roda todas as suítes; TARGETED_CI só as listadas em `jobs` da classificação (job inteiro).
  const selective = (key) => "${{ needs.classify.outputs.mode == 'FULL_CI' || (needs.classify.outputs.mode == 'TARGETED_CI' && "
    + `contains(format(',{0},', needs.classify.outputs.jobs), ',${key},')) }}`;
  for (const [key, job] of Object.entries(ci.jobs)) {
    for (const field of ["continue-on-error", "environment", "permissions"])
      assert.equal(job[field], undefined, `${job.name}: ${field} pode omitir um check ou elevar privilégios no PR`);
    if (!(key in MATRIX_KEYS)) assert.equal(job.strategy, undefined, `${job.name}: strategy só nas matrizes de shards`);
    for (const step of job.steps) assert.equal(step["continue-on-error"], undefined, job.name);
    for (const step of job.steps) assert.equal(step.if, undefined, `${job.name}: etapa condicional pode omitir uma suíte`);
    // Condições permitidas, uma por papel: nenhuma na classificação, FULL_CI nas suítes, DOCS_ONLY na validação e always() nos agregadores.
    if (key === "classify") for (const field of ["if", "needs"]) assert.equal(job[field], undefined, field);
    else if (key in CONTRACT.keys) assert.deepEqual([job.needs, job.if], ["classify", selective(key)], key);
    else if (key === "docs") assert.deepEqual([job.needs, job.if], ["classify", "needs.classify.outputs.mode == 'DOCS_ONLY'"]);
    else {
      const [name, parts] = CONTRACT.aggregators[key];
      assert.equal(job.name, name);
      assert.deepEqual(job.needs, ["classify", "docs", ...parts], key);
      assert.equal(job.if, "${{ always() }}", `${key}: falha ou cancelamento de uma parte não pode virar "skipped"`);
      assert.deepEqual(job.steps.at(-1), { name: "Resultado compatível com a classificação (FULL_CI ou DOCS_ONLY)",
        env: { NEEDS: "${{ toJSON(needs) }}", AGGREGATOR: key }, run: "python3 -B scripts/ci/aggregate_check.py" });
    }
  }
  assert.deepEqual(Object.keys(CONTRACT.aggregators).sort(), Object.keys(ci.jobs).filter((k) => !(k in CONTRACT.keys) && !["classify", "docs"].includes(k)).sort());
  for (const [key, count] of Object.entries(MATRIX_KEYS)) {
    assert.deepEqual(ci.jobs[key].strategy, { "fail-fast": false, matrix: { shard: Array.from({ length: count }, (_, i) => i + 1) } }, key);
    assert.match(ci.jobs[key].name, new RegExp(`^Frontend: .* \\$\\{\\{ matrix\\.shard \\}\\}/${count}$`), "o total do nome acompanha a matriz");
  }
  // O classificador executado vem da base do merge (HEAD^1), nunca do PR; sem ele, FULL_CI.
  const classify = ci.jobs.classify.steps.find((step) => step.id === "classify").run;
  assert.match(classify, /git show HEAD\^1:\.github\/scripts\/ci_classify\.py/);
  assert.match(classify, /mode=FULL_CI/);
  // F4: a classificação por impacto só é pedida com --impact, e a saída incoerente cai em FULL_CI.
  assert.match(classify, /python3 -B "\$base_script" --impact "\$GITHUB_SHA"/);
  assert.match(classify, /coherent=no/);
  // Só aceita a saída do classificador da base com base e árvore completas; senão, o fallback FULL_CI com os SHAs reais.
  assert.match(classify, /grep -qxE 'base=\[0-9a-f\]\{40\}' <<< "\$result" && grep -qxE 'tree=\[0-9a-f\]\{40\}' <<< "\$result"/);
  assert.doesNotMatch(classify, /python3 -B \.github\/scripts\/ci_classify\.py/);
  assert.doesNotMatch(read(".github/workflows/ci.yml"), /secrets\.|id-token|configure-aws-credentials|pull_request_target/);
});

test("CI: Chromium vem da imagem oficial do Playwright da versão do lock, fixada por digest, sem apt na preparação", () => {
  const ci = yaml(".github/workflows/ci.yml");
  assert.deepEqual(Object.fromEntries(Object.entries(ci.jobs).map(([id, job]) => [id, job.name])), {
    classify: "CI: classificação da mudança",
    docs: "CI: validação documental",
    "backend-tests": "Backend: testes completos",
    "frontend-unit": "Frontend: unitários e mutações de interface",
    "frontend-browser": "Frontend: navegador ${{ matrix.shard }}/3",
    "frontend-release-mutations": "Frontend: mutações da release ${{ matrix.shard }}/3",
    "terraform-tests": "Terraform: testes completos",
    "bootstrap-tests": "Bootstrap: testes completos",
    python: "Backend (Python + Moto)",
    node: "Frontend (Node + Playwright)",
    terraform: "Terraform (fmt, validate, test)",
    "cicd-bootstrap": "Bootstrap do deploy do frontend (fmt, validate, test)",
  });
  // A validação documental não instala nem executa Chromium, Playwright, Moto, Terraform ou npm.
  const docsRuns = ci.jobs.docs.steps.map((step) => `${step.uses || ""} ${step.run || ""}`).join("\n");
  assert.doesNotMatch(docsRuns, /playwright|npm |pip install|setup-python|setup-node|setup-terraform|unittest|mutations/);
  // Chromium e dependências do sistema vêm da imagem oficial do Playwright, com a tag da versão do package-lock.json e o
  // digest fixado. Nenhum job executa apt, install-deps nem baixa o navegador (F2, #215: 403 do apt da Microsoft e espelho
  // do Ubuntu a 45 kB/s em 14/12/2026). O contêiner roda com o usuário do runner, dono do workspace montado.
  const lock = JSON.parse(read("package-lock.json"));
  const playwrightVersion = lock.packages["node_modules/playwright"].version;
  assert.equal(lock.packages["node_modules/playwright-core"].version, playwrightVersion, "playwright e playwright-core na mesma versão");
  assert.equal(JSON.parse(read("package.json")).devDependencies.playwright, playwrightVersion, "versão exata, sem faixa");
  const image = new RegExp(`^mcr\\.microsoft\\.com/playwright:v${playwrightVersion.replaceAll(".", "\\.")}-noble@sha256:[0-9a-f]{64}$`);
  assert.doesNotMatch(read(".github/workflows/ci.yml"), /AllowInsecure|AllowUnauthenticated|allow-unauthenticated|trusted=yes|Check-Valid-Until/);
  const jobTimeouts = { "frontend-unit": 35, "frontend-browser": 40, "frontend-release-mutations": 40 };
  const images = new Set();
  for (const key of ["frontend-unit", "frontend-browser", "frontend-release-mutations"]) {
    const job = ci.jobs[key];
    assert.equal(job["runs-on"], "ubuntu-24.04", `${key}: as suítes visuais usam o Ubuntu 24.04`);
    assert.equal(job["timeout-minutes"], jobTimeouts[key], `${key}: orçamento finito e explícito do job`);
    assert.deepEqual(Object.keys(job.container).sort(), ["image", "options", "volumes"], key);
    assert.deepEqual(job.container.volumes, ["/usr/share/fonts:/usr/share/fonts/runner:ro"], `${key}: só as fontes do runner, só leitura`);
    assert.match(job.container.image, image, `${key}: imagem do Playwright ${playwrightVersion}, a do package-lock, fixada por digest`);
    assert.equal(job.container.options, "--user 1001", `${key}: usuário do runner, não root`);
    images.add(job.container.image);
    assert.equal(job.steps.find((step) => usesOf(step) === "actions/setup-node").with["node-version"], "22");
    assert.equal(job.steps.find((step) => usesOf(step) === "actions/setup-python").with["python-version"], "3.12");
    const runs = job.steps.map((step) => step.run || "").join("\n");
    assert.doesNotMatch(runs, /\bapt(-get)?\b|install-deps|playwright install|sources\.list|sudo/, `${key}: sem apt nem download do navegador`);
    // Sem condições nem dispensa nas etapas depois do npm ci: o GitHub só avança após sucesso.
    const npm = job.steps.findIndex((step) => step.run === "npm ci");
    assert.ok(npm >= 0, key);
    for (const step of job.steps.slice(npm)) {
      assert.equal(step.if, undefined, `${key}: ${step.name || step.run || step.uses}`);
      assert.equal(step["continue-on-error"], undefined, `${key}: ${step.name || step.run || step.uses}`);
    }
  }
  assert.equal(images.size, 1, "a mesma imagem nos três jobs");
  const unit = ci.jobs["frontend-unit"].steps;
  const runs = (steps) => steps.map((step) => step.run);
  for (const command of ["npm test", "python3 scripts/ci/browser_shards.py check", "python3 tests/contracts/stale_mutations.py",
    "python3 tests/contracts/lifecycle_mutations.py", "npm run openapi:check"])
    assert.equal(runs(unit).filter((run) => run === command).length, 1, command);
  const unitTestIndex = unit.findIndex((step) => step.run === "npm test");
  const pythonIndex = unit.findIndex((step) => usesOf(step) === "actions/setup-python");
  assert.ok(unitTestIndex >= 0 && pythonIndex >= 0 && pythonIndex < unit.findIndex((step) => step.run === "python3 scripts/ci/browser_shards.py check"),
    "a imagem não traz Python: o setup-python antecede os scripts Python do job");
  const browser = ci.jobs["frontend-browser"].steps;
  const build = browser.findIndex((step) => step.run === "npm run build --silent");
  const shard = browser.findIndex((step) => step.run === "python3 scripts/ci/browser_shards.py run ${{ matrix.shard }}");
  assert.ok(build >= 0 && shard === build + 1, "o build antecede o shard e cada shard roda o seu");
  assert.equal(browser.filter((step) => /test:browser|node --test/.test(step.run || "")).length, 0, "a suíte vem só do manifesto de shards");
  const release = ci.jobs["frontend-release-mutations"].steps;
  assert.equal(release.filter((step) => step.run === "python tests/contracts/release_mutations.py --shard ${{ matrix.shard }}/3").length, 1);
});

test("CI: backend e Moto usam Python 3.13; o runtime isolado de deploy continua separado", () => {
  const ci = yaml(".github/workflows/ci.yml");
  const backend = ci.jobs["backend-tests"].steps;
  const interpreter = backend.findIndex((step) => usesOf(step) === "actions/setup-python");
  assert.equal(backend[interpreter].with["python-version"], "3.13");
  const version = backend.findIndex((step) => step.run === "python --version");
  const install = backend.findIndex((step) => step.run === "python -m pip install -r requirements-dev.txt");
  assert.ok(interpreter < version && version < install);
  assert.equal(backend.filter((step) => usesOf(step) === "actions/setup-python").length, 1);
  const suites = [
    "python -m unittest discover -s backend", "python -m unittest discover -s tests/integration",
    "python tests/contracts/claim_mutations.py", "python tests/contracts/manual_recovery_mutations.py",
  ];
  const setupDeploy = backend.findIndex((step) => step.uses === "./.github/actions/setup-deploy-python");
  for (const command of suites) {
    const index = backend.findIndex((step) => step.run === command);
    assert.ok(install < index && index < setupDeploy, command);
  }
  assert.equal(backend[install].if, undefined);
  assert.equal(backend[install]["continue-on-error"], undefined);
  assert.equal(ci.jobs["backend-tests"].strategy, undefined);
  assert.equal(actions["setup-deploy-python"].runs.steps[0].with["python-version"], "3.12");
  for (const key of ["frontend-browser", "frontend-release-mutations"])
    assert.equal(ci.jobs[key].steps.find((step) => usesOf(step) === "actions/setup-python").with["python-version"], "3.12",
      "o intérprete do Moto e das mutações de release pertence a outro contexto");
  // As garantias de venv, lock com hashes e instalação anterior ao OIDC são conferidas por P-SC1 abaixo.
});

test("D1: app.js carrega config.json relativo ao módulo, sem cache e sem ?v=", () => {
  const app = read("frontend/app.js");
  assert.ok(app.includes('fetch(new URL("./config.json", import.meta.url), { cache: "no-store" })'), "D1: config.json relativa ao módulo");
  assert.ok(!/fetch\(\s*["']\.\/config\.json["']/.test(app), "config relativa ao documento quebra a release (P2)");
  for (const file of ["frontend/index.html", "frontend/app.js"]) assert.doesNotMatch(read(file), /\?v=/, `${file}: ?v= não resolve o P2`);
});

test("workflow: gatilhos automático (CI aprovado no PR) e manual, padrão prepare e nenhum input escolhe commit", () => {
  // Push integrado dispara deploy; a aprovação vem do CI do PR e da árvore testada, não de outro CI pós-merge.
  assert.deepEqual(Object.keys(workflow.on), ["push", "workflow_dispatch"]);
  assert.deepEqual(workflow.on.push, { branches: ["main"] });
  const ci = yaml(".github/workflows/ci.yml");
  assert.equal(ci.name, "CI");
  assert.equal(ci.on.push, undefined, "a suíte completa não se repete no merge");
  for (const job of Object.values(ci.jobs)) {
    // Todo job, inclusive classificação, validação documental e agregadores, prova o checkout do SHA testado.
    assert.equal(job.steps[0].uses.split("@")[0], "actions/checkout");
    assert.equal(job.steps[0].with.ref, "${{ github.sha }}");
    assert.deepEqual(job.steps[1], { name: "Verifica checkout testado ${{ github.sha }} do PR ${{ github.event.pull_request.number }}", run: 'test "$(git rev-parse HEAD)" = "$GITHUB_SHA"' });
  }
  const inputs = workflow.on.workflow_dispatch.inputs;
  assert.deepEqual(inputs.operation.options, ["prepare", "verify", "publish", "activate", "rollback", "deploy"]);
  assert.equal(inputs.operation.default, "prepare");
  assert.deepEqual(inputs.source.options, ["main", "baseline"]);
  assert.equal(inputs.source.default, "main");
  assert.equal(inputs.expected_main_sha.required, true);
  assert.equal(inputs.s3_probe.default, false);
  assert.equal(inputs.allow_config_change.default, false);
  assert.deepEqual(Object.keys(inputs).sort(), ["allow_config_change", "approved_manifest_sha256", "approved_release_id", "confirm_release_id", "expected_active_release",
    "expected_main_sha", "operation", "release_id", "s3_probe", "source"]);
  // expected_main_sha só é comparado no gate; nenhum checkout recebe ref, repository ou SHA.
  for (const [name, job] of Object.entries(jobs)) {
    for (const step of job.steps.filter((s) => usesOf(s) === "actions/checkout")) {
      assert.deepEqual(Object.keys(step.with).filter((k) => !["persist-credentials", "fetch-depth"].includes(k)), [], `${name}: checkout com ${Object.keys(step.with)}`);
      assert.equal(step.with["persist-credentials"], false, `${name}: checkout guardaria o token`);
    }
  }
  const text = read(WORKFLOW);
  // O input só entra no gate; depois dele, o SHA esperado é o output do gate. Cada uso alimenta só uma comparação
  // (gates e guarda antes da escrita), nunca um checkout ou ref.
  const input = text.split("\n").filter((line) => line.includes("inputs.expected_main_sha"));
  assert.deepEqual(input.map((line) => line.trim()), ["EXPECTED_MAIN_SHA: ${{ inputs.expected_main_sha }}"]);
  const uses = text.split("\n").filter((line) => line.includes("expected-main-sha }}"));
  assert.ok(uses.length >= 7, uses.join("\n"));
  for (const line of uses) {
    assert.match(line, /^\s+(EXPECTED_MAIN_SHA|expected-main-sha): \$\{\{ (needs|steps)\.gate\.outputs\.expected-main-sha \}\}$/, line);
  }
  assert.deepEqual(jobs.gate.outputs, { operation: "${{ steps.gate.outputs.operation }}", source: "${{ steps.gate.outputs.source }}",
    "expected-main-sha": "${{ steps.gate.outputs.expected-main-sha }}",
    "approved-release-id": "${{ steps.gate.outputs.approved-release-id }}",
    "approved-manifest-sha256": "${{ steps.gate.outputs.approved-manifest-sha256 }}",
    certification: "${{ steps.gate.outputs.certification }}" });
  assert.equal(steps("gate").at(-1).id, "gate");
});

test("workflow: permissões mínimas, id-token só nos jobs com OIDC e concorrência sem cancelamento", () => {
  assert.deepEqual(workflow.permissions, {});
  assert.deepEqual(workflow.concurrency, { group: "frontend-production", "cancel-in-progress": false });
  for (const [name, job] of Object.entries(jobs)) {
    const oidc = job.steps.some((s) => usesOf(s) === AWS_ACTION);
    const expected = name === "gate" ? { contents: "read", actions: "read", "pull-requests": "read" } : oidc ? { contents: "read", "id-token": "write" } : { contents: "read" };
    assert.deepEqual(job.permissions, expected, name);
  }
  assert.deepEqual(Object.keys(jobs).filter((n) => steps(n).some((s) => usesOf(s) === AWS_ACTION)).sort(), ["activate", "publish", "verify"]);
});

test("workflow: cada operação roda só os seus jobs, sempre depois do gate e no environment production", () => {
  const ops = { prepare: ["build"], verify: ["verify"], publish: ["build", "publish"], activate: ["activate"], rollback: ["activate"],
    deploy: ["build", "publish"] };
  // Selective CD: só o publish acrescenta o NO_DEPLOY comprovado pelo build ("false" exato); o resto da condição é a operação.
  const NEED = " && needs.build.outputs.publish != 'false'";
  assert.ok(jobs.publish.if.endsWith(NEED) && jobs.publish.if.startsWith("("), jobs.publish.if);
  for (const [name, job] of Object.entries(jobs)) if (name !== "publish") assert.ok(!String(job.if || "").includes("needs.build"), name);
  assert.equal(jobs.build.outputs.publish, "${{ steps.need.outputs.publish }}");
  const runs = (job, operation) => {
    let condition = jobs[job].if;
    if (!condition) return true;
    if (job === "publish") condition = condition.slice(1, -NEED.length - 1);
    const alternatives = condition.split("||").map((part) => part.trim().match(/^needs\.gate\.outputs\.operation == '(\w+)'$/));
    assert.ok(alternatives.every(Boolean), `${job}: condição fora do padrão: ${condition}`);
    return alternatives.some((m) => m[1] === operation);
  };
  for (const [operation, expected] of Object.entries(ops)) {
    assert.deepEqual(Object.keys(jobs).filter((job) => job !== "gate" && runs(job, operation)), expected, operation);
  }
  assert.equal(jobs.gate.environment, undefined, "o gate não tem environment (não consome aprovação nem variables)");
  assert.equal(jobs.gate.if, undefined);
  for (const [name, job] of Object.entries(jobs)) {
    if (name === "gate") continue;
    assert.ok([].concat(job.needs).includes("gate"), `${name} sem needs: gate`);
    assert.equal(job.environment, "production", name);
    assert.equal(job["runs-on"], "ubuntu-24.04", name);
    assert.ok(job["timeout-minutes"] > 0 && job["timeout-minutes"] <= 30, name);
  }
  assert.deepEqual([].concat(jobs.publish.needs), ["gate", "build"]);
});

test("workflow: o gate do environment roda antes de qualquer credencial, artefato ou dependência", () => {
  for (const [name, job] of Object.entries(jobs)) {
    if (name === "gate") {
      assert.match(job.steps.at(-1).run, /check-deploy-gate\.py --stage repository$/);
      continue;
    }
    const index = job.steps.findIndex((s) => s.run === ENV_GATE);
    assert.equal(index, 1, `${name}: o gate do environment precisa vir logo depois do checkout`);
    assert.equal(usesOf(job.steps[0]), "actions/checkout");
    const env = job.steps[index].env;
    assert.deepEqual(Object.keys(env).sort(), ["AWS_ACCESS_KEY_ID", "AWS_REGION", "AWS_ROLE_ARN", "AWS_SECRET_ACCESS_KEY", "AWS_SESSION_TOKEN",
      "CLOUDFRONT_DISTRIBUTION_ID", "EXPECTED_MAIN_SHA", "FRONTEND_BUCKET", "FRONTEND_CONFIG_JSON", "GH_TOKEN", "OPERATION", "PUBLIC_ORIGIN",
      "SOURCE"]);
    // Verificação B: o HEAD da main é relido depois da aprovação, com o GITHUB_TOKEN do job (contents: read).
    assert.equal(env.GH_TOKEN, "${{ github.token }}", name);
    assert.equal(env.EXPECTED_MAIN_SHA, GATE_OUT("expected-main-sha"), name);
    assert.equal(env.OPERATION, GATE_OUT("operation"), name);
    assert.equal(env.SOURCE, GATE_OUT("source"), name);
    for (const key of ["AWS_ACCESS_KEY_ID", "AWS_SECRET_ACCESS_KEY", "AWS_SESSION_TOKEN"]) assert.equal(env[key], `\${{ secrets.${key} }}`);
    const oidc = job.steps.findIndex((s) => usesOf(s) === AWS_ACTION);
    if (oidc >= 0) {
      assert.ok(oidc > index, name);
      const w = job.steps[oidc].with;
      assert.deepEqual(Object.keys(w).sort(), ["aws-region", "mask-aws-account-id", "role-duration-seconds", "role-session-name", "role-to-assume"]);
      assert.equal(w["role-to-assume"], "${{ vars.AWS_ROLE_ARN }}");
      assert.equal(w["mask-aws-account-id"], true);
      assert.ok(w["role-duration-seconds"] <= 3600);
      assert.equal(w["role-session-name"], "frontend-${{ github.run_id }}-${{ github.run_attempt }}");
    }
  }
  // Os segredos só aparecem para provar que não existem chaves estáticas.
  const secrets = [...read(WORKFLOW).matchAll(/secrets\.(\w+)/g)].map((m) => m[1]);
  assert.deepEqual([...new Set(secrets)].sort(), ["AWS_ACCESS_KEY_ID", "AWS_SECRET_ACCESS_KEY", "AWS_SESSION_TOKEN"]);
  assert.equal(secrets.length, 3 * (Object.keys(jobs).length - 1));
});

test("P-SC1: dependências com hashes e venv novo antes do OIDC, sem instalação após credenciais", () => {
  const setup = "./.github/actions/setup-deploy-python";
  const expand = (list) => list.flatMap((step) => step.uses?.startsWith("./.github/actions/")
    ? expand(actions[step.uses.replace("./.github/actions/", "")].runs.steps) : [step]);
  for (const name of ["publish", "verify", "activate"]) {
    const list = steps(name);
    const prepare = list.findIndex((s) => s.uses === setup);
    const oidc = list.findIndex((s) => usesOf(s) === AWS_ACTION);
    assert.equal(list.filter((s) => s.uses === setup).length, 1, name);
    assert.ok(prepare > list.findIndex((s) => s.run === ENV_GATE) && prepare < oidc, name);
    assert.equal(list[prepare].if, undefined, `${name}: instalação não pode ser opcional`);
    assert.equal(list[prepare]["continue-on-error"], undefined, `${name}: erro de instalação deve impedir OIDC`);
    const flattened = expand(list);
    const authenticated = flattened.findIndex((s) => usesOf(s) === AWS_ACTION);
    for (const step of flattened.slice(authenticated + 1)) {
      assert.notEqual(usesOf(step), "actions/setup-python", `${name}: troca de intérprete depois do OIDC`);
      assert.doesNotMatch(step.run || "", /\bpip\b|\b(?:npm|uv)\s+(?:ci|install|sync)\b/, `${name}: instalação depois do OIDC`);
    }
    const claims = list.findIndex((s) => /verify-access\.py --claims/.test(s.run || ""));
    if (claims >= 0) assert.ok(prepare < claims, "instalação deve preceder a primeira requisição de token OIDC");
  }
  const install = actions["setup-deploy-python"].runs.steps.at(-1);
  assert.equal(install.if, undefined);
  assert.equal(install["continue-on-error"], undefined);
  assert.match(install.run, /set -euo pipefail/);
  assert.match(install.run, /mktemp -d/);
  assert.match(install.run, /python3 -m venv "\$deploy_venv"/);
  assert.doesNotMatch(install.run, /--system-site-packages|--no-require-hashes/);
  assert.match(install.run, /"\$deploy_venv\/bin\/python" -m pip --isolated install/);
  for (const flag of ["--no-cache-dir", "--require-hashes", "--only-binary=:all:", "-r .github/requirements-deploy.txt"])
    assert.ok(install.run.includes(flag), flag);
  const lock = read(".github/requirements-deploy.txt").split("\n").filter((line) => line && !line.startsWith("#"));
  assert.equal(lock.length, 7);
  for (const line of lock) assert.match(line, /^[a-z0-9-]+==[\d.]+(?:post\d+)? --hash=sha256:[a-f0-9]{64}$/);
  const boto = lock.find((line) => line.startsWith("boto3==")).split(" ")[0];
  assert.ok(read("requirements-dev.txt").split("\n").includes(boto));
  const ci = yaml(".github/workflows/ci.yml");
  const backend = ci.jobs["backend-tests"].steps;
  assert.equal(backend.at(-2).uses, setup, "CI instala o mesmo lock real, sem credenciais, após as suítes Moto");
  assert.match(backend.at(-1).run, /import boto3, botocore, s3transfer/);
  assert.deepEqual(ci.permissions, { contents: "read" });
});

test("workflow e composites: actions externas fixadas por SHA e nenhuma expressão dentro de run", () => {
  const files = [WORKFLOW, ...ACTIONS.map((name) => `.github/actions/${name}/action.yml`)];
  for (const file of files) {
    for (const [, ref, comment] of read(file).matchAll(/uses:\s*([^\s#]+)(\s*#\s*\S+)?/g)) {
      if (ref.startsWith("./")) {
        assert.ok(ACTIONS.includes(ref.replace("./.github/actions/", "")), `${file}: action local desconhecida ${ref}`);
        continue;
      }
      assert.match(ref, /^[\w.-]+\/[\w.-]+@[0-9a-f]{40}$/, `${file}: ${ref} não está fixada por SHA`);
      assert.match(comment || "", /# v\d+\.\d+\.\d+$/, `${file}: ${ref} sem a versão em comentário`);
    }
  }
  const runSteps = [...Object.values(jobs).flatMap((job) => job.steps), ...Object.values(actions).flatMap((a) => a.runs.steps)].filter((s) => s.run);
  assert.ok(runSteps.length >= 10);
  for (const step of runSteps) assert.doesNotMatch(step.run, /\$\{\{/, `expressão interpolada no shell: ${step.name || step.run}`);
  for (const [name, action] of Object.entries(actions)) {
    assert.equal(action.runs.using, "composite", name);
    for (const step of action.runs.steps.filter((s) => s.run)) assert.equal(step.shell, "bash", `${name}: ${step.name}`);
  }
});

test("HEAD da main revalidado no gate, depois da aprovação e imediatamente antes da primeira escrita AWS", () => {
  // Verificação A: o gate tem token e o SHA confirmado; B: conferida no teste do gate do environment acima.
  assert.equal(steps("gate").at(-1).env.EXPECTED_MAIN_SHA, "${{ inputs.expected_main_sha }}");
  // Verificação C: as composites que escrevem recebem o SHA confirmado e o token do job, só por env.
  for (const name of ["publish-release", "activate-release"]) {
    const action = actions[name];
    assert.equal(action.inputs["expected-main-sha"].required, true, name);
    const run = action.runs.steps.at(-1);
    assert.equal(run.env.GH_TOKEN, "${{ github.token }}", name);
    assert.equal(run.env.EXPECTED_MAIN_SHA, "${{ inputs.expected-main-sha }}", name);
  }
  for (const [job, uses] of [["publish", "./.github/actions/publish-release"], ["publish", "./.github/actions/activate-release"],
    ["activate", "./.github/actions/activate-release"]]) {
    assert.equal(steps(job).find((s) => s.uses === uses).with["expected-main-sha"], GATE_OUT("expected-main-sha"), `${job} ${uses}`);
  }
  const probe = steps("verify").at(-1);
  assert.match(probe.run, /verify-access\.py/);
  assert.equal(probe.env.GH_TOKEN, "${{ github.token }}");
  assert.equal(probe.env.EXPECTED_MAIN_SHA, GATE_OUT("expected-main-sha"));
  // Os scripts chamam a guarda antes de escrever: publicação, ativação/rollback e sonda.
  assert.match(read(".github/scripts/publish-release.py"), /publish_release\([^)]*before_write=main_head_guard\(\), approve=approve\)/);
  assert.match(read(".github/scripts/release_cli.py"), /before_write=main_head_guard\(\)\)/);
  const access = read(".github/scripts/verify-access.py");
  assert.ok(access.indexOf("main_head_guard()()") > 0 && access.indexOf("main_head_guard()()") < access.indexOf("results = probe("));
  // Nenhuma permissão de escrita para o GITHUB_TOKEN: a leitura da referência usa contents: read.
  for (const job of Object.values(jobs)) assert.ok(!Object.entries(job.permissions).some(([k, v]) => v === "write" && k !== "id-token"));
});

test("workflow: variables lidas são as do contrato e o kill switch fica no repositório", () => {
  const vars = [...new Set([...read(WORKFLOW).matchAll(/vars\.(\w+)/g)].map((m) => m[1]))].sort();
  assert.deepEqual(vars, ["AWS_REGION", "AWS_ROLE_ARN", "CLOUDFRONT_DISTRIBUTION_ID", "FRONTEND_BUCKET", "FRONTEND_CONFIG_JSON",
    "FRONTEND_DEPLOY_ENABLED", "PUBLIC_ORIGIN"]);
  assert.equal(steps("gate").at(-1).env.DEPLOY_ENABLED, "${{ vars.FRONTEND_DEPLOY_ENABLED }}");
  assert.equal(steps("gate").at(-1).env.GH_TOKEN, "${{ github.token }}");
});

// F2b (#215): o 403 do apt da Microsoft (#214) não pode parar uma publicação. O build do deploy roda na mesma imagem do
// Playwright dos jobs de navegador do CI, e nenhum workflow ou action do deploy volta a usar apt ou a baixar o navegador.
test("deploy: Chromium do build vem da imagem do Playwright do CI, sem apt, install-deps nem download do navegador", () => {
  const ci = yaml(".github/workflows/ci.yml");
  const playwrightVersion = JSON.parse(read("package-lock.json")).packages["node_modules/playwright"].version;
  assert.deepEqual(jobs.build.container, ci.jobs["frontend-browser"].container, "mesma imagem, usuário e fontes do CI");
  assert.match(jobs.build.container.image,
    new RegExp(`^mcr\\.microsoft\\.com/playwright:v${playwrightVersion.replaceAll(".", "\\.")}-noble@sha256:[0-9a-f]{64}$`));
  assert.equal(jobs.build.container.options, "--user 1001");
  for (const [name, job] of Object.entries(jobs)) if (name !== "build") assert.equal(job.container, undefined, name);
  const sources = [WORKFLOW, ...ACTIONS.map((name) => `.github/actions/${name}/action.yml`)];
  for (const file of sources)
    assert.doesNotMatch(read(file).split("\n").filter((line) => !/^\s*#/.test(line)).join("\n"),
      /\bapt(-get)?\b|install-deps|--with-deps|playwright install|sources\.list|\bsudo\b/, file);
  const validate = actions["validate-release"].runs.steps;
  assert.deepEqual(validate.map((step) => step.run), [validate[0].run, 'node .github/scripts/release-browser-check.mjs --release-dir "$RELEASE_DIR"']);
  assert.equal(validate.at(-1).if, "inputs.browser == 'true'");
  assert.equal(steps("build").filter((step) => step.uses === "./.github/actions/validate-release").length, 1);
  // A conferência no Chromium não pode ser dispensada: nenhum passo do validate-release ignora falha, o build não
  // desliga o navegador (input ausente ou "true", com padrão "true") e o uso no build não tem condição nem dispensa.
  for (const step of validate) assert.equal(step["continue-on-error"], undefined, step.name);
  assert.equal(actions["validate-release"].inputs.browser.default, "true");
  const use = steps("build").find((step) => step.uses === "./.github/actions/validate-release");
  assert.ok([undefined, "true"].includes(use.with?.browser), `browser no build: ${use.with?.browser}`);
  assert.equal(use["continue-on-error"], undefined);
  assert.equal(use.if, undefined);
});

test("publicação e ativação: build sem credencial, pacote revalidado, deploy ativa só depois de publicar e registro preservado", () => {
  assert.ok(!steps("build").some((s) => usesOf(s) === AWS_ACTION));
  assert.deepEqual(steps("build").map((s) => s.uses || s.run).slice(2), ["./.github/actions/build-frontend", "./.github/actions/validate-release",
    'python3 -B .github/scripts/check-publication-approval.py --release-dir "$RELEASE_DIR"',
    'python3 -B .github/scripts/check-publication-need.py --release-dir "$RELEASE_DIR"',
    "actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9"]);
  const need = steps("build").find((s) => s.id === "need");
  assert.equal(need.if, undefined, "a decisão sempre roda e, fora do deploy automático, publica");
  assert.deepEqual(Object.keys(need.env).sort(), ["CERTIFICATION", "GH_TOKEN", "OPERATION", "PUBLIC_ORIGIN", "RELEASE_DIR"]);
  const publish = steps("publish");
  const order = (predicate) => publish.findIndex(predicate);
  const download = order((s) => usesOf(s) === "actions/download-artifact");
  const revalidate = order((s) => /validate-release\.py/.test(s.run || ""));
  const oidc = order((s) => usesOf(s) === AWS_ACTION);
  const send = order((s) => s.uses === "./.github/actions/publish-release");
  const deploy = order((s) => s.uses === "./.github/actions/activate-release");
  assert.ok(download < revalidate && revalidate < oidc && oidc < send && send < deploy, "publish: baixar, revalidar, credencial, enviar, ativar");
  assert.match(publish[revalidate].run, /BUILT_RELEASE_ID/);
  assert.equal(publish[download].with.name, "release-${{ needs.build.outputs.release-id }}");
  // Só o deploy ativa no job publish: a release recém-publicada, para frente (sem release ativa esperada nem confirmação).
  assert.equal(publish[deploy].if, "needs.gate.outputs.operation == 'deploy'");
  assert.deepEqual(publish[deploy].with, { "expected-main-sha": GATE_OUT("expected-main-sha"), mode: "activate",
    "release-id": "${{ needs.build.outputs.release-id }}", bucket: "${{ vars.FRONTEND_BUCKET }}",
    "distribution-id": "${{ vars.CLOUDFRONT_DISTRIBUTION_ID }}", region: "${{ vars.AWS_REGION }}", "public-origin": "${{ vars.PUBLIC_ORIGIN }}",
    "record-out": "${{ runner.temp }}/activation-record.json" });
  assert.equal(steps("publish")[0].with["fetch-depth"], 0, "a ativação do deploy confere a ancestralidade na main");
  assert.equal(publish.at(-1).if, "always() && needs.gate.outputs.operation == 'deploy'");
  assert.equal(usesOf(publish.at(-1)), "actions/upload-artifact");
  const upload = steps("activate").at(-1);
  assert.equal(usesOf(upload), "actions/upload-artifact");
  assert.equal(upload.if, "always()");
  assert.equal(steps("activate").find((s) => s.uses === "./.github/actions/activate-release").with.mode, GATE_OUT("operation"));
  assert.match(actions["activate-release"].runs.steps.at(-1).run, /activate\) script=activate-release\.py ;;\n\s*rollback\) script=rollback-release\.py ;;\n\s*\*\)/);
});

test("scripts de release: S3 só com escrita condicional e nenhuma exclusão ou sync", () => {
  const core = read(".github/scripts/frontend_release.py");
  const puts = callArgs(core, "s3.put_object(");
  assert.equal(puts.length, 2, "frontend_release.py: um PutObject de release e um do index.html");
  assert.ok(puts.every((args) => /IfNoneMatch="\*"/.test(args) || /Key="index\.html"[\s\S]*IfMatch=active\["etag"\]/.test(args)), puts.join("\n"));
  for (const file of [...SCRIPTS, WORKFLOW, ...ACTIONS.map((name) => `.github/actions/${name}/action.yml`)]) {
    const text = read(file);
    assert.doesNotMatch(text, /delete_object|DeleteObject|s3 sync|--delete\b|s3 rm\b|put_bucket|copy_object/, file);
    assert.doesNotMatch(text, /AKIA[0-9A-Z]{16}|\b\d{12}\b(?!\})|aws_secret_access_key\s*=/, `${file}: valor sensível`);
  }
  // A sonda nunca grava o index.html sem condição: todo PutObject dele leva If-None-Match ou If-Match.
  const probe = read(".github/scripts/verify-access.py");
  for (const [line] of probe.matchAll(/attempt\(Key="index\.html".*$/gm)) assert.match(line, /IfNoneMatch="\*"|IfMatch=/, line);
  assert.match(probe, /nunca é impresso/);
  assert.doesNotMatch(probe, /print\([^)]*(jwt|token|value)\b/i);
});

test("baseline fixada: C7.3 (1daab31), 30 arquivos, config da raiz e piso de rollback", () => {
  const baseline = JSON.parse(read(".github/release/baseline.json"));
  assert.equal(baseline.schema, "escola-da-nuvem/frontend-baseline@1");
  assert.equal(baseline.source_sha, "1daab314413e675cec9cf1d8b3be2aa8b5e1dc25");
  assert.equal(baseline.rollback_floor_sha, baseline.source_sha);
  assert.equal(baseline.config_mode, "document-root");
  assert.equal(Object.keys(baseline.files).length, 30);
  for (const [file, meta] of Object.entries(baseline.files)) {
    assert.match(meta.sha256, /^[0-9a-f]{64}$/, file);
    assert.match(meta.md5, /^[0-9a-f]{32}$/, file);
    assert.ok(Number.isInteger(meta.size) && meta.size > 0, file);
  }
});

test("CI roda as suítes da pipeline: histórico completo, mutações da release e bootstrap", () => {
  const ci = yaml(".github/workflows/ci.yml");
  for (const job of ["backend-tests", "frontend-unit", "frontend-browser", "frontend-release-mutations"]) {
    const checkout = ci.jobs[job].steps.find((s) => usesOf(s) === "actions/checkout");
    assert.equal(checkout.with?.["fetch-depth"], 0, `${job}: a baseline 1daab31 precisa do histórico`);
  }
  // As mutações da release precisam de Moto e Chromium: depois do setup-python e da instalação do Chromium.
  const node = ci.jobs["frontend-release-mutations"].steps;
  const mutations = node.findIndex((s) => s.run === "python tests/contracts/release_mutations.py --shard ${{ matrix.shard }}/3");
  assert.ok(mutations > node.findIndex((s) => usesOf(s) === "actions/setup-python"));
  assert.match(ci.jobs["frontend-release-mutations"].container?.image || "", /^mcr\.microsoft\.com\/playwright:/, "Chromium vem da imagem do job");
  const bootstrap = ci.jobs["bootstrap-tests"];
  assert.equal(bootstrap.defaults.run["working-directory"], "infra/cicd-bootstrap");
  assert.deepEqual(bootstrap.steps.filter((s) => s.run).map((s) => s.run),
    ['test "$(git rev-parse HEAD)" = "$GITHUB_SHA"', "terraform fmt -check -recursive", "terraform init -backend=false", "terraform validate", "terraform test",
      "python3 ../../tests/contracts/bootstrap_mutations.py"]);
});

test("aprovação externa: gate, build e pacote recebido vinculados antes do OIDC e da escrita", () => {
  const keys = { APPROVED_RELEASE_ID: "approved_release_id", APPROVED_MANIFEST_SHA256: "approved_manifest_sha256" };
  for (const [key, input] of Object.entries(keys)) {
    assert.equal(workflow.on.workflow_dispatch.inputs[input].required, false);
    assert.equal(workflow.on.workflow_dispatch.inputs[input].type, "string");
    assert.equal(steps("gate").at(-1).env[key], `\${{ inputs.${input} }}`);
    for (const job of ["build", "publish"]) assert.equal(jobs[job].env[key], GATE_OUT(input.replaceAll("_", "-")));
  }
  for (const name of ["build", "publish"]) {
    const check = steps(name).findIndex(s => /check-publication-approval\.py/.test(s.run || ""));
    assert.ok(check > 1, name);
    assert.equal(steps(name)[check].if, undefined);
    assert.equal(steps(name)[check]["continue-on-error"], undefined);
    assert.equal(jobs[name].env.OPERATION, GATE_OUT("operation"));
    assert.equal(jobs[name].env.SOURCE, GATE_OUT("source"));
    assert.equal(jobs[name].env.EXPECTED_MAIN_SHA, GATE_OUT("expected-main-sha"));
    assert.equal(steps(name)[check].env.BUILT_RELEASE_ID, name === "build"
      ? "${{ steps.build.outputs.release-id }}" : "${{ needs.build.outputs.release-id }}");
    if (name === "publish") assert.ok(check < steps(name).findIndex(s => usesOf(s) === AWS_ACTION));
    else assert.ok(check < steps(name).findIndex(s => usesOf(s) === "actions/upload-artifact"));
  }
  assert.equal(steps("publish").find(s => s.uses === "./.github/actions/publish-release").with["built-release-id"],
    "${{ needs.build.outputs.release-id }}");
  assert.equal(actions["publish-release"].inputs["built-release-id"].required, true);
  assert.equal(actions["publish-release"].runs.steps.at(-1).env.BUILT_RELEASE_ID, "${{ inputs.built-release-id }}");
  const cli = read(".github/scripts/publish-release.py");
  assert.match(cli, /authorize_write\(/);
  assert.match(cli, /approve=approve/);
  assert.ok(cli.indexOf("check_package(args.release_dir") < cli.indexOf("s3, _, _ = aws_clients"));
  const core = read(".github/scripts/frontend_release.py");
  const publication = core.slice(core.indexOf("def publish_release("), core.indexOf("def remote_manifest("));
  assert.match(publication, /\*, approve\)/, "callback obrigatório, sem default que permita omissão");
  assert.ok(publication.indexOf("approve(manifest, assets, pointer, manifest_bytes)") < publication.indexOf("_put_release_object("));
  assert.match(publication, /\("manifest.json", manifest_bytes, MIME\[".json"\]\)/);
});


test("deploy usa aprovação do PR e não repete suítes completas em workflow ou composites", () => {
  for (const text of [read(WORKFLOW), ...ACTIONS.map((name) => read(`.github/actions/${name}/action.yml`))]) {
    assert.doesNotMatch(text, /npm (?:run )?(?:test(?::browser)?)(?:\s|$)|unittest discover|tests\/contracts\/\w+_mutations/);
  }
  const gate = read(".github/scripts/release_gate.py");
  assert.match(gate, /problems \+= pr_approval_problems\(env, github_get, evidence\)/);
  assert.equal(jobs.gate.permissions["pull-requests"], "read");
});
