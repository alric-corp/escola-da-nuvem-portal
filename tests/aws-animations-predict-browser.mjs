// O2 usa os eventos reais da simulação. Os estados esperados abaixo independem da opção escolhida.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createRequire } from "node:module";
import path from "node:path";
import { elasticLoadBalancingAnimation as alb } from "../frontend/data/aws-library/animations/elastic-load-balancing.js";
import { ec2AutoScalingAnimation as asg } from "../frontend/data/aws-library/animations/ec2-auto-scaling.js";
import { route53DnsFailoverAnimation as dns } from "../frontend/data/aws-library/animations/route-53-dns-failover.js";
import { vpcInternetGatewayAnimation as igw } from "../frontend/data/aws-library/animations/vpc-internet-gateway.js";
import { vpcNatGatewayAnimation as nat } from "../frontend/data/aws-library/animations/vpc-nat-gateway.js";

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || "playwright");
const release = "http://127.0.0.1/releases/o2/";
const dist = path.resolve("frontend/dist");
const cases = [
  [alb, /B marcado como não saudável/, /B recuperado e reintegrado/],
  [asg, /desejada para 4.*3 atendem/, /desejada para 5.*3 atendem/],
  [dns, /consulta atendida pelo cache/, /consulta autoritativa realizada/],
  [igw, /Conectividade bloqueada/, /Conectividade pública estabelecida/],
  [nat, /Saída traduzida pelo Public NAT Gateway/, /Requisição de saída bloqueada/],
];

let browser;
before(async () => { browser = await chromium.launch(); });
after(async () => { await browser?.close(); });

async function openPage(t, mobile = false) {
  const page = await browser.newPage(mobile ? {
    viewport: { width: 320, height: 844 }, isMobile: true, hasTouch: true, colorScheme: "dark", reducedMotion: "reduce",
  } : { colorScheme: "light" });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  t.after(async () => {
    await page.close();
    assert.deepEqual(errors, []);
  });
  // O navegador só recebe os arquivos do build local, sem servidor ou tráfego externo.
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (!url.href.startsWith(release) || route.request().method() !== "GET") {
      errors.push(url.pathname);
      return route.abort();
    }
    const file = path.resolve(dist, url.pathname.slice(new URL(release).pathname.length) || "index.html");
    assert.ok(file.startsWith(dist + path.sep));
    return route.fulfill({ path: file });
  });
  if (mobile) {
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Page.setFontSizes", { fontSizes: { standard: 32, fixed: 26 } });
  }
  return page;
}

async function openDemo(page, model) {
  const route = "clf-c02/" + model.service.slug;
  await page.goto(release + "?" + new URLSearchParams({ demo: "1", biblioteca: route }));
  const opener = page.locator(`[data-aws-anim-open="${model.id}"]`);
  await opener.waitFor(); // A ficha só libera o conteúdo quando o diagrama está pronto.
  await opener.press("Enter");
  const wb = page.locator(`[data-aws-anim-workbench="${model.id}"]`);
  await wb.locator("[data-anim-prediction] fieldset").waitFor();
  await page.evaluate(() => document.fonts.ready);
  assert.equal(new URL(page.url()).searchParams.get("biblioteca"), route);
  assert.equal(await wb.locator('[data-anim-cmd="toggle-play"]').getAttribute("aria-pressed"), "false");
  return wb;
}

