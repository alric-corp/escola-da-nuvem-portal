import { diagramFigure } from "./aws-library-diagrams.js";
import { awsIconTile } from "./aws-library-icons.js";
import { ec2 } from "./data/aws-library/diagrams/ec2.js";
import { officialLink } from "./pages/aws-library.js";
import { e } from "./ui.js";

const resource = (id) => awsIconTile("resources", id, { size: 36 });
const source = (label, page) => officialLink({ label, url: `https://docs.aws.amazon.com/vpc/latest/userguide/${page}.html` });

// As setas mostram a sequência. Na leitura linear, cada passo mantém o nome e o destino.
function path(label, stops) {
  return `<ol class="aws-net-path" aria-label="${e(label)}" role="list">${stops.map(([icon, name, detail], index) =>
    `<li>${index ? '<span class="aws-net-arrow" aria-hidden="true"></span>' : ""}
      ${resource(icon)}<span><strong>${e(name)}</strong><span>${e(detail)}</span></span></li>`).join("")}</ol>`;
}

function routes(isPublic) {
  const name = isPublic ? "pública" : "privada";
  const target = isPublic ? "Internet Gateway" : "NAT Gateway";
  const subnet = isPublic ? "public-subnet" : "private-subnet";
  const entries = [
    ["10.0.0.0/16", "Local"],
    ...(isPublic ? [] : [["192.168.40.0/24", "Gateway da VPN"]]),
    ["0.0.0.0/0", target],
  ];
  return `<div class="aws-net-routes" data-subnet="${subnet}">
    <h4>${awsIconTile("groups", subnet, { size: 32 })}Sub-rede ${name}</h4>
    <table>
      <caption>${isPublic ? "Tabela personalizada associada de forma explícita" : "Tabela principal por associação implícita"}</caption>
      <thead><tr><th scope="col">Destino</th><th scope="col">Alvo</th></tr></thead>
      <tbody>${entries.map(([cidr, next]) =>
        `<tr><th scope="row"><bdi>${cidr}</bdi></th><td>${next}</td></tr>`).join("")}</tbody>
    </table>
  </div>`;
}

function subnetRoutes() {
  return `<details class="aws-library-deepen aws-net" data-niv1="294">
    <summary>Qual rota a sub-rede usa?</summary>
    <div class="aws-net-stack">
      <p>Cada sub-rede usa uma tabela de rotas. Sem associação explícita, vale a principal da VPC. Aqui, a aplicação privada usa a principal e a sub-rede pública usa outra tabela.</p>
      <div class="aws-net-pair">${routes(true)}${routes(false)}</div>
      <p>Para uma conexão IPv4 direta pela internet, a rota para o Internet Gateway (IGW) é só uma condição. A instância também precisa de IPv4 público e de regras que permitam o tráfego.</p>
      <h3>Três destinos a partir da aplicação privada</h3>
      <p>Se mais de uma rota corresponde ao destino, vence o prefixo mais específico. A rota padrão <bdi>0.0.0.0/0</bdi> cobre qualquer IPv4 e só vence aqui no terceiro caso.</p>
      <dl class="aws-net-lookups">
        <div><dt>Outra sub-rede · <bdi>10.0.2.25</bdi></dt><dd>${awsIconTile("groups", "vpc", { size: 32 })}<span>Rota local · <bdi>10.0.0.0/16</bdi><br>O tráfego fica na VPC.</span></dd></div>
        <div><dt>Escritório · <bdi>192.168.40.12</bdi></dt><dd>${resource("vpn-gateway")}<span>Gateway da VPN · <bdi>192.168.40.0/24</bdi><br>A rede privada virtual (VPN) leva ao escritório.</span></dd></div>
        <div><dt>Internet · <bdi>203.0.113.50</bdi></dt><dd>${resource("nat-gateway")}<span>NAT público · <bdi>0.0.0.0/0</bdi><br>Este IP de exemplo só corresponde à rota padrão.</span></dd></div>
      </dl>
      ${path("Saída IPv4 da aplicação para a internet", [
        ["instance", "Amazon EC2", "IP privado"], ["nat-gateway", "NAT público", "Sub-rede pública"],
        ["internet-gateway", "IGW", "Borda da VPC"], ["internet", "Internet", "Serviço externo"],
      ])}
      <p>O gateway de tradução de endereços (NAT) zonal usa a rota da sub-rede pública para chegar ao IGW. A resposta volta pelo IGW e pelo NAT até a instância. Uma conexão nova iniciada de fora não entra pelo NAT.</p>
      <details class="aws-library-deepen"><summary>O que muda com NAT regional ou IPv6?</summary>
        <p>O NAT regional em modo automático pode se expandir por zonas e dispensa a sub-rede pública para hospedá-lo. O exemplo acima usa um NAT zonal.</p>
        <p>Para sair por IPv6 até um destino IPv6, use a rota <bdi>::/0</bdi> com um gateway de internet somente de saída quando quiser impedir novas conexões de entrada. Para um destino só IPv4, o DNS64 pode sintetizar um endereço IPv6. A rota <bdi>64:ff9b::/96</bdi> aponta ao NAT Gateway, que faz a tradução NAT64.</p>
        <ul class="aws-library-source-links"><li>${source("NAT regional", "nat-gateways-regional")}</li><li>${source("DNS64 e NAT64", "nat-gateway-nat64-dns64")}</li></ul>
      </details>
      <a class="text-link" href="#aws-library-interactive" data-aws-library-section="aws-library-interactive">Explorar as demonstrações de IGW e NAT</a>
      <ul class="aws-library-source-links"><li>${source("Associação de tabelas", "subnet-route-tables")}</li><li>${source("Prioridade das rotas", "route-tables-priority")}</li></ul>
    </div>
  </details>`;
}

