// Testes determinísticos do motor declarativo de animações interativas AWS e das cinco experiências CLF-C02.
// Valida modelo pedagógico, máquina de estados, controle temporal, SVG, limites técnicos e acessibilidade estática.

import assert from "node:assert/strict";
import test from "node:test";

globalThis.location = { hostname: "portal.test", search: "", href: "https://portal.test/" };

const { awsIconCatalog } = await import("../frontend/assets/aws-icons/catalog.js");
const { awsLibraryCertifications } = await import("../frontend/data/aws-library/index.js");
const { fundamentalDomains, getFundamental } = await import("../frontend/data/aws-library/clf-c02/fundamentals/index.js");
const { getComparison } = await import("../frontend/aws-comparisons/index.js");
const {
  ALLOWED_SPEEDS,
  isOfficialAwsDocUrl,
  validateExperienceModel,
} = await import("../frontend/aws-animations-schema.js");
const { createAnimationMachine } = await import("../frontend/aws-animations-machine.js");
const { activeTimelineCount, createTimelineController, disposeAllTimelines } = await import("../frontend/aws-animations-timeline.js");
const { pointAlongPolyline, renderPacketsMarkup, renderPredictionResult, renderWorkbenchShell } = await import("../frontend/aws-animations-renderer.js");
const {
  animationsForReference,
  hasInteractiveAnimations,
  interactiveAnimationCatalog,
  renderInteractiveSection,
} = await import("../frontend/aws-animations-catalog.js");

const { elasticLoadBalancingAnimation } = await import("../frontend/data/aws-library/animations/elastic-load-balancing.js");
const { ec2AutoScalingAnimation } = await import("../frontend/data/aws-library/animations/ec2-auto-scaling.js");
const { route53DnsFailoverAnimation } = await import("../frontend/data/aws-library/animations/route-53-dns-failover.js");
const { vpcInternetGatewayAnimation } = await import("../frontend/data/aws-library/animations/vpc-internet-gateway.js");
const { vpcNatGatewayAnimation } = await import("../frontend/data/aws-library/animations/vpc-nat-gateway.js");

const ALL_MODELS = [
  elasticLoadBalancingAnimation,
  ec2AutoScalingAnimation,
  route53DnsFailoverAnimation,
  vpcInternetGatewayAnimation,
  vpcNatGatewayAnimation,
];

const [clf] = awsLibraryCertifications;
const validTasks = new Set(fundamentalDomains.flatMap((d) => d.tasks.map((t) => t.id)));
const validServices = new Set(clf.services.map((s) => s.slug));

test("catálogo e os cinco modelos declarativos cumprem o contrato pedagógico, referências AWS e vínculos canônicos", () => {
  assert.equal(ALL_MODELS.length, 5);
  assert.deepEqual(
    interactiveAnimationCatalog.map((item) => item.id),
    ALL_MODELS.map((model) => model.id),
  );

  for (const model of ALL_MODELS) {
    assert.equal(validateExperienceModel(model), model);
    const catalogEntry = interactiveAnimationCatalog.find((entry) => entry.id === model.id);
    assert.ok(catalogEntry, model.id);
    assert.equal(catalogEntry.version, model.version);
    assert.equal(catalogEntry.teaser, model.teaser);
    assert.deepEqual(catalogEntry.tasks, model.tasks);
    assert.deepEqual(catalogEntry.relatedRefs, model.relatedRefs);

    assert.ok(validServices.has(model.service.slug), `${model.id}: serviço canônico ${model.service.slug}`);
    for (const task of model.tasks) {
      assert.ok(validTasks.has(task), `${model.id}: tarefa ${task}`);
    }
    for (const ref of model.relatedRefs) {
      const [kind, slug] = ref.split(":");
      if (kind === "s") assert.ok(validServices.has(slug), `${model.id} -> ${ref}`);
      else if (kind === "f") assert.ok(getFundamental(slug), `${model.id} -> ${ref}`);
      else if (kind === "c") assert.ok(getComparison(slug), `${model.id} -> ${ref}`);
      assert.ok(hasInteractiveAnimations(ref));
      assert.ok(animationsForReference(ref).some((entry) => entry.id === model.id));
    }

    for (const participant of model.participants) {
      const [family, iconSlug] = participant.icon;
      assert.ok(awsIconCatalog[family]?.[iconSlug], `${model.id}: ícone ${family}/${iconSlug}`);
    }
    for (const { url } of model.references) {
      assert.equal(isOfficialAwsDocUrl(url), true, `${model.id}: URL ${url}`);
    }
  }

  assert.equal(hasInteractiveAnimations("s:s3"), false);
  assert.equal(renderInteractiveSection("s:s3"), "");
  assert.match(renderInteractiveSection("s:vpc"), /Explore como funciona/);
});

test("validador rejeita modelos incompletos, referências não oficiais e topologias fora do viewBox", () => {
  assert.throws(() => validateExperienceModel(null), /inválido/);
  assert.throws(
    () => validateExperienceModel({ ...elasticLoadBalancingAnimation, references: [{ label: "Blog externo", url: "https://example.com/doc" }] }),
    /referência não oficial/,
  );
  assert.throws(
    () => validateExperienceModel({
      ...elasticLoadBalancingAnimation,
      topology: {
        ...elasticLoadBalancingAnimation.topology,
        nodes: [{ id: "fora", title: "Fora", icon: ["resources", "users"], at: [9999, 9999] }, ...elasticLoadBalancingAnimation.topology.nodes],
      },
    }),
    /fora da área segura/,
  );
});

test("a previsão é opcional e rejeita perguntas ambíguas e roteiros fora da sequência", () => {
  const model = route53DnsFailoverAnimation;
  const { prediction, ...without } = model;
  assert.equal(validateExperienceModel(without), without);
  const invalid = [
    { sequenceId: "desconhecida" }, { stepId: "inexistente" }, { question: " " },
    { options: ["só"] }, { options: ["A", "B", "C", "D"] }, { options: ["A", " A"] },
    { correct: -1 }, { correct: prediction.options.length }, { correct: 0.5 }, { explanation: "" },
    { events: [] }, { events: ["reset-scenario"] }, { events: ["query-failover"] },
    { observed: {} }, { observed: { semRegistro: true } }, { observed: { mode: 1 } },
    { variation: { ...prediction.variation, correct: 9 } },
    { variation: { ...prediction.variation, stepId: prediction.stepId } },
  ];
  for (const change of invalid) {
    assert.throws(() => validateExperienceModel({ ...model, prediction: { ...prediction, ...change } }),
      /prediction|previsão|variação/, JSON.stringify(change));
  }
});

