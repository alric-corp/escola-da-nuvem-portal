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
  await page.clock.install();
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
        // A navegação e a abertura da animação mantêm o relógio em execução.
        // Pausamos somente durante a retirada da pergunta.
        const now = await page.evaluate(() => Date.now());
        await page.clock.pauseAt(now + 30_000);
        await page.evaluate(() => { window.focusTrail.length = 0; });
        await page.keyboard.press("Enter");
        const title = hit ? "Você previu o resultado" : "O resultado foi diferente";
        // Enquanto a pergunta espera a retirada, ela não aparece nem entra na ordem de Tab.
        assert.deepEqual(await area.evaluate((node) => {
          const question = node.querySelector("fieldset")?.closest("[data-anim-prediction] > *");
          return question && { opacity: getComputedStyle(question).opacity, tabStops: [...question.querySelectorAll("input, button")].filter((control) => control.tabIndex >= 0).length };
        }), { opacity: "0", tabStops: 0 }, where);
        await page.clock.runFor(50);
        assert.deepEqual(await page.evaluate(() => window.focusTrail), [{ to: title, from: "Testar previsão", alive: true }], where);
        assert.ok(await area.locator("[data-prediction-result] h4").evaluate((node) => node === document.activeElement), where);
        // O resultado do cenário continua na região viva, sem repetir o acerto.
        const live = await wb.locator("[data-anim-live]").textContent();
        assert.ok(live && !live.includes(title), where);

        // O relógio fica parado durante os três Tabs, com a pergunta ainda presente no DOM.
        for (let tab = 1; tab <= 3; tab += 1) {
          await page.keyboard.press("Tab");
          assert.ok(await area.locator("fieldset").evaluate((node) => !node.contains(document.activeElement)),
            `${where}: Tab ${tab} não volta à pergunta`);
          if (tab === 1) {
            assert.equal(await page.evaluate(() => document.activeElement.hasAttribute("data-prediction-observe")), true, where);
          }
        }
        const focusAfterTabs = await page.evaluateHandle(() => document.activeElement);
        await page.clock.runFor(449);
        assert.equal(await area.locator("fieldset").count(), 1, where);
        await page.clock.runFor(1);
        assert.equal(await area.locator("fieldset").count(), 0, where);
        assert.deepEqual(await area.evaluate((node, focused) => ({
          focused: document.activeElement === focused,
          blocks: node.childElementCount,
        }), focusAfterTabs), { focused: true, blocks: 1 }, where);
        await focusAfterTabs.dispose();
        await page.clock.resume();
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

    // A pílula "Sem saída" leva ao cenário que de fato não tem NAT Gateway, com os textos de ausência.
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

// H2 (#186): o equivalente estático acompanha a atividade. A leitura abaixo usa os mesmos blocos nos dois modos e, no
// interativo, tira do próprio desenho as conexões ativas e as bloqueadas.
async function readScenario(wb, model) {
  const seen = await wb.locator("[data-anim-body]").evaluate((body) => {
    const text = (node) => node?.textContent.replace(/\s+/g, " ").trim() ?? null;
    const all = (selector) => [...body.querySelectorAll(selector)].map(text);
    return {
      step: text(body.querySelector(".aws-anim-step-counter")),
      outcome: text(body.querySelector(".aws-anim-outcome:not(.aws-anim-restart-note)")),
      components: all('[aria-label="Resumo textual dos componentes nesta etapa"] > li'),
      widgets: all(".aws-anim-widgets :is(h4, dt, dd, tr, .aws-anim-widget-note)"),
      panel: Object.fromEntries([...body.querySelectorAll(".aws-anim-step-grid > div")].map((div) => [text(div.querySelector("h4")), text(div.querySelector("p"))])),
      drawn: [...body.querySelectorAll(".aws-anim-edge")].filter((edge) => edge.dataset.edgeKind !== "control"
        && (edge.dataset.active || edge.dataset.edgeKind === "blocked")).map((edge) => [edge.dataset.edgeId, edge.dataset.edgeKind === "blocked"]),
      connections: [...body.querySelectorAll('[aria-label="Resumo textual das conexões nesta etapa"] > li')].map((li) => [...li.children].map(text)),
    };
  });
  const { topology } = (model.sequences || [model]).find((sequence) => !model.sequences || sequence.id === model.prediction.sequenceId);
  const title = (id) => topology.nodes.find((node) => node.id === id).title;
  seen.drawn = seen.drawn.map(([id, blocked]) => {
    const edge = topology.edges.find((item) => item.id === id);
    return { from: title(edge.from), to: title(edge.to), blocked };
  });
  return seen;
}

