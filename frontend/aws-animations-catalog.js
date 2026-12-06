// Catálogo leve e prévia compacta para animações interativas da Biblioteca AWS.
// Não carrega o motor nem os modelos declarativos ao abrir a Biblioteca ou a ficha:
// cada demonstração é importada e inicializada apenas sob demanda quando o aluno solicita.

import { awsIconAsset, serviceIconAsset } from "./aws-library-icons.js";
import { e } from "./ui.js";

export function renderTransparentAwsIcon([family, id], size = 34) {
  const light = family === "services" ? serviceIconAsset(id).url : awsIconAsset(family, id);
  const dark = family === "resources" ? awsIconAsset("resources-dark", id) : null;
  if (!light) return "";
  return dark
    ? `<span class="aws-anim-pure-icon" aria-hidden="true">
        <img class="aws-visual-icon-light" src="${e(light)}" width="${size}" height="${size}" alt="" decoding="async">
        <img class="aws-visual-icon-dark" src="${e(dark)}" width="${size}" height="${size}" alt="" decoding="async">
      </span>`
    : `<span class="aws-anim-pure-icon" aria-hidden="true">
        <img src="${e(light)}" width="${size}" height="${size}" alt="" decoding="async">
      </span>`;
}

export const interactiveAnimationCatalog = Object.freeze([
  {
    id: "elastic-load-balancing",
    version: "1.0.0",
    title: "Elastic Load Balancing · Distribuição e Health Checks no ALB",
    teaser: "Veja como o tráfego é distribuído",
    summary: "Observe o Application Load Balancer encaminhando requisições HTTP/HTTPS, reagindo ao aumento de carga e isolando um destino não saudável.",
    icon: ["resources", "alb"],
    domain: "3",
    tasks: ["1.2", "3.3", "3.5"],
    relatedRefs: [
      "s:ec2",
      "s:auto-scaling",
      "f:elasticidade-e-resiliencia",
      "f:computacao-na-aws",
    ],
  },
  {
    id: "ec2-auto-scaling",
    version: "1.0.0",
    title: "Amazon EC2 Auto Scaling · Elasticidade Horizontal e Capacidade",
    teaser: "Simule o aumento da demanda",
    summary: "Acompanhe scale out, estados de provisionamento (Pending a InService), scale in com retirada gradual e limites mínimo, desejado e máximo.",
    icon: ["services", "auto-scaling"],
    domain: "3",
    tasks: ["1.1", "1.2", "3.1", "3.3"],
    relatedRefs: [
      "s:auto-scaling",
      "s:ec2",
      "s:cloudwatch",
      "f:elasticidade-e-resiliencia",
      "f:computacao-na-aws",
      "c:escala-elasticidade-e-agilidade",
      "c:escala-vertical-e-horizontal",
    ],
  },
  {
    id: "route-53-dns-failover",
    version: "1.0.0",
    title: "Amazon Route 53 · Resolução DNS, Cache TTL e Failover",
    teaser: "Entenda a resolução DNS",
    summary: "Explore como o Route 53 responde consultas DNS, o efeito do cache por TTL e o redirecionamento por failover DNS sem intermediar o tráfego HTTP.",
    icon: ["services", "route-53"],
    domain: "3",
    tasks: ["1.2", "3.2", "3.5"],
    relatedRefs: [
      "s:route-53",
      "f:conectividade-e-dns",
      "f:multi-az-e-recuperacao",
      "c:route-53-cloudfront-global-accelerator",
    ],
  },
  {
    id: "vpc-internet-gateway",
    version: "1.0.0",
    title: "Amazon VPC e Internet Gateway · Conectividade Pública",
    teaser: "Configure a conectividade pública",
    summary: "Monte passo a passo o acesso público a uma instância EC2 na VPC combinando Internet Gateway, rota 0.0.0.0/0, IPv4 público e Security Group.",
    icon: ["services", "vpc"],
    domain: "3",
    tasks: ["2.4", "3.5"],
    relatedRefs: [
      "s:vpc",
      "f:vpc-e-rotas",
      "f:seguranca-de-redes",
      "c:nat-internet-gateway",
      "c:security-groups-network-acls",
    ],
  },
  {
    id: "vpc-nat-gateway",
    version: "1.0.0",
    title: "NAT Gateway · Saída Privada e Tradução de Endereços",
    teaser: "Observe a tradução de endereços",
    summary: "Veja uma instância em sub-rede privada acessar a internet via Public NAT Gateway e Elastic IP enquanto conexões externas não solicitadas são barradas.",
    icon: ["resources", "nat-gateway"],
    domain: "3",
    tasks: ["2.4", "3.5"],
    relatedRefs: [
      "s:vpc",
      "f:vpc-e-rotas",
      "f:seguranca-de-redes",
      "c:nat-internet-gateway",
    ],
  },
]);

export function animationsForReference(ref) {
  if (!ref) return [];
  return interactiveAnimationCatalog.filter((entry) => entry.relatedRefs.includes(ref));
}

export function hasInteractiveAnimations(ref) {
  return animationsForReference(ref).length > 0;
}

export function renderAnimationTeaserCard(entry) {
  return `<div class="aws-anim-teaser-card" data-aws-anim-card="${e(entry.id)}">
    <div class="aws-anim-teaser-top">
      ${renderTransparentAwsIcon(entry.icon, 34)}
      <span class="aws-anim-teaser-kicker">Demonstração interativa</span>
    </div>
    <h3>${e(entry.teaser)}</h3>
    <p>${e(entry.summary)}</p>
    <div class="aws-anim-teaser-actions">
      <button type="button" class="button secondary" data-aws-anim-open="${e(entry.id)}" aria-expanded="false" aria-label="Explorar demonstração: ${e(entry.title)}">
        Explorar demonstração
      </button>
    </div>
  </div>`;
}

export function renderInteractiveSection(ref) {
  const entries = animationsForReference(ref);
  if (!entries.length) return "";
  return `<section class="aws-library-detail-section aws-anim-section" aria-labelledby="aws-library-interactive" data-aws-interactive-ref="${e(ref)}">
    <h2 id="aws-library-interactive">Explore como funciona</h2>
    <p class="aws-anim-section-lead">Abra uma demonstração interativa sob demanda para pausar, avançar etapa por etapa e alterar condições do cenário.</p>
    <ul class="aws-anim-teaser-grid">
      ${entries.map((entry) => `<li class="aws-anim-teaser-item" data-aws-anim-slot="${e(entry.id)}">${renderAnimationTeaserCard(entry)}</li>`).join("")}
    </ul>
  </section>`;
}