test("as duas previsões em cada experiência dependem do estado real, inclusive sem movimento", () => {
  for (const model of ALL_MODELS) {
    const { prediction } = model;
    for (const viewMode of ["interactive", "static"]) {
      for (const reducedMotion of [false, true]) {
        const machine = createAnimationMachine(model, { viewMode, reducedMotion });
        const start = machine.getSnapshot();
        assert.equal(start.sequenceId, prediction.sequenceId);
        if (prediction.stepId) machine.goToStep(start.sequence.steps.findIndex((s) => s.id === prediction.stepId));
        for (const round of [prediction, prediction.variation]) {
          for (const id of round.events) {
            assert.equal(machine.dispatch(id).validationError, null, `${model.id}: ${id}`);
          }
          const result = machine.getSnapshot();
          assert.equal(result.playing, false);
          assert.equal(result.viewMode, viewMode);
          for (const [key, value] of Object.entries(round.observed)) {
            assert.equal(result.params[key], value, `${model.id}: ${key}`);
          }
          for (const choice of round.options.keys()) {
            const html = renderPredictionResult(round, choice, result);
            assert.match(html, /data-prediction-result/);
            assert.ok(html.includes(round.explanation));
            assert.equal(html.includes("Você previu o resultado"), choice === round.correct);
          }
          const unexpected = renderPredictionResult(round, round.correct, { ...result, params: {} });
          assert.match(unexpected, /data-prediction-error/);
          assert.ok(!unexpected.includes(round.explanation));
        }
        assert.deepEqual(machine.restart().params, start.params);
      }
    }
  }
});

test("renderização SVG emite ícones oficiais com variantes Dark, sem placas artificiais, sem scripts e com equivalente estático", () => {
  for (const model of ALL_MODELS) {
    const sequences = model.sequences?.length ? model.sequences.map((s) => s.id) : ["main"];
    for (const seqId of sequences) {
      const machine = createAnimationMachine(model, { sequenceId: seqId });
      const count = machine.getSnapshot().stepCount;
      for (let step = 0; step < count; step++) {
        const snap = machine.goToStep(step);
        const html = renderWorkbenchShell(snap);
        assert.doesNotMatch(html, /<script|javascript:|\bon\w+\s*=/i, `${model.id}/${seqId}#${step}`);
        assert.match(html, /class="aws-anim-svg"/);
        assert.match(html, /aria-live="polite"/);
        assert.match(html, /Resumo textual dos componentes nesta etapa/);
        // Ícones gerais (users, client, internet) devem emitir par light + resources-dark.
        if (snap.sequence.topology.nodes.some((n) => n.icon[0] === "resources" && awsIconCatalog["resources-dark"][n.icon[1]])) {
          assert.match(html, /<image class="aws-svg-icon aws-icon-dark" href="[^"]+\/resources-dark\//, `${model.id}/${seqId}: variante Dark oficial`);
        }
      }
      const staticSnap = machine.setViewMode("static");
      const staticHtml = renderWorkbenchShell(staticSnap);
      assert.match(staticHtml, /data-anim-static-equivalent/);
      for (const [stage] of model.staticAlternative.rows) {
        assert.ok(staticHtml.includes(stage), `${model.id}: linha estática ${stage}`);
      }
    }
  }
});

test("controles de transporte: inicia pausada, play/pause, avanço/retrocesso, reinício, velocidade e movimento reduzido", () => {
  const machine = createAnimationMachine(elasticLoadBalancingAnimation);
  assert.equal(machine.getSnapshot().playing, false, "nunca inicia automaticamente");
  assert.equal(machine.getSnapshot().stepIndex, 0);

  machine.play();
  assert.equal(machine.getSnapshot().playing, true);

  // Avanço temporal determinístico em 1x (duração 4200 ms na etapa 0)
  machine.tick(2100);
  assert.ok(Math.abs(machine.getSnapshot().stepProgress - 0.5) < 0.01);

  // Mudança de velocidade para 1.5x acelera proporcionalmente
  for (const valid of ALLOWED_SPEEDS) {
    assert.equal(machine.setSpeed(valid).validationError, null);
  }
  const invalidSpeed = machine.setSpeed(10);
  assert.match(invalidSpeed.validationError, /Velocidade inválida/);
  machine.setSpeed(1);

  // Concluir todas as etapas encerra playing automaticamente no fim
  for (let i = 0; i < 15; i++) machine.tick(2000);
  assert.equal(machine.getSnapshot().stepIndex, 3);
  assert.equal(machine.getSnapshot().playing, false);

  // Play no fim reinicia do passo 0
  machine.play();
  assert.equal(machine.getSnapshot().stepIndex, 0);
  assert.equal(machine.getSnapshot().playing, true);

  machine.tick(1197);
  const playingPositions = renderPacketsMarkup(machine.getSnapshot());
  assert.equal(renderPacketsMarkup(machine.pause()), playingPositions, "pausar preserva as posições do quadro corrente");
  assert.equal(machine.getSnapshot().playing, false);
  machine.setViewMode("static");
  assert.equal(machine.play().viewMode, "static");
  assert.equal(machine.getSnapshot().playing, false);
  machine.setViewMode("interactive");

  machine.nextStep();
  assert.equal(machine.getSnapshot().stepIndex, 1);
  machine.prevStep();
  assert.equal(machine.getSnapshot().stepIndex, 0);
  machine.prevStep();
  assert.equal(machine.getSnapshot().stepIndex, 0);

  // Movimento reduzido pausa animação contínua e fixa transição estática
  machine.play();
  machine.tick(2100);
  const savedProgress = machine.getSnapshot().stepProgress;
  const reduced = machine.setReducedMotion(true);
  assert.equal(reduced.playing, false);
  assert.equal(reduced.reducedMotion, true);
  assert.equal(reduced.stepProgress, 1);
  assert.equal(machine.play().playing, false);
  assert.equal(machine.setReducedMotion(false).stepProgress, savedProgress);
  assert.equal(machine.getSnapshot().playing, false);

  machine.setReducedMotion(true);
  machine.restart();
  assert.equal(machine.getSnapshot().stepIndex, 0);
  assert.equal(machine.getSnapshot().reducedMotion, true);
});

test("reinício distingue configuração alterada de passos guiados e restaura o primeiro quadro em cada cenário", () => {
  const scenarios = [
    { model: elasticLoadBalancingAnimation, change: "fail-target", revert: "recover-target" },
    { model: ec2AutoScalingAnimation, change: "max-dec", revert: "max-inc" },
    { model: route53DnsFailoverAnimation, sequenceId: "dns-resolution", change: "query-warm-cache", revert: "query-cold-cache" },
    { model: route53DnsFailoverAnimation, sequenceId: "dns-failover", change: "fail-primary", revert: ["recover-primary", "expire-failover-ttl"] },
    { model: vpcInternetGatewayAnimation, change: "toggle-igw", revert: "toggle-igw" },
    { model: vpcNatGatewayAnimation, change: "toggle-nat", revert: "toggle-nat" },
  ];
  for (const { model, sequenceId, change, revert } of scenarios) {
    const machine = createAnimationMachine(model, { sequenceId, speed: 0.5 });
    const initial = machine.getSnapshot();
    const label = initial.sequence.title;
    for (let index = 0; index < initial.stepCount; index++) {
      assert.equal(machine.goToStep(index).hasConfigurationChanges, false, label);
    }
    machine.restart();
    assert.equal(machine.dispatch(change).hasConfigurationChanges, true, label);
    for (const eventId of [revert].flat()) machine.dispatch(eventId);
    assert.equal(machine.getSnapshot().hasConfigurationChanges, false, label);
    machine.restart();
    machine.dispatch(change);
    const resumed = machine.play();
    assert.equal(resumed.playing, true, label);
    machine.tick(1000);
    assert.equal(machine.getSnapshot().hasConfigurationChanges, true, label);
    for (const reset of [() => machine.restart(), () => machine.dispatch("reset-scenario")]) {
      const snapshot = reset();
      assert.deepEqual(snapshot.params, initial.params, label);
      assert.equal(snapshot.sequenceId, initial.sequenceId, label);
      assert.equal(snapshot.speed, 0.5, label);
      assert.equal(snapshot.stepIndex, 0, label);
      assert.equal(snapshot.stepProgress, 0, label);
      assert.equal(snapshot.playing, false, label);
      assert.equal(snapshot.hasPlaybackFrame, false, label);
      assert.equal(snapshot.hasConfigurationChanges, false, label);
      assert.equal(renderPacketsMarkup(snapshot), renderPacketsMarkup(initial), label);
      machine.dispatch(change);
    }
  }
});

