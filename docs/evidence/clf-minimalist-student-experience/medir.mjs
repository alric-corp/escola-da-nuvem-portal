import { test } from "node:test";
import { mkdir, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const evidence = process.env.EDN_V4_EVIDENCE;
const source = pathToFileURL(resolve(process.env.EDN_V4_SOURCE || process.cwd()) + "/");
const { learningFixture, learner } = await import(new URL("tests/fixtures/learning-browser.mjs", source));
const { practiceExamsFor } = await import(new URL("frontend/practice-content.js", source));
const { finishPractice, freshPractice, practiceKey, startPractice } = await import(new URL("frontend/practice.js", source));
const ready = (page) => page.locator("#learning-sync-status [role=status]").filter({ hasText: /^Sincronizado$/ }).waitFor();

async function setTextSize(context, page, zoom) {
  if (zoom === 1) return;
  const cdp = await context.newCDPSession(page);
  await cdp.send("Page.enable");
  await cdp.send("Page.setFontSizes", { fontSizes: { standard: 16 * zoom, fixed: 13 * zoom } });
}

async function capture(page, name) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    document.activeElement?.blur();
    window.scrollTo(0, 0);
  });
  await page.screenshot({ path: join(evidence, name + ".jpg"), quality: 83, animations: "disabled" });
}