async function compareModes(wb, model, phase) {
  const toggle = wb.locator('[data-anim-cmd="toggle-static"]');
  const label = `${model.id}, ${phase}`;
  const session = () => wb.evaluate((node) => {
    const result = node.querySelector("[data-prediction-result] dl")?.textContent ?? null;
    const form = result ? null : node.querySelector("[data-anim-prediction] fieldset");
    return {
      result,
      question: form?.querySelector("legend").textContent ?? null,
      checked: form?.querySelector("input:checked")?.value ?? null,
      vary: Boolean(node.querySelector("[data-prediction-vary]")),
      live: node.querySelector("[data-anim-live]").textContent,
    };
  });
  assert.equal(await wb.locator("[data-anim-static-equivalent]").count(), 1, label);
  const before = await session();
  const written = await readScenario(wb, model);
  await toggle.press("Enter");
  const drawn = await readScenario(wb, model);
  assert.deepEqual(await session(), before, `${label}: ir ao interativo preserva a atividade`);
  await toggle.press("Enter");
  assert.deepEqual(await session(), before, `${label}: voltar ao estático preserva a atividade`);
  assert.ok(await toggle.evaluate((node) => node === document.activeElement), `${label}: foco no botão de alternar`);
  assert.deepEqual(await readScenario(wb, model), written, `${label}: o texto não muda ao ir e voltar`);

  if (before.question) {
    assert.equal(before.live, "", `${label}: região viva vazia com pergunta pendente`);
    delete drawn.panel["Por que isso acontece"]; // Com pergunta pendente, a explicação espera o teste.
  }
  for (const key of ["step", "outcome", "components", "widgets", "panel"]) {
    assert.deepEqual(written[key], drawn[key], `${label}: ${key} igual ao modo interativo`);
  }
  assert.ok(written.components.length, label);
  for (const { from, to, blocked } of drawn.drawn) {
    assert.ok(written.connections.some(([ends, text]) => ends.startsWith(`${from} → `) && ends.split(" → ")[1].includes(to)
      && text.startsWith("✕ Bloqueada") === blocked), `${label}: ${from} → ${to} em texto: ${JSON.stringify(written.connections)}`);
  }
  assert.equal(written.connections.some(([, text]) => text.startsWith("✕")), drawn.drawn.some(({ blocked }) => blocked), label);
  return written;
}

const otherSteps = (model, current) => (model.sequences || [model])[0].steps.filter((step) => !current.includes(step.title));
const pathOf = (model, current) => [
  ...model.staticAlternative.rows.flatMap(([, , action, outcome]) => [action, outcome]),
  ...otherSteps(model, current).flatMap((step) => [step.happening, step.resultExplanation]),
];

test("H2 (#186): em cada fase das cinco experiências, o texto estático traz o estado que o diagrama mostra", async (t) => {
  const page = await openCustomPage(t, { width: 1440, height: 900 });
  for (const [index, [model]] of cases.entries()) {
    const wb = await openDemo(page, model);
    await wb.locator('[data-anim-cmd="toggle-static"]').press("Enter");
    await compareModes(wb, model, "antes de escolher");
    // Metade das experiências erra a primeira e acerta a segunda; a outra metade faz o contrário.
    for (const [turn, round] of [model.prediction, model.prediction.variation].entries()) {
      const phase = turn ? "“E se…?”" : "1ª previsão";
      if (turn) {
        await wb.locator("[data-prediction-vary]").press("Enter");
        assert.ok(await wb.getByRole("radio").first().evaluate((node) => node === document.activeElement), `${model.id}: foco na pergunta`);
        await compareModes(wb, model, `${phase} antes de escolher`);
      }
      const right = (index + turn) % 2 === 1;
      const choice = right ? round.correct : (round.correct + 1) % round.options.length;
      await wb.getByRole("radio").nth(choice).press("Space");
      const marked = await compareModes(wb, model, `${phase} com opção marcada`);
      assert.equal(await wb.locator("input:checked").getAttribute("value"), String(choice));
      await wb.locator("[data-prediction-test]").press("Enter");
      assert.equal(await wb.locator("[data-prediction-result] h4").innerText(), right ? "Você previu o resultado" : "O resultado foi diferente");
      const tested = await compareModes(wb, model, `${phase} com resultado`);
      assert.notDeepEqual([tested.step, tested.components, tested.widgets], [marked.step, marked.components, marked.widgets],
        `${model.id}, ${phase}: o teste muda o estado descrito`);
    }
    assert.ok(await wb.getByRole("heading", { name: "Percurso guiado completo, a partir das condições iniciais" }).isVisible());
  }
});