test("mudanças que ainda existem são preservadas como tais e eventos transitórios não criam confirmação", () => {
  const scaling = createAnimationMachine(ec2AutoScalingAnimation);
  scaling.dispatch("max-dec");
  assert.equal(scaling.goToStep(3).hasConfigurationChanges, true, "o limite escolhido sobrevive a uma etapa guiada");

  const nat = createAnimationMachine(vpcNatGatewayAnimation);
  assert.equal(nat.dispatch("simulate-unsolicited").hasConfigurationChanges, false, "ação inválida");
  nat.dispatch("toggle-public-route");
  assert.equal(nat.goToStep(0).hasConfigurationChanges, false, "o preset substituiu a condição alterada");
  nat.goToStep(1);
  assert.equal(nat.dispatch("send-outbound").hasConfigurationChanges, false, "a requisição abre a sessão, sem alterar as rotas");
  assert.equal(nat.dispatch("observe-response").hasConfigurationChanges, false, "a resposta não altera a configuração");
});

test("controle temporal encerra todos os timers ao pausar, ocultar aba, desconectar do DOM ou destruir", () => {
  disposeAllTimelines();
  assert.equal(activeTimelineCount(), 0);

  let now = 1000;
  let sequence = 0;
  const callbacks = new Map();
  let connected = true;
  const mockScheduler = {
    now: () => now,
    request(cb) {
      const id = ++sequence;
      callbacks.set(id, cb);
      return id;
    },
    cancel: (id) => callbacks.delete(id),
  };
  const frame = (elapsed) => {
    now += elapsed;
    for (const [id, callback] of [...callbacks]) {
      if (callbacks.delete(id)) callback(now);
    }
  };

  const machine = createAnimationMachine(elasticLoadBalancingAnimation);
  const timeline = createTimelineController(machine, {
    scheduler: mockScheduler,
    isConnected: () => connected,
    frameIntervalMs: 50,
  });

  assert.equal(activeTimelineCount(), 0);
  machine.play();
  assert.equal(activeTimelineCount(), 1);
  assert.equal(timeline.isRunning(), true);
  assert.equal(callbacks.size, 1);

  for (const elapsed of [20, 50, 100, 250]) {
    frame(elapsed);
    assert.equal(callbacks.size, 1, "cada quadro mantém apenas um callback pendente");
  }
  assert.ok(Math.abs(machine.getSnapshot().stepProgress - 420 / 4200) < 1e-9);

  machine.pause();
  assert.equal(callbacks.size, 0);
  machine.play();

  // Visibilidade oculta pausa imediatamente
  timeline.pauseForVisibility();
  assert.equal(machine.getSnapshot().playing, false);
  assert.equal(activeTimelineCount(), 0);
  assert.equal(callbacks.size, 0);

  // Desconexão do componente encerra automaticamente no próximo quadro
  machine.play();
  assert.equal(activeTimelineCount(), 1);
  connected = false;
  frame(100);
  assert.equal(activeTimelineCount(), 0);
  assert.equal(timeline.isRunning(), false);
  assert.equal(callbacks.size, 0);

  timeline.destroy();
  assert.equal(activeTimelineCount(), 0);
  const another = createAnimationMachine(elasticLoadBalancingAnimation);
  const active = createTimelineController(another, { scheduler: mockScheduler });
  another.play();
  frame(60);
  active.destroy();
  assert.equal(callbacks.size, 0);
  assert.equal(another.getSnapshot().playing, false);
});

