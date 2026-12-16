// Nomes por extenso das peças (#257 etapa 2) no navegador. A peça que é o próprio serviço mostra o título da ficha da
// Biblioteca (#103) na paleta, na peça posicionada, na prévia do arrasto, na lista, no nome acessível, no anúncio e no retorno.
// Também mede se os nomes longos cabem sem palavra partida e sem conteúdo escondido.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { after, before, test } from "node:test";
import { challengeOptionName } from "../frontend/aws-challenges.js";
import { challengePath } from "../frontend/aws-challenges-navigation.js";
import { challengeSolutions } from "../frontend/data/aws-challenges/contract.js";
import { challengeDefinitions } from "../frontend/data/aws-challenges/registry.js";
import { brokenWords } from "./fixtures/aws-challenges/broken-words.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const dist = path.resolve("frontend/dist");
const release = "/releases/nomes-teste/";
const mime = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".css": "text/css",
  ".svg": "image/svg+xml", ".woff2": "font/woff2", ".png": "image/png" };
const server = createServer(async (request, response) => {
  const { pathname } = new URL(request.url, "http://localhost");
  if (!pathname.startsWith(release)) return response.writeHead(404).end();
  const file = path.resolve(dist, pathname.slice(release.length) || "index.html");
  if (!file.startsWith(dist + path.sep)) return response.writeHead(403).end();
  try {
    const body = await readFile(file);
    response.writeHead(200, { "Content-Type": mime[path.extname(file)] ?? "application/octet-stream" }).end(body);
  } catch { response.writeHead(404).end(); }
});

const integration = challengeDefinitions.get("clf-integracao-aplicacoes");
const databases = challengeDefinitions.get("clf-escolha-bancos-de-dados");
const blocks = challengeDefinitions.get("clf-armazenamento-objetos-blocos-arquivos");
const compute = challengeDefinitions.get("clf-escolha-computacao");
const storage = challengeDefinitions.get("clf-armazenamento-custos");
const order = (definition) => definition.layout.paletteOrder ?? definition.options.map(({ id }) => id);
const shown = (definition, id) => challengeOptionName(definition.options.find((option) => option.id === id));
const firstSolution = (definition) => Object.entries(challengeSolutions(definition)).map(([slot, [option]]) => [slot, option]);
let browser, origin;

before(async () => {
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  origin = "http://127.0.0.1:" + server.address().port;
  browser = await chromium.launch({ headless: true });
});
after(async () => {
  await browser?.close();
  if (server.listening) await new Promise((resolve) => server.close(resolve));
});

async function open(t, { width = 1440, height = 1000, zoom = false, scheme = "light" } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, colorScheme: scheme, locale: "pt-BR" });
  const page = await ctx.newPage();
  page.setDefaultTimeout(10000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("response", (response) => {
    if (response.status() >= 400 && !new URL(response.url()).pathname.startsWith("/api/")) errors.push(response.url());
  });
  t.after(async () => {
    await ctx.close();
    assert.deepEqual(errors, []);
  });
  await ctx.route("**/*", async (intercept) => {
    const url = new URL(intercept.request().url());
    if (url.origin !== origin) {
      errors.push(url.href);
      return intercept.abort();
    }
    if (url.pathname === release + "demo.js") {
      const fixture = await readFile(path.join(dist, "demo.js"), "utf8");
      return intercept.fulfill({ contentType: "text/javascript", body: fixture.replaceAll("BRSA0267", "DEMO101") });
    }
    return intercept.continue();
  });
  if (zoom) {
    const cdp = await ctx.newCDPSession(page);
    await cdp.send("Page.enable");
    await cdp.send("Page.setFontSizes", { fontSizes: { standard: 32, fixed: 26 } });
  }
  return page;
}

async function openChallenge(page, definition) {
  await page.goto(origin + release + "?demo=1&" + new URLSearchParams({ biblioteca: challengePath(definition.id) }));
  await page.getByRole("heading", { name: definition.title, exact: true }).waitFor();
  await page.locator(".aws-challenge-workspace").waitFor();
}

const option = (page, id) => page.locator(`[data-challenge-option="${id}"]`);
const target = (page, id) => page.locator(`[data-challenge-slot="${id}"]`);
const list = (page, id) => page.locator(`[data-challenge-list="${id}"]`);
const live = (page) => page.locator("[data-challenge-live]").textContent();
const palette = (page, definition) => page.getByRole("group", { name: definition.layout.paletteTitle, exact: true });
const slotTitle = (definition, id) => definition.slots.find((slot) => slot.id === id).title;
const listLabels = (page, slot) => list(page, slot).evaluate((select) => [...select.options].slice(1).map((item) => item.textContent));

async function openList(page) {
  const summary = page.getByText("Responder por lista", { exact: true });
  if (!(await summary.evaluate((node) => node.parentElement.open))) await summary.click();
}

