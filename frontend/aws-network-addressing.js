import { awsIconTile } from "./aws-library-icons.js";
import { officialLink } from "./pages/aws-library.js";

function interfaceDiagram() {
  return `<details class="aws-library-deepen aws-address-topic" data-niv1="296">
    <summary>Como o IP leva à instância?</summary>
    <figure class="aws-address-map">
      <figcaption>
        ${awsIconTile("services", "route-53", { size: 36 })}
        <strong>loja.example</strong> · Amazon Route 53
      </figcaption>
      <p>O endereço IP identifica o destino na rede. O Sistema de Nomes de Domínio (DNS) associa o nome da loja a esses endereços. O cliente escolhe a versão que sua rede suporta.</p>
      <dl class="aws-address-pair">
        <div>
          <dt>Registro <strong>A</strong> · IPv4 · 32 bits</dt>
          <dd><code>203.0.113.50</code> público</dd>
          <dd class="aws-address-link">O Internet Gateway mapeia o Elastic IP para o IPv4 privado.</dd>
          <dd><code>10.0.1.25</code> privado</dd>
        </div>
        <div>
          <dt>Registro <strong>AAAA</strong> · IPv6 · 128 bits</dt>
          <dd><code>2001:db8:1::25</code> público</dd>
          <dd class="aws-address-link">O Internet Gateway encaminha o tráfego IPv6 sem traduzir o endereço.</dd>
          <dd><code>2001:db8:1::25</code> na interface</dd>
        </div>
      </dl>
      <div class="aws-address-boundary">
        ${awsIconTile("groups", "vpc", { size: 28 })}
        <strong>Sub-rede na zona A</strong>
        <span>Interface de rede elástica (ENI)</span>
        <span class="aws-address-instance">${awsIconTile("resources", "instance", { size: 32 })} Instância EC2</span>
      </div>
    </figure>
    <p>Os dois caminhos chegam à mesma placa de rede virtual. A ENI pertence a uma sub-rede e se conecta a uma instância da mesma Zona de Disponibilidade. O acesso público exige rota e regras que permitam o tráfego.</p>
    <p>O Elastic IP é um IPv4 público fixo alocado à conta. Para direcioná-lo a outra instância compatível, você precisa reassociá-lo. A AWS cobra pelo uso de IPv4 público, inclusive um Elastic IP ocioso. Um NAT Gateway também gera custos por hora e por volume de dados.</p>
    <p>A AWS recomenda escolher um bloco dentro das faixas privadas da RFC 1918, <code>10.0.0.0/8</code>, <code>172.16.0.0/12</code> e <code>192.168.0.0/16</code>. A VPC também admite outras faixas sob restrições. Os IPs públicos da figura são fictícios.</p>
    ${officialLink({ label: "Interfaces de rede", url: "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/using-eni.html" })}
  </details>`;
}

function networkExamples() {
  return `<details class="aws-library-deepen aws-address-topic" data-niv1="297">
    <summary>VPC padrão ou sob medida?</summary>
    <p>Compare duas redes na mesma Região. O desenho mostra duas Zonas de Disponibilidade (AZs) de cada rede. Ao criar apenas uma VPC, você já tem uma tabela principal com rota local. Cabe à equipe definir as sub-redes e o acesso externo.</p>
    <div class="aws-address-pair">
      ${vpcPlan({
        title: "VPC padrão", cidr: "172.31.0.0/16", subnet: "public-subnet",
        ranges: ["172.31.0.0/20", "172.31.16.0/20"],
        route: `<code>0.0.0.0/0</code> <span aria-hidden="true">→</span> ${awsIconTile("resources", "internet-gateway", { size: 28 })} Internet Gateway`,
        purpose: "Para testes rápidos, a configuração inicial já inclui uma sub-rede pública por AZ com atribuição automática de IPv4 público e rota para o gateway de internet. A VPC padrão pode ter sido alterada ou excluída.",
      })}
      ${vpcPlan({
        title: "VPC personalizada", cidr: "10.0.0.0/16", subnet: "private-subnet",
        ranges: ["10.0.1.0/24", "10.0.2.0/24"],
        route: `<code>10.0.0.0/16</code> <span aria-hidden="true">→</span> local`,
        purpose: "Para isolar um sistema interno, a equipe criou duas sub-redes privadas e manteve só a rota local. Em outros projetos, pode planejar também sub-redes públicas e gateways.",
      })}
    </div>
    ${officialLink({ label: "Recursos da VPC padrão", url: "https://docs.aws.amazon.com/vpc/latest/userguide/default-vpc-components.html" })}
  </details>`;
}