test("Experiência 01 (ELB): aumento de carga não provisiona instâncias, falha retira EC2 B e mantém saudáveis, recuperação reintegra", () => {
  const machine = createAnimationMachine(elasticLoadBalancingAnimation);

  const high = machine.dispatch("increase-demand");
  assert.equal(high.params.demand, "high");
  assert.ok(high.visual.nodes.ec2a.load > 70);
  assert.equal(Object.keys(high.visual.nodes).filter((k) => k.startsWith("ec2")).length, 3, "ALB não cria novas instâncias");

  const failed = machine.dispatch("fail-target");
  assert.equal(failed.params.targetB, "unhealthy");
  assert.equal(failed.visual.nodes.ec2b.status, "unhealthy");
  assert.equal(failed.visual.edges["alb-ec2b"].active, false);
  assert.equal(failed.visual.edges["alb-ec2a"].active, true);
  assert.equal(failed.visual.edges["alb-ec2c"].active, true);
  assert.equal(failed.visual.packets.some((p) => p.edgeId === "alb-ec2b" && p.kind === "traffic"), false);

  const recovered = machine.dispatch("recover-target");
  assert.equal(recovered.params.targetB, "healthy");
  assert.equal(recovered.visual.edges["alb-ec2b"].active, true);
  assert.match(elasticLoadBalancingAnimation.exceptionalBehavior.text, /fail-open/i);

  machine.goToStep(2);
  const underCheck = machine.getSnapshot();
  assert.equal(underCheck.visual.edges["alb-ec2b"].active, true, "a saída de rotação depende do limiar de falhas");
  assert.ok(underCheck.visual.packets.some(({ edgeId, kind }) => edgeId === "alb-ec2b" && kind === "health"));
  assert.match(renderWorkbenchShell(underCheck), /aws-anim-legend-line" data-edge-kind="health"/);
  machine.play();
  machine.tick(2200);
  assert.equal(machine.getSnapshot().visual.edges["alb-ec2b"].active, false);
  machine.goToStep(3);
  assert.equal(machine.getSnapshot().visual.edges["alb-ec2b"].active, false, "recuperação também aguarda o limiar");
  machine.play();
  machine.tick(3000);
  assert.equal(machine.getSnapshot().visual.edges["alb-ec2b"].active, true);
});

test("Experiência 02 (EC2 Auto Scaling): valida limites mínimo ≤ desejado ≤ máximo, estados de provisionamento e retirada", () => {
  const machine = createAnimationMachine(ec2AutoScalingAnimation);
  const initial = machine.getSnapshot();
  const { boundaries, nodes } = initial.sequence.topology;
  const [x, y, width, height] = boundaries.find(({ id }) => id === "vpc").box;
  for (const id of ["cloudwatch", "autoscaling"]) {
    const { at: [, cy] } = nodes.find((node) => node.id === id);
    assert.ok(cy + 30 < y, `${id} fica acima da borda da VPC`);
  }
  for (const node of nodes.filter(({ id }) => id === "alb" || id.startsWith("ec2-"))) {
    const [cx, cy] = node.at;
    assert.ok(cx - 30 > x && cx + 30 < x + width && cy - 30 > y && cy + 30 < y + height, `${node.id} fica na VPC`);
  }
  assert.deepEqual(
    [initial.params.min, initial.params.desired, initial.params.max, initial.params.available],
    [3, 3, 5, 3],
  );

  // Tentar reduzir desejado abaixo do mínimo (3) deve falhar mantendo invariantes
  const belowMin = machine.dispatch("desired-dec");
  assert.match(belowMin.validationError, /abaixo da capacidade mínima/);
  assert.equal(belowMin.params.desired, 3);

  // Tentar aumentar mínimo acima do desejado (3) deve falhar
  const minAboveDesired = machine.dispatch("min-inc");
  assert.match(minAboveDesired.validationError, /maior que a capacidade desejada/);
  assert.equal(minAboveDesired.params.min, 3);

  // Pico de tráfego eleva desejada para 5 enquanto disponíveis permanecem 3 em provisionamento
  const spike = machine.dispatch("simulate-spike");
  assert.equal(spike.params.desired, 5);
  assert.equal(spike.params.available, 3);
  assert.notEqual(spike.visual.nodes["ec2-4"].statusLabel, "OFFLINE");
  assert.equal(spike.visual.edges["alb-ec2-4"].active, false, "sem tráfego antes de InService");
  assert.equal(spike.visual.packets.some((p) => p.edgeId === "alb-ec2-4"), false);

  // Tentar aumentar desejada além do máximo (5) falha
  assert.match(machine.dispatch("desired-inc").validationError, /capacidade máxima/);
  // Tentar reduzir máxima abaixo da desejada (5) falha
  assert.match(machine.dispatch("max-dec").validationError, /menor que a capacidade desejada/);

  // Concluir provisionamento leva todas as 5 a InService
  const active5 = machine.dispatch("complete-provisioning");
  assert.equal(active5.params.available, 5);
  assert.equal(active5.visual.nodes["ec2-5"].status, "inService");
  assert.equal(active5.visual.edges["alb-ec2-5"].active, true);

  // Redução da demanda inicia scale in com retirada gradual (deregistration)
  const scaleIn = machine.dispatch("reduce-demand");
  assert.equal(scaleIn.params.desired, 3);
  assert.equal(scaleIn.visual.nodes["ec2-4"].status, "draining");
  assert.equal(scaleIn.visual.edges["alb-ec2-4"].active, false);

  machine.restart();
  assert.equal(machine.dispatch("max-dec").params.max, 4);
  assert.equal(machine.nextStep().params.max, 4, "a próxima etapa respeita a configuração interativa");
  assert.equal(machine.dispatch("desired-inc").params.desired, 4);
  const normal = machine.dispatch("normal-demand");
  assert.equal(normal.params.phase, "provisioning");
  assert.equal(normal.params.available, 3, "a mudança de demanda não conclui o provisionamento");
  const active4 = machine.nextStep();
  assert.deepEqual([active4.params.desired, active4.params.available], [4, 4]);
  const replayProvisioning = machine.prevStep();
  assert.deepEqual([replayProvisioning.params.max, replayProvisioning.params.desired, replayProvisioning.params.available], [4, 4, 3]);
  assert.equal(replayProvisioning.params.phase, "provisioning");
  assert.equal(replayProvisioning.visual.edges["alb-ec2-4"].active, false);
  assert.equal(machine.nextStep().params.available, 4);
  const oneRetiring = machine.dispatch("desired-dec");
  assert.equal(oneRetiring.params.retiring, 1);
  assert.equal(oneRetiring.visual.nodes["ec2-4"].status, "draining");
  assert.notEqual(oneRetiring.visual.nodes["ec2-5"].status, "draining");
});

test("Experiência 03 (Route 53): tráfego HTTP nunca passa pelo Route 53, cache válido evita consulta autoritativa e failover respeita TTL", () => {
  const machine = createAnimationMachine(route53DnsFailoverAnimation);

  // Nenhuma aresta de tráfego HTTP conecta o nó do Route 53 nas duas sequências
  for (const seq of route53DnsFailoverAnimation.sequences) {
    for (const edge of seq.topology.edges) {
      if (edge.kind === "traffic") {
        assert.ok(!edge.from.includes("route53") && !edge.to.includes("route53"), `${seq.id}: ${edge.id}`);
      }
    }
  }

  const warm = machine.dispatch("query-warm-cache");
  assert.equal(warm.params.cacheState, "valid");
  assert.equal(warm.visual.edges["resolver-r53"].active, false);
  assert.equal(warm.visual.edges["browser-app"].active, true);

  const expired = machine.dispatch("expire-ttl");
  assert.equal(expired.params.cacheState, "expired");
  assert.equal(expired.params.ttlSeconds, 0);

  const refreshed = machine.dispatch("new-query");
  assert.equal(refreshed.params.cacheState, "valid");

  // Sequência 2: Failover DNS
  machine.setSequence("dns-failover");
  assert.equal(machine.getSnapshot().sequenceId, "dns-failover");
  assert.equal(machine.getSnapshot().params.primaryHealthy, true);

  machine.nextStep();
  const detecting = machine.dispatch("query-failover");
  assert.equal(detecting.params.phase, "detecting");
  assert.match(detecting.visual.dnsInspector.returnedIp, /198\.51\.100\.10/);
  assert.equal(detecting.visual.nodes.secondary.status, "standby");
  assert.equal(detecting.visual.edges["fresh-secondary"].hidden, true);

  const failedPrimary = machine.dispatch("fail-primary");
  assert.equal(failedPrimary.params.primaryHealthy, false);
  assert.equal(failedPrimary.params.cacheExpired, false);
  assert.match(failedPrimary.visual.dnsInspector.returnedIp, /203\.0\.113\.20/);
  assert.equal(failedPrimary.visual.edges["cached-primary-stale"].hidden, false, "mostra clientes ainda com cache antigo");

  const freshQuery = machine.dispatch("query-failover");
  assert.match(freshQuery.visual.dnsInspector.returnedIp, /203\.0\.113\.20/);
  assert.equal(freshQuery.params.cacheExpired, false, "uma consulta não vence o TTL de outro cliente");
  assert.equal(freshQuery.visual.edges["cached-primary-stale"].hidden, false);

  const cacheCleared = machine.dispatch("expire-failover-ttl");
  assert.equal(cacheCleared.params.cacheExpired, true);
  assert.equal(cacheCleared.visual.edges["cached-primary-stale"].hidden, true);
  assert.equal(cacheCleared.visual.edges["fresh-secondary"].active, true);

  const recovered = machine.dispatch("recover-primary");
  assert.equal(recovered.params.primaryHealthy, true);
  assert.match(recovered.visual.dnsInspector.returnedIp, /198\.51\.100\.10/);
  assert.match(recovered.visual.nodes["client-cached"].statusLabel, /Cache anterior segue válido/);
});

test("Experiência 04 (VPC e Internet Gateway): valida cadeia causal IGW → rota 0.0.0.0/0 → IP público → Security Group", () => {
  const machine = createAnimationMachine(vpcInternetGatewayAnimation);
  assert.match(machine.dispatch("test-connectivity").outcome.detail, /Internet Gateway/);

  const withIgw = machine.dispatch("toggle-igw");
  assert.equal(withIgw.params.igwAttached, true);
  assert.notEqual(withIgw.visual.boundaries.subnet.kind, "public", "anexar IGW sozinho não torna a sub-rede pública");
  assert.match(withIgw.outcome.detail, /0\.0\.0\.0\/0/);

  const withRoute = machine.dispatch("toggle-route");
  assert.equal(withRoute.visual.boundaries.subnet.kind, "public", "rota 0.0.0.0/0 -> IGW define sub-rede pública");
  assert.match(withRoute.outcome.detail, /IP privado/);

  const withIp = machine.dispatch("toggle-public-ip");
  assert.match(withIp.outcome.detail, /Security Group/);

  const connected = machine.dispatch("toggle-https");
  assert.equal(connected.outcome.tone, "success");
  const topologyEdges = connected.sequence.topology.edges;
  const packetPath = connected.visual.packets.map(({ edgeId }) => topologyEdges.find(({ id }) => id === edgeId));
  assert.deepEqual(packetPath.map(({ from, to }) => [from, to]), [
    ["internet", "igw"], ["igw", "ec2"], ["ec2", "igw"], ["igw", "internet"],
  ]);
  assert.equal(topologyEdges.find(({ id }) => id === "rt-igw").kind, "control");
  assert.equal(topologyEdges.find(({ id }) => id === "sg-ec2").kind, "control");

  // Remover a rota pública interrompe novamente a conectividade
  const brokenRoute = machine.dispatch("toggle-route");
  assert.equal(brokenRoute.outcome.tone, "warning");
  assert.equal(brokenRoute.visual.edges["igw-inet-return"].active, false);
});

test("Experiência 05 (NAT Gateway): destaca rotas, traduz IP privado para Elastic IP, entrega resposta e barra entrada não solicitada", () => {
  const machine = createAnimationMachine(vpcNatGatewayAnimation);
  assert.equal(machine.getSnapshot().visual.routeTables.length, 2);

  // Sem NAT configurado, saída falha
  const blocked = machine.dispatch("send-outbound");
  assert.equal(blocked.outcome.tone, "warning");
  const unconfigured = machine.dispatch("simulate-unsolicited");
  assert.match(unconfigured.validationError, /configure o Public NAT Gateway/);
  assert.equal(unconfigured.params.natConfigured, false);

  machine.dispatch("toggle-nat");
  machine.dispatch("toggle-private-route");
  const withoutRequest = machine.dispatch("observe-response");
  assert.match(withoutRequest.validationError, /Envie uma requisição de saída/);
  assert.equal(withoutRequest.params.outboundStarted, false);
  const outbound = machine.dispatch("send-outbound");
  assert.equal(outbound.outcome.tone, "success");
  assert.match(outbound.visual.packetInspector.translatedIp, /198\.51\.100\.42/);
  assert.equal(outbound.visual.routeTables[0].routes[1].active, true, "destaca 0.0.0.0/0 -> IGW na pública");
  assert.equal(outbound.visual.routeTables[1].routes[1].active, true, "destaca 0.0.0.0/0 -> NAT na privada");
  assert.match(outbound.visual.packets.find(({ edgeId }) => edgeId === "nat-igw").label, /10\.0\.1\.10/);
  assert.match(outbound.visual.packets.find(({ edgeId }) => edgeId === "igw-ext").label, /198\.51\.100\.42/);

  // Resposta legítima de conexão iniciada internamente chega à instância
  const response = machine.dispatch("observe-response");
  assert.equal(response.outcome.tone, "success");
  assert.equal(response.visual.edges["nat-ec2-return"].active, true);
  assert.deepEqual(response.visual.packets.map(({ edgeId, label }) => [edgeId, label]), [
    ["ext-igw-return", "Destino: EIP"],
    ["igw-nat-return", "Destino: 10.0.1.10"],
    ["nat-ec2-return", "Destino: 10.0.2.25"],
  ]);

  // Tentativa externa não solicitada é bloqueada no NAT Gateway
  const unsolicited = machine.dispatch("simulate-unsolicited");
  assert.equal(unsolicited.outcome.tone, "danger");
  assert.equal(unsolicited.visual.nodes.nat.status, "blocked");
  assert.equal(unsolicited.visual.edges["nat-ec2-return"].active, false);

  // Remover rota pública impede o NAT de alcançar a internet
  const brokenPublic = machine.dispatch("toggle-public-route");
  assert.equal(brokenPublic.outcome.tone, "warning");
  assert.match(brokenPublic.outcome.detail, /tabela de rotas pública/);
  assert.match(machine.dispatch("simulate-unsolicited").validationError, /rota pública/);
  assert.equal(machine.getSnapshot().params.publicRoute, false);

  // Interpolação geométrica de polilinhas ortogonais
  assert.deepEqual(pointAlongPolyline([[0, 0], [100, 0], [100, 100]], 0.5), { x: 100, y: 0 });
});

// Lê o que o aluno vê: contador da etapa, nome do diagrama e os três textos do painel.
function readStep(snapshot) {
  const html = renderWorkbenchShell(snapshot);
  const plain = (text) => text.replace(/<[^>]+>/g, "").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
  const panel = html.match(/<section class="aws-anim-step-panel"[\s\S]*?<\/section>/)[0];
  const [happening, observation, result] = [...panel.matchAll(/<p>([\s\S]*?)<\/p>/g)].map((match) => plain(match[1]));
  return {
    title: plain(html.match(/<span class="aws-anim-step-counter">([\s\S]*?)<\/span>/)[1]),
    diagram: html.match(/<svg class="aws-anim-svg"[^>]*aria-label="([^"]*)"/)[1],
    happening,
    observation,
    result,
  };
}