export function vpcArchitecture() {
  return `<details class="aws-library-deepen" data-niv1="293">
    <summary>Ver a arquitetura em duas zonas (Multi-AZ)</summary>
    <p>Uma nuvem privada virtual (VPC) pertence a uma Região. Cada sub-rede fica em uma única Zona de Disponibilidade (AZ). Acompanhe o pedido do visitante até o Application Load Balancer (ALB). Só a aplicação acessa o banco privado neste desenho.</p>
    ${diagramFigure(ec2, "foundation-vpc-e-rotas")}
    <p>Se uma zona falhar, a outra pode atender a aplicação. Nesta configuração Multi-AZ do Amazon Relational Database Service (RDS), as duas instâncias da aplicação consultam o mesmo primário. A instância em espera mantém uma cópia síncrona para assumir em caso de falha. A troca pode interromper conexões.</p>
  </details>${subnetRoutes()}`;
}

export function networkControls(table) {
  return `<div class="aws-net aws-net-stack" data-niv1="295">
    <h3>O pedido chegou. A resposta consegue voltar?</h3>
    <p>O cliente usa a porta temporária 53000 para abrir uma conexão HTTPS. O servidor escuta na porta TCP 443. Considere que há rotas nos dois sentidos e que os demais controles permitem a conexão.</p>
    <figure class="aws-net-trip">
      <figcaption><strong>Ida · TCP 443</strong> Entrada permitida</figcaption>
      ${path("Do cliente ao servidor", [
        ["client", "Cliente", "Porta 53000"], ["network-acls", "NACL", "Libera 443 na entrada"],
        ["instance", "Servidor", "SG permite 443"],
      ])}
    </figure>
    <figure class="aws-net-trip aws-net-return">
      <figcaption><strong>Volta · TCP 53000</strong> Depende da regra de saída</figcaption>
      ${path("Do servidor ao cliente", [
        ["instance", "Servidor", "SG reconhece a resposta"], ["network-acls", "NACL", "Avalia a saída"],
        ["client", "Cliente", "Aguarda em 53000"],
      ])}
    </figure>
    <p>O Security Group (SG) da interface de rede elástica (ENI) aceita regras de permissão e acompanha a conexão (<i lang="en">stateful</i>). A lista de controle de acesso à rede (NACL) fica no limite da sub-rede. Ela avalia cada direção separadamente (<i lang="en">stateless</i>).</p>
    <h3>Duas listas de saída para o mesmo cliente</h3>
    <p>Cada sub-rede usa uma única NACL por vez. Sem associação explícita, vale a <strong>NACL padrão</strong> da VPC, que inicialmente permite todo o tráfego de entrada e de saída.</p>
    <p>Os exemplos usam uma <strong>NACL personalizada</strong>. Sem regras próprias, ela nega todo o tráfego nos dois sentidos pela regra final (*).</p>
    <p>A NACL avalia as regras em ordem numérica crescente. A primeira que corresponde ao pacote decide se ele passa ou é bloqueado. Veja o efeito de uma exceção para a porta 53000.</p>
    <div class="aws-net-pair">
      ${[false, true].map((blocked) => `<section class="aws-net-policy" data-result="${blocked ? "deny" : "allow"}">
        <h4>${blocked ? "Resposta bloqueada" : "Resposta permitida"}</h4>
        <ol aria-label="Regras TCP de saída">
          ${blocked ? "<li><strong>90</strong> Negar 53000</li>" : ""}
          <li><strong>100</strong> Permitir 49152 a 65535</li>
          <li><strong>*</strong> Negar o restante</li>
        </ol>
        <p>${blocked ? "A regra 90 bloqueia o retorno antes da regra 100." : "A porta 53000 está na faixa permitida pela regra 100."}</p>
      </section>`).join("")}
    </div>
    <details class="aws-library-deepen"><summary>Como limitar o acesso entre camadas?</summary>
      <p>Na mesma VPC, o SG da aplicação pode aceitar conexões do SG do balanceador na porta do aplicativo. O SG do banco pode autorizar o SG da aplicação na porta do banco. As permissões não são transitivas. O balanceador não ganha acesso direto ao banco.</p>
      <p>Uma rota indica o caminho. A conexão ainda depende das regras de segurança.</p>
      ${table}
      <ul class="aws-library-source-links"><li>${source("Referências entre grupos", "security-group-rules")}</li><li>${source("Regras de NACL", "nacl-rules")}</li></ul>
    </details>
  </div>`;
}
