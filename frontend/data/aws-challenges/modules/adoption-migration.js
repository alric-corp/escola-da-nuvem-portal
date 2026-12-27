import { challengeSummary } from "../catalog.js";

// Metadados para o integrador da terceira onda. O módulo também pode ser testado isoladamente.
export const adoptionMigrationSummary = {
  id: "clf-adocao-migracao",
  version: 1,
  title: "Como preparar a adoção da nuvem?",
  task: "1.3",
  secondaryTasks: [],
  domainId: "conceitos-da-nuvem",
  domain: "Conceitos da nuvem",
  description: "Escolha como migrar cada sistema de uma rede de cinemas e quais capacidades a equipe precisa desenvolver.",
  icon: ["categories", "migration"],
  related: ["f:aws-caf", "f:estrategias-de-migracao", "c:estrategias-de-migracao"],
};

const strategy = "migração";
const perspective = "AWS CAF";

function option(id, name, station, icon, decision) {
  return { id, name, icon: ["categories", icon], facts: { id, station, decision } };
}

const options = [
  option("refactor", "Refactor / Re-architect", strategy, "developer-tools", "redesenha a arquitetura da aplicação"),
  option("rehost", "Rehost", strategy, "compute", "move a aplicação para outra infraestrutura como está"),
  option("relocate", "Relocate", strategy, "migration", "transfere um ambiente preservando sua plataforma e forma de operar"),
  option("replatform", "Replatform", strategy, "database", "adapta um ou mais componentes preservando a arquitetura geral"),
  option("repurchase", "Repurchase", strategy, "business", "substitui o aplicativo por outro produto"),
  option("retain", "Retain", strategy, "migration", "mantém a carga ativa no ambiente de origem"),
  option("retire", "Retire", strategy, "management", "desativa a aplicação que deixou de ser necessária"),
  option("business", "Business", perspective, "business", "alinha os investimentos aos objetivos de negócio"),
  option("governance", "Governance", perspective, "management", "coordena responsabilidades, riscos, custos e benefícios do programa"),
  option("operations", "Operations", perspective, "management", "mantém o nível de serviço por meio de rotinas operacionais"),
  option("people", "People", perspective, "end-user", "desenvolve competências, papéis e formas de trabalho"),
  option("platform", "Platform", perspective, "compute", "constrói a base técnica para desenvolver e implantar cargas"),
  option("security", "Security", perspective, "security", "define proteções para identidades, dados e cargas"),
];

function caseFor(id, title, description, station, requirementId, criterion, expected, decisive, contrasts = {}) {
  return {
    slot: { id, title, description, requirements: [requirementId] },
    requirement: {
      label: requirementId,
      text: criterion,
      checks: [["id", "eq", expected]],
      explain: ({ id: selected, station: from, decision }, ok) => {
        if (ok) return decisive;
        if (from !== station) {
          return station === strategy
            ? "Aqui você decide o destino da carga. Escolha uma estratégia de migração com base na restrição do sistema."
            : "Aqui você decide qual capacidade da organização desenvolver. Escolha uma perspectiva do AWS CAF.";
        }
        return contrasts[selected] ?? ("Essa opção " + decision + ". " + decisive);
      },
    },
  };
}