function runScenario(model, actions) {
  const machine = createAnimationMachine(model);
  for (const action of actions) {
    if (typeof action === "number") machine.goToStep(action);
    else assert.equal(machine.dispatch(action).validationError, null, `${model.id}: ${action}`);
  }
  return machine.getSnapshot();
}

test("H1 (#186): com o NAT Gateway ativo, título e painel apontam a rota que falta em cada evento bloqueado", () => {
  const missing = {
    privada: { title: /Falta a rota até o NAT Gateway/, table: /rotas da sub-rede privada/, node: "ec2-nat" },
    publica: { title: /Falta a rota até o Internet Gateway/, table: /rotas da sub-rede pública/, node: "nat-igw" },
  };
  const scenarios = [
    ["privada", [1, "toggle-private-route"]],
    ["privada", [1, "toggle-private-route", "send-outbound"]],
    ["privada", [1, "toggle-private-route", "observe-response"]],
    ["privada", [0, "toggle-nat"]],
    ["privada", [1, "send-outbound", "toggle-private-route", "send-outbound"]],
    ["privada", [1, "toggle-private-route", "toggle-public-route", "send-outbound"]],
    ["publica", [1, "toggle-public-route"]],
    ["publica", [1, "toggle-public-route", "send-outbound"]],
    ["publica", [1, "toggle-public-route", "observe-response"]],
    ["publica", [1, "simulate-unsolicited", "toggle-public-route"]],
  ];
  for (const [route, actions] of scenarios) {
    const label = actions.join(" > ");
    const snapshot = runScenario(vpcNatGatewayAnimation, actions);
    const { title, table, node } = missing[route];
    assert.equal(snapshot.visual.nodes.nat.statusLabel, "EIP 198.51.100.42", `${label}: o diagrama mostra o NAT ativo`);
    assert.equal(snapshot.visual.packets.find(({ kind }) => kind === "blocked").edgeId, node, label);
    const read = readStep(snapshot);
    assert.doesNotMatch(Object.values(read).join("\n"), /(?:sem|não há|nem)(?: Public)? NAT Gateway|sem NAT/i, `${label}: nenhum texto nega o NAT`);
    assert.match(read.title, title, label);
    assert.match(read.diagram, title, label);
    assert.match(read.happening, table, label);
    assert.match(read.observation, table, label);
    assert.match(read.observation, /0\.0\.0\.0\/0 está ausente/, label);
    assert.match(read.result, /aponta 0\.0\.0\.0\/0 para/, label);
  }
});