test("H2 (#186): o Auto Scaling com limite 4 é descrito com 4, 3 e 4 depois da 1ª previsão e com 5, 3 e 5 depois da 2ª", async (t) => {
  const page = await openCustomPage(t, { width: 1440, height: 900 });
  const wb = await openDemo(page, asg);
  const toggle = wb.locator('[data-anim-cmd="toggle-static"]');
  const capacity = () => wb.locator(".aws-anim-capacity-grid > div").evaluateAll((items) => Object.fromEntries(
    items.map((item) => [item.querySelector("dt").textContent, Number(item.querySelector("dd").textContent)])));
  await toggle.click();
  for (const [max, choice] of [[4, 0], [5, 2]]) {
    if (max === 5) await wb.locator("[data-prediction-vary]").click();
    await wb.getByRole("radio").nth(choice).check();
    await wb.locator("[data-prediction-test]").click();
    const expected = { "Mínima": 3, "Desejada": max, "Disponíveis (InService)": 3, "Máxima": max };
    const text = await wb.locator("[data-anim-static-equivalent]").innerText();
    if (max === 4) assert.doesNotMatch(text, /máximo 5|Máx 5|de 3 para 5|Desejada \(5\)/, "nada visível contradiz o limite 4");
    assert.match(text, new RegExp(`Mín 3 · Desejada ${max} · Máx ${max}`));
    assert.deepEqual(await capacity(), expected, `estático com limite ${max}`);
    await toggle.click();
    assert.deepEqual(await capacity(), expected, `interativo com limite ${max}`);
    await toggle.click();
  }
});

test("H2 (#186): antes de cada tentativa, nem o texto nem a árvore de acessibilidade entregam a resposta, inclusive por Ver equivalente estático", async (t) => {
  const page = await openCustomPage(t, { width: 1440, height: 900 });
  for (const [model] of cases) {
    const wb = await openDemo(page, model);
    const { prediction } = model;
    const area = wb.locator("[data-anim-static-equivalent]");
    const assertHidden = async (rounds, phase) => {
      const [step = ""] = await area.locator(".aws-anim-step-counter").allInnerTexts();
      const readings = { texto: await area.innerText(), acessibilidade: await area.ariaSnapshot() };
      for (const [source, reading] of Object.entries(readings)) {
        for (const secret of [...rounds.flatMap((round) => [round.explanation, round.options[round.correct]]), ...pathOf(model, step)]) {
          assert.ok(!reading.includes(secret), `${model.id}, ${phase}, ${source}: “${secret}”`);
        }
      }
      return readings;
    };
    await wb.locator('[data-anim-cmd="toggle-static"]').press("Enter");
    const waiting = await assertHidden([prediction, prediction.variation], "1ª previsão sem teste");
    assert.ok(!waiting.texto.includes(model.staticAlternative.summary), `${model.id}: o resumo pode conter a resposta`);
    assert.match(waiting.texto, /etapas em texto aparecem depois que você testar ou pular a previsão/);
    assert.ok(!waiting.texto.includes("Por que isso acontece"), model.id);

    await wb.getByRole("radio").first().check();
    await wb.locator("[data-prediction-test]").press("Enter");
    // Critério da certificação do #290: o botão leva ao texto sem expor a resposta do “E se…?” seguinte.
    await wb.locator("[data-prediction-observe]").press("Enter");
    assert.ok(await wb.locator(".aws-anim-static-title").evaluate((node) => node === document.activeElement));
    const observed = await assertHidden([prediction.variation], "Ver equivalente estático antes do “E se…?”");
    assert.ok(observed.acessibilidade.includes("Contém a resposta do “E se…?”"), `${model.id}: aviso no resumo recolhido`);
    for (const secret of [prediction.variation.explanation, ...model.staticAlternative.rows.map(([, , , outcome]) => outcome)]) {
      assert.ok(!(await wb.ariaSnapshot()).includes(secret), `${model.id}: seguir lendo a demonstração não expõe “${secret}”`);
    }
    // Quem abre o aviso por vontade própria recebe o percurso. Isso também prova que a leitura acima enxergaria as linhas.
    await area.locator("summary").press("Enter");
    const opened = await area.ariaSnapshot();
    for (const [, , action] of model.staticAlternative.rows) assert.ok(opened.includes(action), `${model.id}: ${action}`);

    await wb.locator("[data-prediction-vary]").press("Enter");
    await assertHidden([prediction.variation], "“E se…?” sem teste");
    assert.equal(await area.locator("details").count(), 0);
    await wb.getByRole("radio").first().check();
    await wb.locator("[data-prediction-test]").press("Enter");
    assert.ok(await area.locator(".aws-anim-static-states").isVisible(), `${model.id}: percurso visível no fim`);
  }
});