test("V1 em diagrama: paleta, peça posicionada, arrasto, lista, nome acessível, anúncio e retorno usam o nome da Biblioteca", async (t) => {
  const page = await open(t);
  await openChallenge(page, integration);
  // Paleta: o nome acessível de cada peça é o nome exibido, na ordem da paleta; a expansão leva lang="en".
  const names = await palette(page, integration).getByRole("button").evaluateAll((buttons) => buttons.map((button) => button.textContent.trim()));
  assert.deepEqual(names, order(integration).map((id) => shown(integration, id)));
  assert.equal(await palette(page, integration).getByRole("button", { name: "Amazon SQS (Simple Queue Service)", exact: true }).count(), 1);
  assert.equal(await option(page, "sqs").locator('[lang="en"]').textContent(), "Simple Queue Service");
  assert.equal(await option(page, "lambda").locator('[lang="en"]').count(), 0);
  // Prévia do arrasto, cancelada com Esc: mostra o mesmo nome e não posiciona.
  await option(page, "ec2").scrollIntoViewIfNeeded();
  const grip = await option(page, "ec2").boundingBox();
  await page.mouse.move(grip.x + grip.width / 2, grip.y + grip.height / 2);
  await page.mouse.down();
  await page.mouse.move(grip.x + grip.width / 2 + 40, grip.y + grip.height / 2 + 40, { steps: 6 });
  try {
    assert.equal((await page.locator(".aws-challenge-drag-preview").textContent()).trim(), "Amazon EC2 (Elastic Compute Cloud)");
    await page.keyboard.press("Escape");
  } finally {
    await page.mouse.up();
  }
  assert.equal(await page.locator("[data-filled]").count(), 0);
  // Seleção, peça posicionada, nome acessível da posição e anúncio.
  await option(page, "sqs").click();
  assert.equal(await page.locator("[data-challenge-selection]").textContent(), "Amazon SQS (Simple Queue Service) selecionado. Escolha uma posição.");
  await target(page, "fila").click();
  assert.equal((await target(page, "fila").textContent()).trim(), "Amazon SQS (Simple Queue Service)");
  assert.ok((await target(page, "fila").textContent()).includes(integration.options.find(({ id }) => id === "sqs").name));
  assert.equal(await page.getByRole("button", { name: "Retenção em fila, Amazon SQS (Simple Queue Service)", exact: true }).count(), 1);
  assert.equal(await live(page), "Amazon SQS (Simple Queue Service) em Retenção em fila. A peça saiu da paleta.");
  // Lista: rótulos das opções e a escolha mostrada junto ao controle.
  await openList(page);
  for (const { id } of integration.slots) assert.deepEqual(await listLabels(page, id), order(integration).map((option) => shown(integration, option)), id);
  assert.equal(await page.locator('[data-challenge-list-choice="fila"]').textContent(), "Amazon SQS (Simple Queue Service)");
  await list(page, "distribuicao").selectOption("sns");
  assert.equal(await page.locator('[data-challenge-list-choice="distribuicao"]').textContent(), "Amazon SNS (Simple Notification Service)");
  assert.equal(await live(page), "Amazon SNS (Simple Notification Service) em Distribuição de eventos. A peça saiu da paleta.");
  await list(page, "processamento").selectOption("ec2");
  // Antes de validar, nenhum sinal de resultado.
  assert.equal(await page.locator(".aws-challenge-workspace [data-outcome]").count(), 0);
  await page.getByRole("button", { name: "Validar solução", exact: true }).click();
  const results = page.locator("[data-challenge-result] .aws-challenge-result-card");
  await results.first().waitFor();
  assert.deepEqual(await results.locator(".aws-challenge-result-choice").evaluateAll((items) => items.map((item) => item.textContent.trim())),
    ["Amazon SNS (Simple Notification Service)", "Amazon SQS (Simple Queue Service)", "Amazon EC2 (Elastic Compute Cloud)"]);
  assert.match(await results.nth(0).textContent(), /Opções que atendem aos requisitos Amazon SNS \(Simple Notification Service\) ou Amazon EventBridge\./);
  assert.match(await results.nth(1).textContent(), /Opções que atendem aos requisitos Amazon SQS \(Simple Queue Service\)\./);
});