function vpcPlan({ title, cidr, subnet, ranges, route, purpose }) {
  const visibility = subnet === "public-subnet" ? "Pública" : "Privada";
  return `<figure class="aws-address-plan">
    <figcaption>${awsIconTile("groups", "vpc", { size: 28 })} <strong>${title}</strong> <code>${cidr}</code></figcaption>
    <div class="aws-address-zones">
      ${ranges.map((range, index) => `<div>
        ${awsIconTile("groups", subnet, { size: 28 })}
        <strong>Zona ${index === 0 ? "A" : "B"}</strong>
        <span>${visibility}</span> <code>${range}</code>
      </div>`).join("")}
    </div>
    <div class="aws-address-route">${route}</div>
    <p>${purpose}</p>
  </figure>`;
}

const ipv4Bits = 32;
const reserved = 5;
const numbers = new Intl.NumberFormat("pt-BR");

function prefixRow(prefix) {
  const host = ipv4Bits - prefix;
  const total = 2 ** host;
  return `<div>
    <dt><strong>/${prefix}</strong> · ${prefix} bits de rede e ${host} de host</dt>
    <dd class="aws-address-bits" aria-hidden="true">${"<span></span>".repeat(prefix)}${"<span class=\"aws-address-host\"></span>".repeat(host)}</dd>
    <dd>${numbers.format(total)} no total · <strong>${numbers.format(total - reserved)} disponíveis</strong></dd>
  </div>`;
}

function cidrDiagram() {
  return `<details class="aws-library-deepen aws-address-topic" data-niv1="298">
    <summary>Quantos IPs cabem em cada bloco CIDR?</summary>
    <p>Na notação de roteamento sem classes (CIDR), o número após a barra indica quantos bits formam o prefixo da rede. Quanto maior o prefixo, menos bits sobram para identificar os endereços dentro dela.</p>
    <figure class="aws-address-map">
      <figcaption><strong>Três tamanhos de sub-rede IPv4</strong></figcaption>
      <div class="aws-address-key"><span>Prefixo de rede</span><span>Parte de host</span></div>
      <dl class="aws-address-prefixes">${[16, 24, 28].map(prefixRow).join("")}</dl>
    </figure>
    <p>Na VPC <code>10.0.0.0/16</code>, a sub-rede <code>10.0.1.0/24</code> pode ficar na zona A e <code>10.0.2.0/24</code> na B. As duas cabem no bloco da VPC sem se sobrepor.</p>
    <figure class="aws-address-map">
      <figcaption><strong>Outra sub-rede na zona A</strong> <code>10.0.8.0/28</code></figcaption>
      <div class="aws-address-slots" aria-hidden="true">${Array.from({ length: 16 }, (_, index) =>
        `<span${index < 4 || index === 15 ? ' class="aws-address-reserved"' : ""}>.${index}</span>`).join("")}</div>
      <p>Os três tamanhos acima são alternativas para comparar. Em cada sub-rede IPv4 típica, a AWS reserva os quatro primeiros endereços e o último. Aqui, os finais <strong>.0 a .3 e .15</strong> ficam reservados. Sobram <strong>11 endereços</strong>, de <code>10.0.8.4</code> a <code>10.0.8.14</code>.</p>
    </figure>
    ${officialLink({ label: "Tamanho das sub-redes", url: "https://docs.aws.amazon.com/vpc/latest/userguide/subnet-sizing.html" })}
  </details>`;
}

export function networkAddressing(topicId) {
  if (topicId === "conectividade-e-dns") return interfaceDiagram();
  if (topicId === "vpc-e-rotas") return networkExamples() + cidrDiagram();
  return "";
}