test("H2 (#186): pular libera o percurso, anuncia uma vez e mantém o estado; a sequência sem previsão já abre com ele", async (t) => {
  const page = await openCustomPage(t, { width: 1440, height: 900 });
  for (const [model] of cases) {
    for (const afterFirst of [false, true]) {
      const wb = await openDemo(page, model);
      await wb.locator('[data-anim-cmd="toggle-static"]').press("Enter");
      if (afterFirst) {
        await wb.getByRole("radio").first().check();
        await wb.locator("[data-prediction-test]").press("Enter");
        await wb.locator("[data-prediction-vary]").press("Enter");
      }
      const before = await readScenario(wb, model);
      await wb.locator("[data-anim-live]").evaluate((live) => {
        globalThis.heard = [];
        new MutationObserver(() => heard.push(live.textContent)).observe(live, { childList: true, characterData: true, subtree: true });
      });
      await wb.locator("[data-prediction-skip]").press("Enter");
      const label = `${model.id}, pular ${afterFirst ? "o “E se…?”" : "a 1ª previsão"}`;
      const after = await readScenario(wb, model);
      assert.ok(after.panel["Por que isso acontece"], label);
      delete after.panel["Por que isso acontece"];
      assert.deepEqual(after, before, label);
      const heard = await page.evaluate(() => globalThis.heard);
      assert.equal(heard.length, 1, `${label}: um anúncio, ${JSON.stringify(heard)}`);
      assert.ok(heard[0].length > 0, label);
      assert.ok(await wb.locator('[data-anim-cmd="toggle-static"]').evaluate((node) => node === document.activeElement), `${label}: foco nos controles`);
      assert.equal(await wb.locator("details.aws-anim-static-path").count(), 0, label);
      assert.equal(await wb.locator(".aws-anim-static-states > li").count(), model.staticAlternative.rows.length, label);
      await page.keyboard.press("Escape");
    }
  }

  const wb = await openDemo(page, dns);
  await wb.locator('[data-anim-cmd="toggle-static"]').press("Enter");
  await wb.locator('[data-anim-sequence="dns-failover"]').press("Enter");
  const text = await wb.locator("[data-anim-static-equivalent]").innerText();
  assert.match(text, /Estado atual do cenário\s+Etapa 1 de 5 · Operação normal no destino primário/);
  assert.match(text, /Amazon Route 53 → Destino Primário\s+Verificação de saúde/);
  assert.match(text, /Percurso guiado completo, a partir das condições iniciais/);
  await wb.locator('[data-anim-sequence="dns-resolution"]').press("Enter");
  assert.equal(await wb.locator(".aws-anim-static-path").count(), 0, "a previsão volta a segurar o percurso");
});