test("mede Jornada, Biblioteca e navegação com uma conta sintética", async (t) => {
  await mkdir(evidence, { recursive: true });
  const online = await learningFixture(t);
  const local = await learningFixture(t, { enabled: false });
  const results = {};
  for (const [key, width, height, zoom, colorScheme] of [
    ["desktop", 1440, 900, 1, "light"], ["celular", 390, 844, 1, "light"], ["320-200", 320, 640, 2, "dark"],
  ]) {
    const context = await online.context("v4-" + key, {}, { viewport: { width, height }, colorScheme });
    const page = await context.newPage();
    await setTextSize(context, page, zoom);
    await page.goto(online.origin + "/?jornada=clf-c02");
    await page.getByRole("heading", { name: "Minha jornada de estudos", exact: true, level: 1 }).waitFor();
    await ready(page);
    await page.locator(".study-journey-plan .button.primary").waitFor();
    await capture(page, "jornada-vazia-" + key);
    results[key] = { jornada: await page.evaluate(() => {
      const $ = (value) => document.querySelector(value);
      const early = $(".study-journey-plan .study-journey-next h3")?.textContent;
      const rect = $(".study-journey-plan .button.primary").getBoundingClientRect();
      const statCards = [...document.querySelectorAll(".study-journey-stats > div")].filter((node) =>
        node.getClientRects().length && getComputedStyle(node).backgroundColor !== "rgba(0, 0, 0, 0)");
      return { viewport: innerWidth, documento: document.documentElement.scrollWidth, fonteRaiz: getComputedStyle(document.documentElement).fontSize,
        acaoY: Math.round(rect.top), titulosDaLeitura: [...document.querySelectorAll(".study-journey :is(h3, a)")]
          .filter((node) => node.textContent.trim() === early).length,
        cartoesNumericosVisiveis: statCards.length,
        analiseAberta: $("#study-journey-evidence")?.open,
        resumoDeDominio: Boolean($(".study-journey-domain-summary")) };
    }) };

    await page.goto(online.origin + "/?biblioteca=clf-c02");
    const catalog = page.locator("#aws-library-discovery");
    await catalog.waitFor();
    await ready(page);
    await capture(page, "catalogo-" + key);
    results[key].catalogo = await page.evaluate(() => {
      const root = document.querySelector(".aws-library-page");
      const rect = (input) => input?.getClientRects().length ? Math.round(input.getBoundingClientRect().top) : null;
      const search = root.querySelector("#aws-library-search");
      const challenge = [...root.querySelectorAll("[data-aws-challenge-suggestion]")].find((item) => item.textContent.includes("Explorar desafios conceituais"));
      const domain = root.querySelectorAll(".aws-discovery-domain");
      const listed = [...root.querySelectorAll("#aws-library-results [data-aws-discovery-ref]")].filter((node) => node.checkVisibility({contentVisibilityAuto: true}));
      return { buscaY: rect(search), desafioY: rect(challenge), dominios: domain.length,
        dominiosAbertos: [...domain].filter((item) => item.open).length, resultadosVisiveis: listed.length,
        controlesAntesDaBusca: [...root.querySelectorAll("a, button, input, summary")].filter((node) =>
          node.getClientRects().length && node !== search && node.compareDocumentPosition(search) & Node.DOCUMENT_POSITION_FOLLOWING).length };
    });
    const input = page.getByRole("searchbox", { name: "Buscar na Biblioteca" });
    await input.fill("EFS");
    await catalog.locator('[data-aws-discovery-ref="s:efs"]').first().waitFor();
    results[key].catalogo.efsBusca = await catalog.locator('[data-aws-discovery-ref="s:efs"]').first().isVisible();
    await input.fill("");
    const domain = catalog.getByText("Tecnologia e serviços da nuvem", { exact: true });
    await domain.click();
    await catalog.getByText(/3\.6 · Identificar serviços AWS de armazenamento/).click();
    await catalog.locator('[data-aws-discovery-ref="s:efs"]').first().waitFor();
    results[key].catalogo.efsPorTarefa = true;

    await page.goto(online.origin + "/?biblioteca=clf-c02/ec2");
    await page.locator("main .aws-library-detail h1").waitFor();
    await ready(page);
    await capture(page, "ec2-" + key);
    results[key].ficha = await page.evaluate(() => {
      const page = document.querySelector(".aws-library-page");
      const h = [...page.querySelectorAll("h2, h3")].find((node) => /^O que é/.test(node.textContent.trim()));
      const select = document.querySelector("#cohort");
      const current = select.selectedOptions[0].textContent;
      const styles = getComputedStyle(select);
      const canvas = document.createElement("canvas").getContext("2d");
      canvas.font = [styles.fontWeight, styles.fontSize, styles.fontFamily].join(" ");
      return { tituloY: Math.round(page.querySelector("h1").getBoundingClientRect().top),
        oQueEY: h ? Math.round(h.getBoundingClientRect().top) : null,
        topoMenuH: matchMedia("(max-width: 760px)").matches ? Math.round(document.querySelector(".sidebar").getBoundingClientRect().height) : null,
        sincronizacaoH: Math.round(document.querySelector("#learning-sync-status").getBoundingClientRect().height),
        navegacaoCelular: matchMedia("(max-width: 760px)").matches ? document.documentElement.dataset.bottomNav : null,
        turma: { texto: current, fonte: styles.fontFamily, largura: Math.round(select.getBoundingClientRect().width),
          textoPx: Math.round(canvas.measureText(current).width) },
        documento: document.documentElement.scrollWidth, viewport: innerWidth };
    });
    await context.close();
  }

  let now = Date.now() - 60_000;
  const [study, exam] = practiceExamsFor("clf-c02", "easy");
  const subject = "v4-atividade";
  const records = {};
  for (const [bank, mode] of [[study, "study"], [exam, "exam"]]) {
    const { id } = bank;
    const attempt = freshPractice(id);
    const question = bank.questions.find((item) => item.correct.length === 1);
    startPractice(attempt, { questionIds: [question.id], mode, shuffle: false }, now);
    attempt.current.answers[question.id] = question.correct;
    finishPractice(attempt, now + 1000);
    records[practiceKey(learner(subject).email, id)] = attempt;
    now += 10_000;
  }
  const historical = await local.open(subject, "?jornada=clf-c02", records, { viewport: { width: 1440, height: 900 } });
  await historical.page.getByRole("region", { name: "O que estudar hoje" }).waitFor();
  await capture(historical.page, "jornada-historico-desktop");
  const details = historical.page.locator("#study-journey-evidence");
  await details.locator(":scope > summary").click();
  await details.getByText("2 tentativas no recorte", { exact: true }).waitFor();
  results.historico = { total: 2, analiseAbre: true, resumoAntesDeAbrir: await historical.page.locator(".study-journey-domain-summary").count() > 0 };

  const staffContext = await online.context("v4-instrutor");
  await staffContext.route(online.origin + "/me", (route) => route.fulfill({ json: { ...learner("v4-instrutor"), roles: ["instructor"] } }));
  const staff = await staffContext.newPage();
  await staff.goto(online.origin + "/?biblioteca=clf-c02");
  await staff.locator(".aws-library-catalog-tools").waitFor();
  results.perfis = { aluno: "organização por tarefas", instrutor: "catálogo por categorias preservado" };
  await writeFile(join(evidence, "medicoes.json"), JSON.stringify(results, null, 2) + "\n");
});