const migration = [
  caseFor("bilheteria", "Bilheteria", "O servidor físico sai de operação em 30 dias. A equipe pode replicar a aplicação em uma instância EC2, mantendo sistema, código e banco autogerido como estão.", strategy, "M1",
    "Mover a aplicação no prazo e preservar seus componentes.", "rehost",
    "A bilheteria muda de infraestrutura. A equipe move a aplicação e mantém o mesmo sistema, código e banco autogerido.", {
      relocate: "A equipe replica uma aplicação de um servidor físico para EC2. O plano preserva a aplicação e troca a infraestrutura que a hospeda.",
      replatform: "A equipe mantém inclusive o banco autogerido. Trocar um componente por um serviço gerenciado ultrapassa o recorte desta onda.",
    }),
  caseFor("sessoes", "Sessões e exibição", "O datacenter fecha neste trimestre. Um grupo de VMs precisa ir junto para a versão em nuvem da mesma plataforma de virtualização. A operação mantém as ferramentas e rotinas do ambiente.", strategy, "M2",
    "Transferir o ambiente virtualizado em bloco e continuar operando a plataforma.", "relocate",
    "A unidade da mudança é o ambiente inteiro. Preservar a plataforma e sua operação permite mover as VMs dependentes em conjunto.", {
      rehost: "Hospedar as cargas em VMs de outra plataforma não preservaria a plataforma de virtualização e suas rotinas.",
      replatform: "Substituir componentes mudaria a plataforma que a equipe precisa manter durante a transferência.",
    }),
  caseFor("vendas", "Banco de vendas", "A aplicação foi testada com Amazon RDS para SQL Server. A equipe quer delegar backups e manutenção do banco, preservar o motor e fazer apenas ajustes de conexão, mantendo a arquitetura.", strategy, "M3",
    "Adotar a operação gerenciada do banco com ajustes limitados.", "replatform",
    "O banco passa de autogerido a gerenciado com o mesmo motor. A aplicação conserva sua arquitetura e muda apenas o necessário para se conectar.", {
      rehost: "Levar o SQL Server autogerido para uma VM ainda deixaria a operação do banco com a equipe.",
      refactor: "O banco gerenciado já atende ao requisito com ajustes de conexão. A arquitetura da aplicação fica como está.",
      repurchase: "O aplicativo de vendas continua em uso. Só o modo de operar seu banco muda.",
    }),
  caseFor("reservas", "Reservas de ingressos", "No próximo semestre, o pagamento e a reserva de assentos precisam escalar e receber versões em ritmos diferentes. Hoje ambos vivem no mesmo aplicativo. A rede precisa manter o aplicativo próprio e tem verba para separar as partes e redesenhar a comunicação.", strategy, "M4",
    "Permitir que as duas partes sejam publicadas e escalem separadamente.", "refactor",
    "A equipe separa responsabilidades e redesenha a comunicação. Isso permite que pagamento e reserva recebam versões e capacidade de forma independente.", {
      replatform: "Trocar só o banco ou outro componente mantém pagamento e reserva presos à mesma unidade de implantação.",
      repurchase: "O plano preserva a experiência própria do cinema e altera a estrutura do aplicativo. A rede precisa manter o aplicativo que desenvolveu.",
    }),
  caseFor("folha", "Folha de pagamento", "O contrato do aplicativo atual vence em 90 dias. Um produto SaaS já aprovado cobre a folha e as aprovações. A equipe deve importar os registros e trocar de produto.", strategy, "M5",
    "Substituir o aplicativo quando o contrato vencer.", "repurchase",
    "O software da folha dá lugar a um produto SaaS que já cobre o processo. A importação leva os registros ao produto escolhido.", {
      retire: "A rede ainda precisa processar a folha. Desativar o aplicativo antigo é parte da troca, que exige um produto para continuar o serviço.",
      replatform: "Trocar a infraestrutura manteria o aplicativo cujo contrato vence. A decisão da rede é adotar outro produto.",
    }),
  caseFor("projetores", "Controle de projetores", "O controlador depende de uma placa física presente só nas salas de exibição. Os cinemas ainda precisam dele. A troca dos projetores foi aprovada para o ano que vem.", strategy, "M6",
    "Continuar operando com a placa física até a troca dos projetores.", "retain",
    "O controlador fica em funcionamento no local. A placa física continua necessária até a troca dos equipamentos.", {
      retire: "Desligar o controlador agora impediria o uso dos projetores que ainda estão em operação.",
      rehost: "Copiar o aplicativo para EC2 deixaria a placa física no local. A aplicação precisa da placa para operar.",
    }),
  caseFor("relatorios", "Relatórios legados", "O painel novo substituiu todos os relatórios. A equipe já conferiu que nada consulta o sistema antigo. Basta guardar os registros pelo prazo legal e desligar os servidores.", strategy, "M7",
    "Encerrar a aplicação preservando o acervo exigido.", "retire",
    "A rede arquiva os registros exigidos e desliga os servidores. O sistema antigo pode sair de operação porque nenhum processo depende dele.", {
      retain: "O prazo legal vale para os registros arquivados. Os servidores e o aplicativo podem ser desligados.",
    }),
];

