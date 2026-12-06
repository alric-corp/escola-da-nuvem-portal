// Carregamento sob demanda e gerenciamento de ciclo de vida das demonstrações interativas na Biblioteca AWS.

import { interactiveAnimationCatalog, renderAnimationTeaserCard } from "../aws-animations-catalog.js";
import { mountInteractiveAnimation } from "../aws-animations-controls.js";
import { activeTimelineCount, disposeAllTimelines } from "../aws-animations-timeline.js";
import { e } from "../ui.js";

const modelLoaders = {
  "elastic-load-balancing": async () => (await import("../data/aws-library/animations/elastic-load-balancing.js")).elasticLoadBalancingAnimation,
  "ec2-auto-scaling": async () => (await import("../data/aws-library/animations/ec2-auto-scaling.js")).ec2AutoScalingAnimation,
  "route-53-dns-failover": async () => (await import("../data/aws-library/animations/route-53-dns-failover.js")).route53DnsFailoverAnimation,
  "vpc-internet-gateway": async () => (await import("../data/aws-library/animations/vpc-internet-gateway.js")).vpcInternetGatewayAnimation,
  "vpc-nat-gateway": async () => (await import("../data/aws-library/animations/vpc-nat-gateway.js")).vpcNatGatewayAnimation,
};

const mountedBySlot = new Map();

export { activeTimelineCount };

export async function loadExperienceModel(id) {
  const load = Object.hasOwn(modelLoaders, id) && modelLoaders[id];
  if (!load) throw new Error(`Demonstração desconhecida: ${id}`);
  return load();
}

export function unmountDisconnectedAnimations() {
  for (const [slot, instance] of [...mountedBySlot.entries()]) {
    if (!slot.isConnected) {
      instance.destroy({ returnFocus: false });
      mountedBySlot.delete(slot);
    }
  }
}

export function closeAllAnimations() {
  for (const [slot, instance] of [...mountedBySlot.entries()]) {
    instance.destroy({ returnFocus: false });
    mountedBySlot.delete(slot);
  }
  disposeAllTimelines();
}

export async function openInteractiveAnimation(triggerButton) {
  if (!triggerButton?.isConnected) return null;
  const id = triggerButton?.dataset?.awsAnimOpen;
  const slot = triggerButton?.closest("[data-aws-anim-slot]");
  const entry = interactiveAnimationCatalog.find((item) => item.id === id);
  if (!id || !slot || !entry) return null;

  const existing = mountedBySlot.get(slot);
  if (existing) {
    existing.destroy({ returnFocus: false });
    mountedBySlot.delete(slot);
  }

  slot.innerHTML = `<div class="aws-anim-teaser-card"><p role="status">Preparando demonstração interativa…</p></div>`;

  try {
    const model = await loadExperienceModel(id);
    if (!slot.isConnected) return null;
    const instance = mountInteractiveAnimation(slot, model, {
      opener: id,
      onClose({ returnFocus }) {
        mountedBySlot.delete(slot);
        if (!slot.isConnected) return;
        slot.innerHTML = renderAnimationTeaserCard(entry);
        if (returnFocus) {
          slot.querySelector(`[data-aws-anim-open="${CSS.escape(id)}"]`)?.focus();
        }
      },
    });
    mountedBySlot.set(slot, instance);
    return instance;
  } catch {
    if (slot.isConnected) {
      slot.innerHTML = `${renderAnimationTeaserCard(entry)}
        <p class="aws-anim-alert" data-tone="danger" role="alert">Não foi possível abrir a demonstração de ${e(entry.title)}. Recarregue a página para tentar novamente.</p>`;
      slot.querySelector(`[data-aws-anim-open="${CSS.escape(id)}"]`)?.focus();
    }
    return null;
  }
}