test("H1 (#186): sem NAT Gateway, os textos de ausência continuam, e as outras etapas não mudam de título", () => {
  const steps = vpcNatGatewayAnimation.steps;
  for (const actions of [[0], [1, "toggle-private-route", "toggle-nat"], [1, "toggle-private-route", 0]]) {
    const snapshot = runScenario(vpcNatGatewayAnimation, actions);
    assert.equal(snapshot.visual.nodes.nat.statusLabel, "Não configurado");
    assert.deepEqual(readStep(snapshot), {
      title: "Etapa 1 de 7 · Sem NAT Gateway (saída indisponível)",
      diagram: `${vpcNatGatewayAnimation.title} — Etapa 1: Sem NAT Gateway (saída indisponível)`,
      happening: steps[0].happening,
      observation: steps[0].guidedObservation,
      result: steps[0].resultExplanation,
    }, actions.join(" > "));
  }
  // A entrada não solicitada também ocorre com a rota privada ausente, mas a lição é outra.
  for (const actions of [...steps.keys()].map((index) => [index]).concat([[0, "toggle-nat", "simulate-unsolicited"]])) {
    const snapshot = runScenario(vpcNatGatewayAnimation, actions);
    const { title, happening } = readStep(snapshot);
    assert.equal(title, `Etapa ${snapshot.stepIndex + 1} de 7 · ${snapshot.step.title}`);
    assert.equal(happening, snapshot.step.happening);
  }
});

test("P3 (#186): sem NAT Gateway e com a rota privada mantida, o painel diz que a rota ficou sem destino ativo", () => {
  for (const actions of [[1, "toggle-nat"], [1, "toggle-nat", "send-outbound"], [0, "toggle-private-route"], [1, "toggle-nat", "toggle-public-route", "send-outbound"]]) {
    const label = actions.join(" > ");
    const snapshot = runScenario(vpcNatGatewayAnimation, actions);
    assert.equal(snapshot.visual.nodes.nat.statusLabel, "Não configurado", label);
    assert.equal(snapshot.visual.routeTables[1].routes[1].target, "nat (ausente)", label);
    const read = readStep(snapshot);
    assert.match(read.title, /Sem NAT Gateway \(saída indisponível\)$/, label);
    assert.doesNotMatch(Object.values(read).join("\n"), /nem rota|apenas o destino interno/, `${label}: nenhum texto nega a rota da tabela`);
    assert.match(read.happening, /aponta para um NAT Gateway que não está ativo/, label);
    assert.match(read.observation, /linha 0\.0\.0\.0\/0 existe/, label);
  }
});

test("P3 (#186): o limite da sub-rede do Internet Gateway não nega a rota que está na tabela", () => {
  const title = (actions) => runScenario(vpcInternetGatewayAnimation, actions).visual.boundaries.subnet.title;
  assert.match(title([0]), /sem rota de internet/);
  assert.match(title([0, "toggle-route"]), /rota sem gateway anexado/);
  assert.match(title([0, "toggle-route", "toggle-igw"]), /^Sub-rede pública/);
});

test("P3 (#186): nenhum texto do painel manda olhar o diagrama, que não aparece no modo estático", () => {
  const seen = [];
  for (const model of [elasticLoadBalancingAnimation, ec2AutoScalingAnimation, route53DnsFailoverAnimation, vpcInternetGatewayAnimation, vpcNatGatewayAnimation]) {
    for (const sequence of model.sequences ?? [model]) for (const step of sequence.steps) seen.push([`${model.id}/${step.id}`, step.happening, step.guidedObservation, step.resultExplanation]);
  }
  for (const actions of [[1, "toggle-private-route"], [1, "toggle-public-route"], [1, "toggle-nat"]]) seen.push([`nat/${actions[1]}`, ...Object.values(readStep(runScenario(vpcNatGatewayAnimation, actions)))].filter((text) => !text.startsWith(vpcNatGatewayAnimation.title)));
  assert.ok(seen.length > 30);
  for (const [where, ...texts] of seen) assert.doesNotMatch(texts.join("\n"), /diagrama|tracejad|vermelh|setas|visual/i, where);
});

test("H1 (#186): no desenho do NAT, o rótulo de cada rota segue a tabela de rotas nas 8 combinações", () => {
  const toggles = ["toggle-nat", "toggle-private-route", "toggle-public-route"];
  for (let mask = 0; mask < 8; mask++) {
    const actions = [1, ...toggles.filter((_, bit) => mask & (1 << bit)), "send-outbound"];
    const snapshot = runScenario(vpcNatGatewayAnimation, actions);
    const html = renderWorkbenchShell(snapshot);
    const drawn = (id) => html.match(new RegExp(`data-edge-id="${id}"[\\s\\S]*?<text[^>]*>([^<]*)</text>`))[1];
    const [publicTable, privateTable] = snapshot.visual.routeTables;
    for (const [id, table, target] of [["ec2-nat", privateTable, "NAT"], ["nat-igw", publicTable, "IGW"]]) {
      const route = table.routes.find(({ destination }) => destination === "0.0.0.0/0").target;
      const label = route === "ausente" ? `Sem rota 0.0.0.0/0 → ${target}` : route === "nat (ausente)" ? "Rota 0.0.0.0/0 sem destino" : `Rota 0.0.0.0/0 → ${target}`;
      assert.equal(drawn(id), label, `${actions.join(" > ")}: ${id}`);
    }
  }
});