const adoption = [
  caseFor("investimento", "CAF · Decidir onde investir", "A diretoria tem verba para uma iniciativa. Quer ampliar a receita de assinaturas e precisa decidir qual oferta digital financiar primeiro.", perspective, "C1",
    "Escolher o investimento que apoia a meta de receita.", "business",
    "A diretoria usa a meta de receita para decidir qual iniciativa financiar. Essa escolha alinha o investimento em nuvem ao resultado de negócio.", {
      governance: "Governance acompanha benefícios, riscos e custos do programa. Aqui a decisão imediata é escolher a iniciativa que atende à meta de receita.",
    }),
  caseFor("competencias", "CAF · Preparar as equipes", "A divisão de trabalho entre bilheteria, suporte e tecnologia vai mudar. As equipes precisam praticar o novo fluxo e definir quem assume as novas funções.", perspective, "C2",
    "Desenvolver competências e preparar as equipes para a mudança de papéis.", "people",
    "A adoção depende de capacitação e adaptação do trabalho. As equipes praticam o fluxo e assumem novas responsabilidades.", {
      governance: "O obstáculo imediato é preparar as pessoas para atuar no novo fluxo. A equipe precisa aprender a exercer os novos papéis.",
      operations: "As rotinas de incidentes entram quando o serviço é operado. Neste caso, as equipes ainda estão se preparando para exercer suas novas funções.",
    }),
  caseFor("programa", "CAF · Acompanhar o programa", "As iniciativas já foram escolhidas. O comitê quer donos para os riscos, limites de gasto e uma revisão mensal dos benefícios de cada frente.", perspective, "C3",
    "Definir prestação de contas e acompanhamento do programa.", "governance",
    "O comitê define quem responde por cada risco, acompanha o orçamento e confere se o programa entrega os benefícios acordados.", {
      business: "A escolha do investimento já aconteceu. A necessidade atual é acompanhar as frentes aprovadas, com responsáveis, orçamento e revisão de riscos.",
    }),
  caseFor("ambientes", "CAF · Entregar ambientes", "Cada equipe configura redes e contas do zero. A engenharia quer oferecer modelos de ambientes que as equipes possam criar sob demanda.", perspective, "C4",
    "Fornecer uma base técnica reutilizável para implantar cargas.", "platform",
    "Os modelos dão às equipes uma base técnica comum. Elas podem implantar cargas em ambientes preparados sem repetir a configuração manual.", {
      governance: "Definir responsáveis e limites pode orientar os modelos. A entrega pedida aqui é a própria base técnica para criar ambientes.",
      operations: "Operations trata da observação e da restauração do serviço. O pedido aqui é fornecer ambientes reutilizáveis.",
    }),
  caseFor("acesso", "CAF · Proteger dados", "Os sistemas de atendimento precisam acessar dados de clientes. A arquitetura deve limitar permissões por função e proteger os dados com criptografia.", perspective, "C5",
    "Traduzir a proteção de dados em controles de acesso e criptografia.", "security",
    "O desenho usa permissões mínimas e criptografia para proteger os dados. O foco da decisão são os controles que reduzem a exposição.", {
      governance: "A governança pode exigir proteção e acompanhar os riscos. Aqui o trabalho é desenhar os controles de acesso e de criptografia.",
      platform: "Os ambientes podem distribuir os controles. O requisito pede definir quais proteções serão aplicadas aos dados.",
    }),
  caseFor("continuidade", "CAF · Manter o serviço", "O sistema de ingressos já está em produção. O plantão precisa receber alertas de falhas, assumir os incidentes e praticar como restaurar o serviço dentro do prazo.", perspective, "C6",
    "Detectar falhas e restabelecer o serviço no tempo acordado.", "operations",
    "O plantão monitora o serviço, trata incidentes e ensaia a restauração. Essas rotinas ajudam a manter o nível de serviço acordado.", {
      security: "O caso trata de falhas do serviço em geral. O plantão precisa detectar e tratar incidentes para restaurar o nível combinado.",
      platform: "O ambiente já existe. O ponto decisivo é a atuação da equipe quando uma falha atinge o serviço em funcionamento.",
    }),
];