test("H2 (#186): Reiniciar no modo estático pede a mesma confirmação e devolve a previsão sem sair do texto", async (t) => {
  const page = await openCustomPage(t, { width: 1440, height: 900 });
  const wb = await openDemo(page, asg);
  await wb.locator('[data-anim-cmd="toggle-static"]').press("Enter");
  await wb.getByRole("radio").first().check();
  await wb.locator("[data-prediction-test]").press("Enter");
  const restart = wb.getByRole("button", { name: "Reiniciar", exact: true });
  assert.equal(await restart.count(), 1, "a leitura estática permite refazer a previsão");
  await wb.locator(".aws-anim-static-path > summary").press("Enter");
  await restart.press("Enter");
  const keep = wb.getByRole("button", { name: "Manter configuração" });
  assert.ok(await keep.evaluate((node) => node === document.activeElement));
  await keep.press("Enter");
  assert.ok(await restart.evaluate((node) => node === document.activeElement), "cancelar devolve o foco");
  assert.match(await wb.locator(".aws-anim-static-state").innerText(), /Desejada 4 · Máx 4/);
  assert.ok(await wb.locator(".aws-anim-static-states").isVisible(), "o percurso aberto continua aberto");
  await restart.press("Enter");
  await wb.getByRole("button", { name: "Confirmar reinício" }).press("Enter");
  assert.ok(await restart.evaluate((node) => node === document.activeElement));
  assert.equal(await wb.getByRole("radio").count(), asg.prediction.options.length);
  assert.equal(await wb.locator("input:checked, [data-prediction-result], .aws-anim-static-path").count(), 0);
  assert.match(await wb.locator(".aws-anim-static-state").innerText(), /Etapa 1 de 8 · Operação normal[\s\S]*Desejada 3 · Máx 5/);
  assert.match(await wb.locator("[data-anim-live]").textContent(), /^Demonstração reiniciada\. Etapa 1 de 8/);
});

test("H2 (#186): a 320 px com texto a 200%, Claro e Escuro, por toque e sem movimento, o texto cabe inteiro em todas as fases", async (t) => {
  for (const colorScheme of ["light", "dark"]) {
    const page = await openCustomPage(t, { width: 320, height: 800, colorScheme, reducedMotion: "reduce", fontScale: 2, hasTouch: true });
    for (const [model] of cases) {
      const wb = await openDemo(page, model);
      const check = async (phase) => {
        const metrics = await wb.locator("[data-anim-static-equivalent]").evaluate((root) => {
          const texts = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
          const range = new Range();
          const wrong = [];
          let measured = 0;
          while (texts.nextNode()) {
            const node = texts.currentNode;
            // Na tabela empilhada, o cabeçalho fica recortado em 1 px, só para o leitor de tela.
            if (node.parentElement.closest("thead")?.clientWidth <= 1) continue;
            for (const word of node.data.matchAll(/(?:\d{1,3}\.){3}\d{1,3}(?:\/\d{1,2})?|\p{L}[\p{L}\p{M}\p{N}]+/gu)) {
              range.setStart(node, word.index);
              range.setEnd(node, word.index + word[0].length);
              const rects = [...range.getClientRects()].filter((rect) => rect.width > 1);
              if (rects.length) measured++;
              if (new Set(rects.map((rect) => Math.round(rect.top))).size > 1
                || rects.some((rect) => rect.left < 0 || rect.right > innerWidth)) wrong.push(word[0]);
            }
          }
          return { wrong, measured: measured > 60, state: Boolean(root.querySelector("[data-anim-static-state]")), width: document.documentElement.scrollWidth, theme: document.documentElement.dataset.theme };
        });
        assert.deepEqual(metrics, { wrong: [], measured: true, state: true, width: 320, theme: colorScheme }, `${model.id}, ${phase}`);
      };
      await wb.locator('[data-anim-cmd="toggle-static"]').tap();
      await check("1ª previsão pendente");
      for (const round of [model.prediction, model.prediction.variation]) {
        if (round !== model.prediction) {
          await wb.locator(".aws-anim-static-path > summary").tap();
          await check("percurso aberto por toque");
          await wb.locator("[data-prediction-vary]").tap();
          await check("“E se…?” pendente");
        }
        await wb.getByRole("radio").nth(round.correct).tap();
        await wb.locator("[data-prediction-test]").tap();
        await check("com resultado");
      }
    }
  }
});