test("H1 (#186): stepTitleOverride vale no contador, no nome do diagrama e no anúncio, sem mudar a pílula da etapa", () => {
  const model = {
    ...vpcNatGatewayAnimation,
    deriveVisualState: (state) => ({ ...vpcNatGatewayAnimation.deriveVisualState(state), stepTitleOverride: "Título do <estado>" }),
  };
  const snapshot = createAnimationMachine(model).goToStep(1);
  const html = renderWorkbenchShell(snapshot);
  assert.match(html, /Etapa 2 de 7 · <strong>Título do &lt;estado&gt;<\/strong>/);
  assert.match(html, /<svg class="aws-anim-svg"[^>]*aria-label="[^"]*Etapa 2: Título do &lt;estado&gt;"/);
  assert.match(snapshot.announcement, /^Etapa 2 de 7: Título do <estado>\. /);
  assert.match(html, /<span class="aws-anim-step-name">Configuração<\/span>/);
});

test("P3-1 (#186): a observação do Internet Gateway aponta a causa do bloqueio nas 16 combinações", () => {
  const toggles = { igwAttached: "toggle-igw", routeConfigured: "toggle-route", publicIpAssigned: "toggle-public-ip", httpsAllowed: "toggle-https" };
  const keys = Object.keys(toggles);
  const blockers = [
    ["igwAttached", /bloqueio logo na borda da VPC/],
    ["routeConfigured", /sub-rede continua sem rota 0\.0\.0\.0\/0/],
    ["publicIpAssigned", /instância, que só tem IP privado/],
    ["httpsAllowed", /parar no Security Group/],
  ];
  const wrong = [];
  for (let mask = 0; mask < 16; mask++) {
    const wanted = Object.fromEntries(keys.map((key, bit) => [key, Boolean(mask & (1 << bit))]));
    const snapshot = runScenario(vpcInternetGatewayAnimation, [...keys.filter((key) => wanted[key]).map((key) => toggles[key]), "test-connectivity"]);
    for (const key of keys) assert.equal(snapshot.params[key], wanted[key], key);
    const { happening, observation } = readStep(snapshot);
    const cause = blockers.find(([key]) => !wanted[key])?.[0];
    const pointed = blockers.filter(([, text]) => text.test(observation)).map(([key]) => key);
    // Sem IGW, a tabela ainda pode mostrar a rota 0.0.0.0/0: o texto não pode negar essa rota.
    const deniesRoute = /apenas o destino local/.test(observation) || /nem rota externa/.test(happening);
    if (String(pointed) !== String(cause ?? "") || (wanted.routeConfigured && deniesRoute)) {
      wrong.push(`${keys.filter((key) => wanted[key]).join("+") || "nada configurado"} · falta ${cause}: ${observation}`);
    }
    if (!wanted.igwAttached && !wanted.routeConfigured) assert.ok(deniesRoute, "sem IGW nem rota, o texto original continua");
  }
  assert.deepEqual(wrong, []);
  // Na etapa guiada do endereçamento, a comparação de IPs continua junto da causa do bloqueio.
  const guided = readStep(runScenario(vpcInternetGatewayAnimation, [3]));
  assert.match(guided.observation, /parar no Security Group.*compare no inspetor.*IP privado.*IP público/);
  assert.equal(guided.title, "Etapa 4 de 6 · Associar IPv4 público ou Elastic IP à instância");
});

test("P2-199-1 (#186 V1.1): resultado inclui acesso direto ao diagrama ou equivalente estático e preserva introdução após o corpo", () => {
  for (const model of ALL_MODELS) {
    const machine = createAnimationMachine(model);
    const { prediction } = model;
    const start = machine.getSnapshot();
    if (prediction.stepId) {
      machine.goToStep(start.sequence.steps.findIndex((step) => step.id === prediction.stepId));
    }
    for (const eventId of prediction.events) {
      machine.dispatch(eventId);
    }

    const interactiveSnap = machine.getSnapshot();
    const interactiveShell = renderWorkbenchShell(interactiveSnap);
    const bodyIndex = interactiveShell.indexOf('data-anim-body');
    const introIndex = interactiveShell.indexOf('data-anim-introduction');
    const footerIndex = interactiveShell.indexOf('class="aws-anim-footer"');
    assert.ok(bodyIndex > 0 && introIndex > bodyIndex && footerIndex > introIndex, `${model.id}: [data-anim-introduction] deve suceder .aws-anim-body antes do rodapé`);
    assert.ok(interactiveShell.includes(model.learningObjective), `${model.id}: preserva Objetivo de aprendizagem`);
    assert.ok(interactiveShell.includes(model.intro), `${model.id}: preserva introdução pedagógica`);
    assert.ok(interactiveShell.includes("Tempos e métricas são ilustrativos"), `${model.id}: preserva nota ilustrativa`);

    const interactiveResult = renderPredictionResult(prediction, prediction.correct, interactiveSnap);
    assert.match(interactiveResult, /class="aws-anim-forecast-actions"/);
    assert.match(interactiveResult, /<button[^>]*data-prediction-observe[^>]*>Ver no diagrama<\/button>/);
    assert.match(interactiveResult, /data-prediction-vary/);

    const staticSnap = machine.setViewMode("static");
    const staticResult = renderPredictionResult(prediction, prediction.correct, staticSnap);
    assert.match(staticResult, /<button[^>]*data-prediction-observe[^>]*>Ver equivalente estático<\/button>/);
    const staticShell = renderWorkbenchShell(staticSnap);
    assert.match(
      staticShell,
      /<h4 class="aws-anim-static-title"[^>]*tabindex="-1"[^>]*>Equivalente estático acessível<\/h4>\s*<p class="aws-anim-static-intro">/,
      `${model.id}: equivalente estático deve iniciar com h4 focável antes da descrição`,
    );
    assert.doesNotMatch(
      staticShell,
      /<p class="aws-anim-static-intro"[^>]*><strong>Equivalente estático acessível/,
      `${model.id}: descrição não deve repetir nem embutir o título dentro do parágrafo`,
    );
  }
});