async function assertReading(area) {
  const metrics = await area.evaluate((node) => {
    const lum = (color) => {
      const [r, g, b] = color.match(/[\d.]+/g).slice(0, 3).map((value) => {
        const c = Number(value) / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const text = node.querySelector("label, p");
    let panel = text;
    while (getComputedStyle(panel).backgroundColor === "rgba(0, 0, 0, 0)") panel = panel.parentElement;
    const [dark, light] = [getComputedStyle(text).color, getComputedStyle(panel).backgroundColor].map(lum).sort((a, b) => a - b);
    return {
      contrast: (light + 0.05) / (dark + 0.05),
      fits: node.scrollWidth <= node.clientWidth + 1 && document.documentElement.scrollWidth <= innerWidth,
    };
  });
  assert.ok(metrics.fits && metrics.contrast >= 4.5, JSON.stringify(metrics));
}

async function checkPrediction(wb, round, mobile) {
  const area = wb.locator("[data-anim-prediction]");
  const result = area.locator("[data-prediction-result]");
  const run = area.locator("[data-prediction-test]");
  const radios = area.getByRole("radio");
  assert.equal(await radios.count(), round.options.length);
  assert.equal(await area.locator("input:checked").count(), 0);
  assert.ok(await run.isDisabled());
  assert.ok((await area.innerText()).includes(round.question));
  await assertReading(area);
  const index = mobile ? round.correct : (round.correct + 1) % round.options.length;
  const choice = area.getByRole("radio", { name: round.options[index], exact: true });
  if (mobile) await choice.tap();
  else {
    await radios.nth((index + round.options.length - 1) % round.options.length).press("ArrowRight");
    await wb.page().keyboard.press("Tab");
    assert.ok(await run.evaluate((el) => document.activeElement === el));
  }
  assert.ok(await choice.isChecked());
  assert.equal(await result.count(), 0);
  assert.ok(!(await area.innerText()).includes(round.explanation));
  const status = wb.locator('[data-anim-live][role="status"][aria-live="polite"]');
  const liveNode = await status.elementHandle();
  const before = await status.textContent();
  assert.equal(before, "", "A previsão não deve anunciar o resultado anterior");
  if (mobile) await run.tap();
  else await wb.page().keyboard.press("Enter");
  const comparison = await result.innerText();
  for (const text of [round.options[index], round.options[round.correct], round.explanation]) {
    assert.ok(comparison.includes(text), comparison);
  }
  assert.notEqual(await status.textContent(), before);
  assert.ok(await status.evaluate((el, previous) => el === previous, liveNode));
  assert.ok(await area.evaluate((node) => {
    const focus = document.activeElement;
    const rect = focus.getBoundingClientRect();
    return node.contains(focus) && rect.top >= 0 && focus.contains(document.elementFromPoint(rect.x + 4, rect.top + 4));
  }), "Foco visível após comparar");
  await assertReading(result);
  assert.equal(await wb.page().evaluate(async () => (await import("./aws-animations-timeline.js")).activeTimelineCount()), 0);
}

test("O2 · teclado nas cinco experiências compara hipóteses divergentes com o cenário em pausa", async (t) => {
  const page = await openPage(t);
  for (const [model, first, second] of cases) {
    const wb = await openDemo(page, model);
    const storage = () => page.evaluate(() => JSON.stringify([{ ...localStorage }, { ...sessionStorage }]));
    const original = await storage();
    assert.equal(await page.locator("html").getAttribute("data-theme"), "light");
    for (const [round, outcome] of [[model.prediction, first], [model.prediction.variation, second]]) {
      if (round !== model.prediction) await wb.locator("[data-prediction-vary]").press("Enter");
      await checkPrediction(wb, round, false);
      assert.match(await wb.locator(".aws-anim-experiment .aws-anim-outcome").innerText(), outcome);
    }
    assert.equal(await wb.locator("[data-prediction-vary]").count(), 0);
    assert.equal(await storage(), original, "a previsão não deixa dados no navegador");
    assert.ok((await wb.locator(".aws-anim-footer").innerText()).includes(model.reflectionQuestion.prompt));
    if (model === dns) {
      await wb.locator('[data-anim-cmd="restart"]').press("Enter");
      await wb.locator('[data-anim-cmd="confirm-restart"]').press("Enter");
      assert.equal(await wb.locator("[data-prediction-result], input:checked").count(), 0);
      assert.equal(await wb.getByRole("radio").count(), model.prediction.options.length);
      assert.match(await wb.locator("[data-anim-live]").textContent(), /Demonstração reiniciada.*Etapa 1/);
    }
    await page.keyboard.press("Escape");
    assert.equal(await page.evaluate(() => document.activeElement.dataset.awsAnimOpen), model.id);
  }
});

async function checkInspector(wb) {
  const metrics = await wb.evaluate((node) => ({
    width: document.documentElement.scrollWidth,
    font: getComputedStyle(document.documentElement).fontSize,
    clipped: [...node.querySelectorAll(".aws-anim-address")]
      .filter((ip) => ip.getBoundingClientRect().width > ip.parentElement.clientWidth + 1)
      .map((ip) => ip.textContent),
  }));
  assert.deepEqual(metrics, { width: 320, font: "32px", clipped: [] });
}

test("O2 · alternativa estática mantém as duas previsões por toque em 320 px, Escuro, 200% e movimento reduzido", async (t) => {
  const page = await openPage(t, true);
  for (const [model] of cases) {
    const wb = await openDemo(page, model);
    assert.deepEqual(await page.evaluate(() => [
      innerWidth, getComputedStyle(document.documentElement).fontSize, document.documentElement.dataset.theme,
    ]), [320, "32px", "dark"]);
    assert.ok(await wb.locator('[data-anim-cmd="toggle-play"]').isDisabled());
    const toggle = wb.locator('[data-anim-cmd="toggle-static"]');
    await toggle.tap();
    await checkPrediction(wb, model.prediction, true);
    await toggle.tap();
    await checkInspector(wb);
    await toggle.tap();
    await wb.locator("[data-prediction-vary]").tap();
    await checkPrediction(wb, model.prediction.variation, true);
    assert.ok(await wb.locator("[data-anim-static-equivalent]").isVisible());
    await toggle.tap();
    await checkInspector(wb);
    assert.ok(await wb.locator("[data-prediction-result]").isVisible());
    assert.ok(await wb.locator('[data-anim-cmd="toggle-play"]').isDisabled());
  }
});

// O Orca com Firefox só diz se a previsão estava certa quando o botão ainda existe ao processar a troca de foco.
// Retirar o botão na mesma tarefa, antes ou depois de focar o título, cala o acerto. Por isso a pergunta sai em seguida.
test("H3 (#186): o foco passa direto de Testar previsão ao resultado, no acerto e no erro, nos dois modos", async (t) => {
  const page = await openPage(t);
  for (const [model] of cases) {
    for (const mode of ["interativo", "estático"]) {
      const wb = await openDemo(page, model);
      if (mode === "estático") await wb.locator('[data-anim-cmd="toggle-static"]').press("Enter");
      const area = wb.locator("[data-anim-prediction]");
      await area.evaluate((node) => {
        window.focusTrail = [];
        node.addEventListener("focusin", ({ target, relatedTarget: from }) => {
          const entry = { to: target.textContent.trim(), from: from?.textContent.trim() ?? null };
          window.focusTrail.push(entry);
          // Os temporizadores vencem em ordem: 50 ms depois do foco, o botão ainda precisa existir para o leitor de tela.
          setTimeout(() => { entry.alive = Boolean(from?.isConnected && from.checkVisibility({ visibilityProperty: true })); }, 50);
        });
      });
      for (const [round, hit] of [[model.prediction, true], [model.prediction.variation, false]]) {
        const where = `${model.id}, ${mode}, ${hit ? "acerto" : "erro"}`;
        if (round !== model.prediction) await wb.locator("[data-prediction-vary]").press("Enter");
        const index = hit ? round.correct : (round.correct + 1) % round.options.length;
        await area.getByRole("radio", { name: round.options[index], exact: true }).check();
        const run = wb.locator("[data-prediction-test]");
        await run.focus();
        await page.evaluate(() => { window.focusTrail.length = 0; });
        await page.keyboard.press("Enter");
        const title = hit ? "Você previu o resultado" : "O resultado foi diferente";
        await page.waitForFunction(() => "alive" in (window.focusTrail[0] ?? {}));
        assert.deepEqual(await page.evaluate(() => window.focusTrail), [{ to: title, from: "Testar previsão", alive: true }], where);
        // A pergunta já saiu da tela e logo sai do documento, sem mexer no foco.
        await wb.locator("[data-anim-prediction] fieldset").waitFor({ state: "detached" });
        assert.deepEqual(await wb.evaluate((node) => ({
          focused: document.activeElement === node.querySelector("[data-prediction-result] h4"),
          blocks: node.querySelector("[data-anim-prediction]").childElementCount,
        })), { focused: true, blocks: 1 }, where);
        // O resultado do cenário continua na região viva, sem repetir o acerto.
        const live = await wb.locator("[data-anim-live]").textContent();
        assert.ok(live && !live.includes(title), where);
        // A próxima ação está a um Tab.
        await page.keyboard.press("Tab");
        assert.equal(await page.evaluate(() => document.activeElement.hasAttribute("data-prediction-observe")), true, where);
      }
      await page.keyboard.press("Escape");
    }
  }
});

test("O2 · pular mantém os controles livres e reiniciar permite outra previsão sem vazamento entre sequências", async (t) => {
  const page = await openPage(t);
  const wb = await openDemo(page, dns);
  await wb.locator("[data-prediction-skip]").press("Enter");
  assert.equal(await wb.getByRole("radio").count(), 0);
  assert.equal(await wb.locator("[data-prediction-result]").count(), 0);
  assert.match(await wb.locator(".aws-anim-step-counter").innerText(), /Etapa 1 de/);
  await wb.locator('[data-anim-cmd="next-step"]').press("Enter");
  assert.match(await wb.locator(".aws-anim-step-counter").innerText(), /Etapa 2 de/);
  await wb.locator('[data-anim-cmd="restart"]').press("Enter");
  await wb.getByRole("radio").first().press("Space");
  await wb.locator('[data-anim-sequence="dns-failover"]').press("Enter");
  assert.equal(await wb.getByRole("radio").count(), 0);
  await wb.locator('[data-anim-sequence="dns-resolution"]').press("Enter");
  assert.equal(await wb.locator("[data-anim-live]").textContent(), "");
  assert.equal(await wb.getByRole("radio").count(), dns.prediction.options.length);
  assert.equal(await wb.locator("input:checked").count(), 0);
});

test("H1 (#186) · no “E se…?” do NAT, título, inspetor e painel apontam a mesma rota ausente em 1280 px e em 320 px a 200%", async (t) => {
  for (const mobile of [false, true]) {
    const page = await openPage(t, mobile);
    const wb = await openDemo(page, nat);
    await checkPrediction(wb, nat.prediction, mobile);
    const vary = wb.locator("[data-prediction-vary]");
    if (mobile) await vary.tap();
    else await vary.press("Enter");
    await checkPrediction(wb, nat.prediction.variation, mobile);

    assert.match(await wb.getByRole("region", { name: "Inspeção de endereços IP" }).innerText(), /O NAT Gateway existe, mas a tabela de rotas da sub-rede privada não possui a rota/);
    assert.equal(await wb.locator(".aws-anim-step-counter").innerText(), "Etapa 1 de 7 · Falta a rota até o NAT Gateway (saída indisponível)");
    assert.match(await wb.locator(".aws-anim-svg").getAttribute("aria-label"), /Etapa 1: Falta a rota até o NAT Gateway/);
    assert.equal(await wb.locator('[data-edge-id="ec2-nat"] .aws-anim-edge-label text').textContent(), "Sem rota 0.0.0.0/0 → NAT");
    const panel = await wb.getByRole("region", { name: "Explicação da etapa atual" }).innerText();
    assert.match(panel, /O NAT Gateway está ativo, mas a tabela de rotas da sub-rede privada não tem a rota/);
    assert.doesNotMatch(panel, /não há NAT Gateway|nem NAT Gateway/);
    if (mobile) await checkInspector(wb);

    // A pílula "Sem NAT" leva ao cenário que de fato não tem NAT Gateway, com os textos de ausência.
    const pill = wb.locator('[data-anim-step="0"]');
    if (mobile) await pill.tap();
    else await pill.press("Enter");
    assert.equal(await wb.locator(".aws-anim-step-counter").innerText(), "Etapa 1 de 7 · Sem NAT Gateway (saída indisponível)");
    assert.match(await wb.getByRole("region", { name: "Explicação da etapa atual" }).innerText(), /não há NAT Gateway nem rota/);
  }
});

async function openCustomPage(t, { width, height, colorScheme = "light", reducedMotion = "no-preference", fontScale = 1, hasTouch = false }) {
  const page = await browser.newPage({
    viewport: { width, height },
    colorScheme,
    reducedMotion,
    hasTouch,
    isMobile: hasTouch,
    locale: "pt-BR",
  });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  t.after(async () => {
    await page.close();
    assert.deepEqual(errors, []);
  });
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (!url.href.startsWith(release) || route.request().method() !== "GET") {
      errors.push(url.pathname);
      return route.abort();
    }
    const file = path.resolve(dist, url.pathname.slice(new URL(release).pathname.length) || "index.html");
    assert.ok(file.startsWith(dist + path.sep));
    return route.fulfill({ path: file });
  });
  if (fontScale !== 1) {
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Page.enable");
    await cdp.send("Page.setFontSizes", { fontSizes: { standard: Math.round(16 * fontScale), fixed: Math.round(13 * fontScale) } });
  }
  return page;
}

test("P2-199-1 (#186 V1.1): pós-previsão preserva introdução sem interpor antes do diagrama e Ver no diagrama alcança o SVG por mouse e teclado", async (t) => {
  const page = await openCustomPage(t, { width: 1440, height: 900, colorScheme: "light" });
  for (const [index, [model]] of cases.entries()) {
    const useKeyboard = index >= 2;
    const wb = await openDemo(page, model);
    const radios = wb.locator('[data-anim-prediction] input[type="radio"]');
    await radios.first().check();
    const testBtn = wb.locator("[data-prediction-test]");
    if (useKeyboard) await testBtn.press("Enter");
    else await testBtn.click();
    await wb.locator("[data-prediction-result]").waitFor();

    const postState = await wb.evaluate((node) => {
      const h4 = node.querySelector("[data-prediction-result] h4");
      const h4Rect = h4.getBoundingClientRect();
      const body = node.querySelector("[data-anim-body]");
      const intro = node.querySelector("[data-anim-introduction]");
      const relation = body.compareDocumentPosition(intro);
      return {
        activeTag: document.activeElement?.tagName,
        activeInResult: document.activeElement === h4,
        h4Visible: h4Rect.top >= 0 && h4Rect.bottom <= innerHeight,
        introAfterBody: Boolean(relation & Node.DOCUMENT_POSITION_FOLLOWING),
        introVisible: !intro.hidden,
        hasObjective: intro.textContent.includes("Objetivo de aprendizagem:"),
        hasObserveBtn: !!node.querySelector("[data-prediction-observe]"),
      };
    });
    assert.deepEqual(postState, {
      activeTag: "H4",
      activeInResult: true,
      h4Visible: true,
      introAfterBody: true,
      introVisible: true,
      hasObjective: true,
      hasObserveBtn: true,
    }, `${model.id}: estado imediatamente após Testar previsão`);

    const observeBtn = wb.locator("[data-prediction-observe]");
    assert.equal(await observeBtn.innerText(), "Ver no diagrama");
    const box = await observeBtn.boundingBox();
    assert.ok(box.height >= 44, `${model.id}: alvo >= 44 px`);

    if (useKeyboard) await observeBtn.press("Enter");
    else await observeBtn.click();

    const afterObserve = await wb.evaluate((node, kbd) => {
      const svg = node.querySelector(".aws-anim-svg-scroll");
      const sr = svg.getBoundingClientRect();
      const style = getComputedStyle(svg);
      return {
        focused: document.activeElement === svg,
        fullyVisible: sr.top >= 0 && sr.bottom <= innerHeight,
        fitsWidth: document.documentElement.scrollWidth <= innerWidth,
        outlineOk: !kbd || (style.outlineStyle === "solid" && parseFloat(style.outlineWidth) >= 2),
      };
    }, useKeyboard);
    assert.deepEqual(afterObserve, {
      focused: true,
      fullyVisible: true,
      fitsWidth: true,
      outlineOk: true,
    }, `${model.id}: Ver no diagrama via ${useKeyboard ? "teclado" : "mouse"}`);
  }
});

test("P2-199-1 (#186 V1.1): toque a 390/320 px @ 200%, movimento reduzido e sincronização dinâmica com Ver equivalente estático", async (t) => {
  const mobile390 = await openCustomPage(t, { width: 390, height: 844, colorScheme: "dark", fontScale: 2, hasTouch: true });
  const wbNat = await openDemo(mobile390, nat);
  await wbNat.locator('[data-anim-prediction] input[type="radio"]').first().tap();
  await wbNat.locator("[data-prediction-test]").tap();
  await wbNat.locator("[data-prediction-result]").waitFor();
  const btn390 = wbNat.locator("[data-prediction-observe]");
  assert.ok((await btn390.boundingBox()).height >= 44);
  await btn390.tap();
  assert.deepEqual(await wbNat.evaluate((node) => {
    const svg = node.querySelector(".aws-anim-svg-scroll");
    const sr = svg.getBoundingClientRect();
    return {
      focused: document.activeElement === svg,
      fullyVisible: sr.top >= 0 && sr.bottom <= innerHeight,
      scrollWidth: document.documentElement.scrollWidth,
    };
  }), { focused: true, fullyVisible: true, scrollWidth: 390 });

  const mobile320 = await openCustomPage(t, {
    width: 320, height: 800, colorScheme: "dark", reducedMotion: "reduce", fontScale: 2, hasTouch: true,
  });
  const wbAlb = await openDemo(mobile320, alb);
  assert.ok(await wbAlb.locator('[data-anim-cmd="toggle-play"]').isDisabled());
  await wbAlb.locator('[data-anim-prediction] input[type="radio"]').first().tap();
  await wbAlb.locator("[data-prediction-test]").tap();
  await wbAlb.locator("[data-prediction-result]").waitFor();
  assert.equal(await wbAlb.evaluate(() => document.activeElement?.tagName), "H4");

  const observeBtn = wbAlb.locator("[data-prediction-observe]");
  assert.equal(await observeBtn.innerText(), "Ver no diagrama");
  await observeBtn.tap();
  assert.equal(await wbAlb.evaluate((node) => {
    const svg = node.querySelector(".aws-anim-svg-scroll");
    const sr = svg.getBoundingClientRect();
    return document.activeElement === svg && sr.top >= 0 && sr.bottom <= innerHeight;
  }), true);

  await wbAlb.locator('[data-anim-cmd="toggle-static"]').tap();
  assert.equal(await observeBtn.innerText(), "Ver equivalente estático");
  await observeBtn.tap();
  assert.deepEqual(await wbAlb.evaluate((node) => {
    const heading = node.querySelector(".aws-anim-static-title");
    const r = heading?.getBoundingClientRect();
    return {
      isHeading: heading?.tagName === "H4",
      focused: !!heading && document.activeElement === heading,
      inViewport: !!r && r.top >= 0 && r.bottom <= innerHeight,
      scrollWidth: document.documentElement.scrollWidth,
    };
  }), { isHeading: true, focused: true, inViewport: true, scrollWidth: 320 });

  // Na variação E se...? em modo estático, o rótulo e o foco no equivalente estático são preservados.
  await wbAlb.locator("[data-prediction-vary]").tap();
  await wbAlb.locator('[data-anim-prediction] input[type="radio"]').first().tap();
  await wbAlb.locator("[data-prediction-test]").tap();
  assert.equal(await observeBtn.innerText(), "Ver equivalente estático");
  await observeBtn.tap();
  assert.equal(await wbAlb.evaluate((node) => document.activeElement === node.querySelector(".aws-anim-static-title")), true);

  await wbAlb.locator('[data-anim-cmd="toggle-static"]').tap();
  assert.equal(await observeBtn.innerText(), "Ver no diagrama");
});

test("P2-199-1 / P2 Orca (#186): Ver equivalente estático foca título nomeado em h4 com descrição intacta e preservação no re-render", async (t) => {
  // Desktop Claro: reproduz o cenário exato do NAT Gateway e valida todas as 5 experiências em modo estático.
  const desktop = await openCustomPage(t, { width: 1440, height: 900, colorScheme: "light" });
  for (const [model] of cases) {
    const wb = await openDemo(desktop, model);
    await wb.locator('[data-anim-cmd="toggle-static"]').press("Enter");
    await wb.locator('[data-anim-prediction] input[type="radio"]').first().check();
    await wb.locator("[data-prediction-test]").press("Enter");
    await wb.locator("[data-prediction-result]").waitFor();
    await desktop.keyboard.press("Tab");
    assert.equal(await desktop.evaluate(() => document.activeElement?.textContent?.trim()), "Ver equivalente estático");
    await desktop.keyboard.press("Enter");

    const titleLoc = wb.locator(".aws-anim-static-title");
    await titleLoc.waitFor();
    const ariaText = await titleLoc.ariaSnapshot();
    assert.match(ariaText, /heading "Equivalente estático acessível" \[level=4\]/, `${model.id}: título estático precisa ser heading nível 4`);
    // Sem região envolvente duplicando o mesmo nome.
    assert.equal(await wb.locator('[data-anim-static-equivalent][role="region"]').count(), 0);

    const state = await wb.evaluate((node, summaryText) => {
      const staticView = node.querySelector("[data-anim-static-equivalent]");
      const heading = staticView?.querySelector(".aws-anim-static-title");
      const intro = staticView?.querySelector(".aws-anim-static-intro");
      const hr = heading?.getBoundingClientRect();
      const style = heading ? getComputedStyle(heading) : null;
      const hit = hr ? document.elementFromPoint(hr.left + 4, hr.top + 4) : null;
      return {
        tag: document.activeElement?.tagName,
        focused: !!heading && document.activeElement === heading,
        visible: !!hr && hr.top >= 0 && hr.bottom <= innerHeight,
        notCovered: !!hit && !!heading && (heading === hit || heading.contains(hit)),
        outlineOk: !!style && style.outlineStyle === "solid" && parseFloat(style.outlineWidth) >= 2,
        nextIsIntro: heading?.nextElementSibling === intro,
        introStartsWithSummary: intro?.textContent?.trim().startsWith(summaryText),
        introRepeatsHeading: intro?.textContent?.includes("Equivalente estático acessível"),
        fitsWidth: document.documentElement.scrollWidth <= innerWidth,
      };
    }, model.staticAlternative.summary);

    assert.deepEqual(state, {
      tag: "H4",
      focused: true,
      visible: true,
      notCovered: true,
      outlineOk: true,
      nextIsIntro: true,
      introStartsWithSummary: true,
      introRepeatsHeading: false,
      fitsWidth: true,
    }, `${model.id}: destino estático semanticamente nomeado e ordem de leitura preservada`);
  }

  // Preservação de foco no re-render (alteração de preferência de movimento) e navegação NAT a 320 px @ 200% Escuro.
  const mobileNat = await openCustomPage(t, {
    width: 320, height: 800, colorScheme: "dark", reducedMotion: "reduce", fontScale: 2, hasTouch: true,
  });
  const wbNat = await openDemo(mobileNat, nat);
  await wbNat.locator('[data-anim-cmd="toggle-static"]').tap();
  await wbNat.locator('[data-anim-prediction] input[type="radio"]').first().tap();
  await wbNat.locator("[data-prediction-test]").tap();
  await mobileNat.keyboard.press("Tab");
  await mobileNat.keyboard.press("Enter");

  const mobileState = await wbNat.evaluate((node) => {
    const heading = node.querySelector(".aws-anim-static-title");
    const r = heading?.getBoundingClientRect();
    const bottomNav = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--bottom-nav-height")) || 0;
    const hit = r ? document.elementFromPoint(r.left + 4, r.top + 4) : null;
    const broken = [];
    if (heading) {
      const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
      for (let tn = walker.nextNode(); tn; tn = walker.nextNode()) {
        for (const m of tn.data.matchAll(/[^\s]+/g)) {
          const range = document.createRange();
          range.setStart(tn, m.index);
          range.setEnd(tn, m.index + m[0].length);
          const tops = new Set([...range.getClientRects()].filter((x) => x.width > 0).map((x) => Math.round(x.top)));
          if (tops.size > 1 && !m[0].includes("-")) broken.push(m[0]);
        }
      }
    }
    return {
      focused: !!heading && document.activeElement === heading,
      visibleAboveBar: !!r && r.top >= 0 && r.bottom <= innerHeight - bottomNav,
      notCovered: !!hit && !!heading && (heading === hit || heading.contains(hit)),
      brokenHeadingWords: broken.length,
      scrollWidth: document.documentElement.scrollWidth,
    };
  });
  assert.deepEqual(mobileState, {
    focused: true,
    visibleAboveBar: true,
    notCovered: true,
    brokenHeadingWords: 0,
    scrollWidth: 320,
  });

  // Novo render com foco no título estático (ex.: mudança de preferência de movimento) não perde o foco.
  await mobileNat.emulateMedia({ reducedMotion: "no-preference" });
  assert.equal(
    await wbNat.evaluate((node) => document.activeElement === node.querySelector(".aws-anim-static-title")),
    true,
    "foco em .aws-anim-static-title deve sobreviver a re-renderização",
  );
  // Modo interativo ("Ver no diagrama") continua intacto após retorno ao diagrama.
  await wbNat.locator('[data-anim-cmd="toggle-static"]').tap();
  assert.equal(await wbNat.locator("[data-prediction-observe]").innerText(), "Ver no diagrama");
  await wbNat.locator("[data-prediction-observe]").press("Enter");
  assert.equal(await wbNat.evaluate((node) => document.activeElement === node.querySelector(".aws-anim-svg-scroll")), true);
});