test("as três formas da ficha: nome curto (RDS), por extenso com sigla (DMS, SCT) e sem a marca (S3, EBS, EFS)", async (t) => {
  const page = await open(t);
  await openChallenge(page, databases);
  for (const [id, name] of [["rds", "Amazon RDS (Relational Database Service)"], ["dms", "AWS DMS (Database Migration Service)"],
    ["sct", "AWS SCT (Schema Conversion Tool)"], ["dynamodb", "Amazon DynamoDB"], ["ec2-banco", "Banco instalado no Amazon EC2"]]) {
    assert.equal(await palette(page, databases).getByRole("button", { name, exact: true }).count(), 1, id);
  }
  // Teclado: a peça escolhida por Enter mostra o mesmo nome na posição e no anúncio.
  const [slot] = Object.entries(challengeSolutions(databases)).find(([, ids]) => ids.includes("dms"));
  await option(page, "dms").focus();
  await page.keyboard.press("Enter");
  await target(page, slot).focus();
  await page.keyboard.press("Enter");
  assert.equal(await page.getByRole("button", { name: `${slotTitle(databases, slot)}, AWS DMS (Database Migration Service)`, exact: true }).count(), 1);
  assert.equal(await live(page), `AWS DMS (Database Migration Service) em ${slotTitle(databases, slot)}.`);

  await openChallenge(page, blocks);
  for (const [id, name] of [["s3", "Amazon S3 (Simple Storage Service)"], ["ebs", "Amazon EBS (Elastic Block Store)"],
    ["efs", "Amazon EFS (Elastic File System)"], ["fsx-windows", "FSx Windows"], ["instance-store", "EC2 Instance Store"]]) {
    assert.equal(await palette(page, blocks).getByRole("button", { name, exact: true }).count(), 1, id);
  }
  await openList(page);
  for (const [slotId, choice] of firstSolution(blocks)) await list(page, slotId).selectOption(choice);
  for (const [slotId, choice] of firstSolution(blocks)) {
    assert.equal((await target(page, slotId).textContent()).trim(), shown(blocks, choice), slotId);
    assert.equal(await page.locator(`[data-challenge-list-choice="${slotId}"]`).textContent(), shown(blocks, choice), slotId);
  }
  await page.getByRole("button", { name: "Validar solução", exact: true }).click();
  await page.getByRole("heading", { name: "A solução atende a todos os requisitos", exact: true }).waitFor();
});

test("o V1 em cartões, sem serviço com expansão entre as peças, mostra os nomes do módulo", async (t) => {
  const page = await open(t);
  await openChallenge(page, storage);
  const names = await palette(page, storage).getByRole("button").evaluateAll((buttons) => buttons.map((button) => button.textContent.trim()));
  assert.deepEqual(names, order(storage).map((id) => storage.options.find((option) => option.id === id).name));
  assert.equal(await page.locator('.aws-challenge-workspace [lang="en"]').count(), 0);
});

// Nomes longos em 320, 390, 1024 e 1440 px, texto a 100% e 200%, Claro e Escuro: nenhuma palavra partida, nenhum nome cortado
// e nenhuma rolagem lateral, com a paleta, as peças posicionadas e a escolha da lista à vista.
const names = ".aws-challenge-option:not([hidden]) > span:last-child, .aws-challenge-target[data-filled] > span:last-child, [data-challenge-list-choice]:not([hidden])";
for (const scheme of ["light", "dark"]) {
  test(`nomes por extenso cabem em 320, 390, 1024 e 1440 px com texto a 100% e 200% (${scheme})`, async (t) => {
    for (const width of [320, 390, 1024, 1440]) {
      for (const zoom of [false, true]) {
        const page = await open(t, { width, height: 900, zoom, scheme });
        for (const definition of [compute, integration]) {
          const cell = `${definition.id}, ${width} px, texto ${zoom ? "200%" : "100%"}, ${scheme}`;
          await openChallenge(page, definition);
          await openList(page);
          // Só a primeira posição por lista: o resto da paleta continua à vista (no V1 de uso único, a peça sai).
          const [[slot, choice]] = firstSolution(definition);
          await list(page, slot).selectOption(choice);
          // A página inteira: nomes, cenário e descrições. A 1024 px, a descrição "Relatório noturno" de clf-escolha-computacao
          // partia "processamento" no Chromium do Linux até o recuo do diagrama em colunas estreitas (#257, achado da Codex OP 1).
          assert.deepEqual(await page.locator("[data-challenge-root]").evaluate(brokenWords), [], cell);
          const clipped = await page.locator(names).evaluateAll((nodes) => nodes
            .filter((node) => node.scrollWidth > node.clientWidth + 1 || node.getBoundingClientRect().right > node.closest("button, label").getBoundingClientRect().right + 1)
            .map((node) => node.textContent));
          assert.deepEqual(clipped, [], cell);
          assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), cell);
          assert.equal((await target(page, slot).textContent()).trim(), shown(definition, choice), cell);
        }
        await page.context().close();
      }
    }
  });
}

// A 1024 px com texto a 100%, o diagrama fica em colunas estreitas, logo acima de 45rem de contêiner: é o ponto mais apertado
// dessa faixa. Nenhum desafio em diagrama pode partir palavra no meio ali. No Chromium do Linux, "processamento",
// "armazenamento" e "antecipadamente" partiam antes do recuo e da hifenização dos títulos (#257).
for (const scheme of ["light", "dark"]) {
  test(`a 1024 px, nenhum dos desafios em diagrama parte palavra no meio (${scheme})`, async (t) => {
    const page = await open(t, { width: 1024, height: 900, scheme });
    const diagrams = [...challengeDefinitions.values()].filter((definition) => definition.layout.kind === "diagram");
    assert.ok(diagrams.length > 0);
    for (const definition of diagrams) {
      await openChallenge(page, definition);
      assert.deepEqual(await page.locator("[data-challenge-root]").evaluate(brokenWords), [], definition.id);
    }
  });
}