const cases = [...migration, ...adoption];
const station = (title, description, group) => ({
  title, description, branches: group.map(({ slot }) => ({ slot: slot.id })),
});

export const adoptionMigration = {
  ...adoptionMigrationSummary,
  ...challengeSummary(adoptionMigrationSummary.id),
  factsCheckedAt: "2026-12-14",
  taskDescription: "Tarefa 1.3 · Entender os benefícios e as estratégias de migração para a AWS.",
  scenario: "A Rede Farol vai deixar um datacenter e renovar parte de seus sistemas. Decida o que fazer com as cargas e prepare a organização para operar na nuvem.",
  assumptions: [
    ["Estação 1", "Escolha um dos sete Rs para cada carga. Use as restrições já aprovadas para esta onda de migração."],
    ["Estação 2", "Escolha a perspectiva do AWS CAF que responde mais diretamente à necessidade de cada equipe."],
  ],
  assumptionNote: "As decisões pertencem a um cenário fictício. Na prática, mudanças de prazo, dependências e objetivos podem alterar a escolha.",
  layout: {
    kind: "diagram", pieceUse: "reusable",
    choiceLabel: "Escolher opção",
    title: "Prepare o plano da Rede Farol",
    paletteTitle: "Estratégias e perspectivas",
    diagramLabel: "Duas estações da jornada de adoção",
    reuseNote: "As escolhas são independentes. Qualquer peça pode ser usada mais de uma vez.",
    steps: [
      station("1. Estratégias de migração", "Associe cada carga a um dos sete Rs.", migration),
      station("2. Perspectivas do AWS CAF", "Associe cada necessidade à capacidade prioritária.", adoption),
    ],
  },
  options,
  slots: cases.map(({ slot }) => slot),
  requirements: Object.fromEntries(cases.map(({ slot, requirement }) => [slot.requirements[0], requirement])),
  hints: [
    "Observe o que muda em cada carga: o servidor, a plataforma inteira, um componente, a arquitetura ou o produto.",
    "Em sistemas que ficam no local, verifique se a aplicação ainda precisa operar ou se basta guardar os registros.",
    "No AWS CAF, identifique a decisão principal da equipe e quem precisa executá-la.",
  ],
  explanations: [
    ["O requisito que muda a escolha", "Uma saída urgente do datacenter pode levar a destinos diferentes. O grupo de VMs precisa conservar a plataforma, enquanto o banco de vendas já está pronto para trocar sua forma de operação."],
    ["Priorizar e acompanhar", "A diretoria da Rede Farol escolhe onde investir para ampliar a receita. Depois, o comitê acompanha os responsáveis, benefícios e riscos do programa."],
  ],
  references: [
    ["Guia CLF-C02 · tarefa 1.3", "https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain1.html#cloud-practitioner-02-task1.3"],
    ["AWS Prescriptive Guidance · estratégias de migração", "https://docs.aws.amazon.com/prescriptive-guidance/latest/large-migration-guide/migration-strategies.html"],
    ["AWS CAF · perspectivas e capacidades", "https://docs.aws.amazon.com/whitepapers/latest/overview-aws-cloud-adoption-framework/foundational-capabilities.html"],
  ],
};