// H2 (#186): lê o HTML como texto. Os endereços ficam em <code>, sem quebrar a frase.
function markupText(html) {
  const entities = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'", "&#039;": "'" };
  return html.replace(/<\/?code[^>]*>/g, "").replace(/<[^>]+>/g, "\n")
    .replace(/&(?:amp|lt|gt|quot|#0?39);/g, (entity) => entities[entity]).replace(/[ \t]*\n\s*/g, "\n");
}

const pathTexts = (model, snapshot) => [
  ...model.staticAlternative.rows.flatMap(([, , action, outcome]) => [action, outcome]),
  ...snapshot.sequence.steps.flatMap((step) => (step === snapshot.step ? [] : [step.happening, step.resultExplanation])),
];

test("H2 (#186): explicação e percurso só entram no equivalente estático depois da tentativa, nas duas previsões", async () => {
  const { renderWorkbenchBodyMarkup } = await import("../frontend/aws-animations-renderer.js");
  for (const model of ALL_MODELS) {
    const { prediction } = model;
    const machine = createAnimationMachine(model, { viewMode: "static" });
    const start = machine.getSnapshot();
    const hidden = (text, snapshot, rounds, label) => {
      for (const round of rounds) {
        assert.ok(!text.includes(round.explanation), `${label}: explicação antes do teste`);
        assert.ok(!text.includes(round.options[round.correct]), `${label}: resposta antes do teste`);
      }
      for (const entry of pathTexts(model, snapshot)) assert.ok(!text.includes(entry), `${label}: “${entry}”`);
    };
    const play = (round) => {
      if (round.stepId) machine.goToStep(start.sequence.steps.findIndex((step) => step.id === round.stepId));
      for (const id of round.events) machine.dispatch(id);
      return machine.getSnapshot();
    };

    for (const [round, before] of [[prediction, start], [prediction.variation, null]]) {
      const snapshot = before || machine.getSnapshot();
      const pending = markupText(renderWorkbenchBodyMarkup(snapshot, { predictionPhase: "pending" }));
      hidden(pending, snapshot, [round, prediction.variation], `${model.id}, pergunta pendente`);
      assert.ok(!pending.includes(model.staticAlternative.summary), `${model.id}: o resumo pode conter a resposta`);
      assert.ok(!pending.includes(snapshot.step.resultExplanation), `${model.id}: o porquê espera o teste`);
      assert.match(pending, /etapas em texto aparecem depois que você testar ou pular a previsão/);

      const tested = play(round);
      if (round !== prediction) continue;
      const html = renderWorkbenchBodyMarkup(tested, { predictionPhase: "tested" });
      const [path] = html.match(/<details[^>]*aws-anim-static-path[\s\S]*<\/details>/) || [];
      assert.ok(path && !/^<details[^>]*\sopen/.test(path), `${model.id}: percurso recolhido enquanto houver “E se…?”`);
      assert.match(path, /<summary>[^<]*Contém a resposta do “E se…\?”<\/summary>/);
      const visible = markupText(html.replace(path, ""));
      hidden(visible, tested, [prediction.variation], `${model.id}, resultado com “E se…?” disponível`);
      assert.ok(visible.includes(model.staticAlternative.summary));
    }

    const free = renderWorkbenchBodyMarkup(machine.getSnapshot());
    assert.doesNotMatch(free, /<details/);
    assert.match(free, /<h4[^>]*>Percurso guiado completo, a partir das condições iniciais<\/h4>/);
    for (const entry of pathTexts(model, machine.getSnapshot())) assert.ok(markupText(free).includes(entry), entry);
  }
});

test("H2 (#186): em todas as etapas e eventos, o equivalente estático usa o estado do modo interativo", async () => {
  const { renderWorkbenchBodyMarkup } = await import("../frontend/aws-animations-renderer.js");
  const blocks = {
    etapa: /Etapa \d+ de \d+ · <strong>[^<]*<\/strong>/,
    componentes: /<ul class="aws-anim-state-list" aria-label="Resumo textual dos componentes nesta etapa">[\s\S]*?<\/ul>/,
    painel: /<section class="aws-anim-step-panel"[\s\S]*?<\/section>/,
    resultado: /<div class="aws-anim-outcome"[\s\S]*?<\/div>/,
    medidores: /<div class="aws-anim-widgets">[\s\S]*<\/section>/,
  };
  const compare = (machine, label) => {
    const live = renderWorkbenchBodyMarkup(machine.setViewMode("interactive"));
    const text = renderWorkbenchBodyMarkup(machine.setViewMode("static"));
    const visible = live.split('<section class="aws-anim-step-panel"')[0];
    for (const [name, pattern] of Object.entries(blocks)) {
      const [expected] = (name === "medidores" ? visible : live).match(pattern) || [];
      if (expected) assert.ok(text.includes(expected), `${label}: ${name}`);
      else assert.ok(["resultado", "medidores"].includes(name), `${label}: ${name} ausente no interativo`);
    }
  };
  for (const model of ALL_MODELS) {
    for (const { id } of model.sequences || [{ id: "main" }]) {
      const machine = createAnimationMachine(model, { sequenceId: id });
      const { stepCount, sequence } = machine.getSnapshot();
      for (let step = 0; step < stepCount; step++) {
        machine.goToStep(step);
        compare(machine, `${model.id}/${id}, etapa ${step + 1}`);
        for (const event of sequence.events) {
          machine.goToStep(step);
          if (!machine.dispatch(event.id).validationError) compare(machine, `${model.id}/${id}, etapa ${step + 1}, ${event.id}`);
        }
      }
    }
  }
});

test("H2 (#186): o texto diz por onde passa o tráfego e o que está bloqueado, como no desenho", async () => {
  const { renderWorkbenchBodyMarkup } = await import("../frontend/aws-animations-renderer.js");
  const connections = (model, setup) => {
    const machine = createAnimationMachine(model, { viewMode: "static" });
    setup(machine);
    const html = renderWorkbenchBodyMarkup(machine.getSnapshot());
    const [list] = html.match(/<ul[^>]*Resumo textual das conexões nesta etapa[\s\S]*?<\/ul>/) || [html];
    return markupText(list).trim().split("\n");
  };
  const alb = "Application Load Balancer";
  const http = "Tráfego de aplicação (HTTP/HTTPS)";
  assert.deepEqual(connections(elasticLoadBalancingAnimation, (m) => m.dispatch("fail-target")), [
    `Usuários → ${alb}`, `${http} · HTTPS`,
    `${alb} → Instância EC2 A e Instância EC2 C`, `${http} · HTTP`,
    `${alb} → Instância EC2 B`, "Verificação de saúde / métrica · Sem tráfego · Health check",
  ]);
  assert.deepEqual(connections(ec2AutoScalingAnimation, (m) => { m.dispatch("max-dec"); m.dispatch("simulate-spike"); }), [
    `Usuários → ${alb}`, `${http} · HTTPS`, `${alb} → EC2 1, EC2 2 e EC2 3`, http,
  ]);
  assert.deepEqual(connections(route53DnsFailoverAnimation, (m) => { m.setSequence("dns-failover"); m.dispatch("fail-primary"); }).slice(-6), [
    "Amazon Route 53 → Destino Secundário", "Verificação de saúde / métrica · Health check",
    "Novas consultas → Destino Secundário", `${http} · HTTPS direto → Secundário`,
    "Cliente com cache → Destino Primário", "✕ Bloqueada · Cache antigo → Falha",
  ]);
  assert.deepEqual(connections(vpcInternetGatewayAnimation, (m) => m.goToStep(3)), [
    "Internet → Internet Gateway", `${http} · HTTPS`, "Internet Gateway → Instância EC2", "✕ Bloqueada · SG bloqueia 443",
  ]);
  assert.deepEqual(connections(vpcNatGatewayAnimation, (m) => { m.goToStep(1); m.dispatch("toggle-private-route"); m.dispatch("send-outbound"); }), [
    "Instância EC2 privada → Public NAT Gateway", "✕ Bloqueada · Sem saída IPv4",
  ]);
  assert.ok(connections(vpcNatGatewayAnimation, (m) => m.goToStep(1)).includes("Nenhum tráfego nesta etapa."));
});
