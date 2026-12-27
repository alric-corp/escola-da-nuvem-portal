import { challengeSummary } from "../catalog.js";

// Desafio CH-D4-03 (#157): recursos técnicos e opções de suporte da AWS, tarefa 4.3. Exercício conceitual: não abre chamados,
// não contrata plano e não usa preços, prazos de resposta ou condições contratuais. O resumo vem do catálogo, registrado pelo
// integrador (id `clf-suporte-recursos`). Fontes e condições conferidas em 2026-12-13 (veja `references`):
// - o guia CLF-C02 lista como opções de suporte Basic, Business Support+, Enterprise Support e Unified Operations;
// - Developer Support, Business Support e Enterprise On-Ramp têm encerramento anunciado para 2027-01-01;
// - caso técnico não existe no Basic Support; caso de conta e cobrança vale para todos os clientes;
// - o conjunto completo de verificações do Trusted Advisor exige plano pago; no Basic, o console mostra as verificações de limites de serviço e algumas de segurança e tolerância a falhas;
// - gerente técnico designado (TAM) consta nos benefícios do Enterprise Support e do Unified Operations.
// shortcut: planos mudam; ao rever o desafio, releia as páginas de planos antes de alterar `options` ou `assumptions`.

const requirements = {
  billing: {
    label: "Caso de conta e cobrança",
    text: "Abrir e acompanhar, no console de suporte, um caso individual sobre uma dúvida na fatura. Esse tipo de caso está disponível a todos os clientes.",
    checks: [["billingCase", "eq", true]],
    explain: (facts, ok) => ok ? "Casos de conta e cobrança são abertos no Support Center e estão disponíveis a todos os clientes." : facts.what,
  },
  noCase: {
    label: "Sem abrir caso",
    text: "Resolver sozinho, consultando um recurso, sem abrir um caso de suporte.",
    checks: [["selfService", "eq", true]],
    explain: (facts, ok) => ok ? "É um recurso de consulta: não depende de caso nem de resposta de um atendente." : facts.what,
  },
  published: {
    label: "Resposta já publicada",
    text: "Encontrar um guia, um artigo ou uma resposta que já exista sobre como configurar o recurso.",
    checks: [["publishedAnswer", "eq", true]],
    explain: (facts, ok) => ok ? "Reúne conteúdo publicado para consulta." : facts.what,
  },
  technical: {
    label: "Caso técnico",
    text: "Abrir um caso técnico para falar com o suporte da AWS sobre uma falha que afeta a produção, usando o plano pago que a empresa já tem.",
    checks: [["technicalCase", "eq", true]],
    explain: (facts, ok) => ok ? "Casos técnicos são abertos no Support Center, para clientes com plano que os inclua. O Basic Support não permite caso técnico." : facts.what,
  },
  severity: {
    label: "Gravidade informada",
    text: "Informar a gravidade e o impacto no negócio ao registrar o pedido.",
    checks: [["choosesSeverity", "eq", true]],
    explain: (facts, ok) => ok ? "O caso pede a gravidade inicial. Cada plano define o que está disponível." : facts.what,
  },
  accountEvents: {
    label: "Eventos da própria conta",
    text: "Ser informado de eventos da AWS que podem afetar os serviços e recursos da conta da empresa.",
    checks: [["accountEvents", "eq", true]],
    explain: (facts, ok) => ok ? "Depois do acesso à conta, mostra os eventos específicos dela." : facts.what,
  },
  scheduled: {
    label: "Mudanças programadas",
    text: "Ver também as mudanças programadas que podem exigir ação da equipe.",
    checks: [["scheduledChanges", "eq", true]],
    explain: (facts, ok) => ok ? "A visão da conta lista eventos abertos, recentes e mudanças programadas." : facts.what,
  },
  practices: {
    label: "Boas práticas",
    text: "Receber recomendações para reduzir custo, melhorar desempenho e disponibilidade ou fechar lacunas de segurança.",
    checks: [["bestPractices", "eq", true]],
    explain: (facts, ok) => ok ? "Faz recomendações quando há oportunidade de economizar, melhorar disponibilidade e desempenho ou reforçar a segurança." : facts.what,
  },
  inspects: {
    label: "Baseada no ambiente",
    text: "Basear as recomendações na inspeção do ambiente da própria conta, não em leitura geral.",
    checks: [["inspectsAccount", "eq", true]],
    explain: (facts, ok) => ok ? "Inspeciona o ambiente da conta e aponta as verificações com oportunidade." : facts.what,
  },
  expert: {
    label: "Especialista externo",
    text: "Encontrar uma organização com experiência para planejar ou executar o projeto junto com a equipe.",
    checks: [["externalExpert", "eq", true]],
    explain: (facts, ok) => ok ? "Dá acesso a organizações com experiência em AWS. O cenário não diz como a empresa prefere contratar, então as duas formas valem." : facts.what,
  },
  marketplaceBill: {
    label: "Compra na fatura da AWS",
    text: "Comprar um software de terceiros, escolhido em um catálogo, com a cobrança na fatura da própria conta AWS.",
    checks: [["billedOnAwsBill", "eq", true]],
    explain: (facts, ok) => ok ? "É um catálogo de software, dados e serviços de terceiros, e a cobrança aparece na conta AWS." : facts.what,
  },
  tam: {
    label: "Gerente técnico designado",
    text: "Ter um gerente técnico de contas (TAM) designado à empresa, entre as opções de suporte vigentes.",
    checks: [["designatedTam", "eq", true]],
    explain: (facts, ok) => ok ? "A lista oficial de benefícios deste plano inclui um TAM designado." : facts.what,
  },
};

const facts = (what, on) => ({
  what, billingCase: false, selfService: false, publishedAnswer: false, technicalCase: false, choosesSeverity: false,
  accountEvents: false, scheduledChanges: false, bestPractices: false, inspectsAccount: false, externalExpert: false,
  billedOnAwsBill: false, designatedTam: false, ...on,
});

const options = [
  { id: "support-center", name: "AWS Support Center", icon: ["services", "aws-support"],
    facts: facts("Console onde se abrem e acompanham casos de conta e cobrança, aumento de limite e casos técnicos. Não mostra eventos da conta nem recomendações de boas práticas.",
      { billingCase: true, technicalCase: true, choosesSeverity: true }) },
  { id: "health-dashboard", name: "AWS Health Dashboard", icon: ["services", "health-dashboard"],
    facts: facts("Informa eventos de serviço e eventos específicos da conta, consultados sem abrir caso. Não é um guia de configuração e não recomenda boas práticas.",
      { selfService: true, accountEvents: true, scheduledChanges: true }) },
  { id: "trusted-advisor", name: "AWS Trusted Advisor", icon: ["services", "trusted-advisor"],
    facts: facts("Inspeciona o ambiente e recomenda ações em custo, desempenho, disponibilidade, segurança e limites de serviço. É consultado no console, sem abrir caso, mas não é um guia de configuração e não avisa sobre eventos da AWS. O conjunto completo de verificações exige plano pago; no Basic, o console mostra as verificações de limites de serviço e algumas de segurança e tolerância a falhas.",
      { selfService: true, bestPractices: true, inspectsAccount: true }) },
  { id: "documentation", name: "Documentação da AWS", icon: ["categories", "support"],
    facts: facts("Guias, referências e documentos técnicos oficiais, abertos a todos. Explicam como usar os serviços e trazem orientação geral de boas práticas, mas não analisam a conta nem fazem recomendações para ela.",
      { selfService: true, publishedAnswer: true }) },
  { id: "repost", name: "AWS re:Post", icon: ["categories", "support"],
    facts: facts("Comunidade de perguntas e respostas da AWS, que também reúne artigos do Knowledge Center. Não substitui um caso técnico urgente.",
      { selfService: true, publishedAnswer: true }) },
  { id: "knowledge-center", name: "AWS Knowledge Center", icon: ["categories", "support"],
    facts: facts("Artigos oficiais sobre as perguntas e solicitações mais frequentes dos clientes, publicados no re:Post. Não abre casos nem analisa a conta.",
      { selfService: true, publishedAnswer: true }) },
  { id: "partner-network", name: "AWS Partner Network", icon: ["categories", "support"],
    facts: facts("Comunidade global de organizações parceiras, como integradoras e fornecedores de software. Ajuda a encontrar quem execute o projeto, mas não é o canal de casos de suporte da AWS.",
      { externalExpert: true }) },
  { id: "marketplace", name: "AWS Marketplace", icon: ["services", "marketplace"],
    facts: facts("Catálogo de software, dados e serviços de terceiros, com cobrança na fatura AWS. Não abre casos nem avalia o ambiente da conta.",
      { externalExpert: true, billedOnAwsBill: true }) },
  { id: "basic-support", name: "Basic Support", icon: ["services", "aws-support"],
    facts: facts("Plano de todas as contas. Dá direito a respostas individuais sobre conta e cobrança, mas é o plano, não o console em que o caso é aberto. Inclui também fóruns, verificações de integridade e documentação, não permite caso técnico e não inclui gerente técnico designado.") },
  { id: "business-support-plus", name: "Business Support+", icon: ["services", "aws-support"],
    facts: facts("Plano pago com acesso contínuo a engenheiros de suporte e todas as verificações do Trusted Advisor. A lista oficial de benefícios não inclui um gerente técnico designado.") },
  { id: "enterprise-support", name: "Enterprise Support", icon: ["services", "aws-support"],
    facts: facts("Plano que acrescenta ao Business Support+ um gerente técnico designado e outros benefícios.", { designatedTam: true }) },
  { id: "unified-operations", name: "Unified Operations", icon: ["services", "aws-support"],
    facts: facts("Plano para cargas críticas, com gerente técnico e especialista de domínio designados.", { designatedTam: true }) },
];

export const supportResources = {
  ...challengeSummary("clf-suporte-recursos"),
  factsCheckedAt: "2026-12-13",
  taskDescription: "Identificar recursos técnicos e opções de suporte da AWS",
  scenario: "Uma empresa fictícia de logística usa a AWS e tem oito pedidos diferentes de ajuda: uma dúvida na fatura, uma dúvida de configuração, uma falha urgente em produção, um evento da AWS, recomendações para a conta, especialistas externos, um software de terceiros e um acompanhamento próximo. Para cada pedido, escolha o recurso ou a opção de suporte mais adequada.",
  assumptions: [
    ["Exercício conceitual", "Ninguém abre chamado real nem contrata plano. O desafio distingue a finalidade de cada recurso, sem preços, prazos de resposta ou condições contratuais."],
    ["Plano da empresa", "A empresa já tem um plano pago que inclui casos técnicos e acesso completo às verificações de boas práticas da AWS. Sem plano pago, o Basic Support não permite casos técnicos."],
    ["Planos vigentes", "O guia do exame lista Basic, Business Support+, Enterprise Support e Unified Operations. Developer Support, Business Support e Enterprise On-Ramp têm encerramento anunciado pela AWS para 1º de janeiro de 2027. A própria AWS informa que os três continuam disponíveis na Região AWS GovCloud (US). O cenário não usa o GovCloud (US) e esses planos ficam fora das escolhas."],
    ["Tipos de pedido", "Os pedidos misturam atendimento por caso, informação sobre a situação dos serviços da AWS e recomendações sobre a conta. A descrição de cada pedido diz o que a equipe precisa e se pode ou não abrir um caso."],
    ["Condições de consulta", "Há conteúdo de consulta aberto a todos e conteúdo que depende de plano ou de caso. Leia, em cada pedido, quando a equipe precisa de uma resposta já publicada ou de um atendimento."],
    ["Condições e disponibilidade", "Condições e disponibilidade de planos mudam: confira sempre as páginas oficiais antes de decidir."],
  ],
  layout: { kind: "cards", pieceUse: "reusable", title: "Atribua um recurso a cada pedido de ajuda", paletteTitle: "Recursos de ajuda e opções de suporte",
    paletteOrder: ["trusted-advisor", "support-center", "marketplace", "enterprise-support", "documentation", "health-dashboard", "partner-network",
      "basic-support", "knowledge-center", "unified-operations", "repost", "business-support-plus"] },
  options,
  slots: [
    { id: "cobranca", title: "Dúvida na fatura", description: "A área financeira não entende uma cobrança e quer falar com a AWS sobre a conta.", requirements: ["billing"] },
    { id: "documentacao", title: "Consultar a documentação técnica", description: "Uma pessoa da equipe quer saber como configurar um recurso. Quer achar uma resposta já publicada, fora do horário comercial e sem abrir um caso.", requirements: ["noCase", "published"] },
    { id: "urgente", title: "Falha urgente em produção", description: "Funções importantes da aplicação estão fora do ar e a equipe precisa de ajuda técnica da AWS agora.", requirements: ["technical", "severity"] },
    { id: "evento", title: "Aviso de evento da AWS", description: "A equipe quer saber se um evento da AWS, atual ou programado, afeta os recursos da conta.", requirements: ["accountEvents", "scheduled"] },
    { id: "otimizacao", title: "Recomendações para a conta", description: "A diretoria quer recomendações de boas práticas, baseadas no que existe na conta, para custo, segurança e disponibilidade.", requirements: ["practices", "inspects"] },
    { id: "especialistas", title: "Especialistas para um projeto", description: "A empresa quer contratar uma organização com experiência em AWS para ajudar a migrar uma aplicação.", requirements: ["expert"] },
    { id: "compra", title: "Software de terceiros", description: "A empresa quer escolher, em um catálogo, um software de segurança de terceiros e pagar pela fatura da conta AWS.", requirements: ["marketplaceBill"] },
    { id: "acompanhamento", title: "Gerente técnico designado", description: "A empresa quer, entre as opções de suporte vigentes, uma que inclua um gerente técnico designado.", requirements: ["tam"] },
  ],
  requirements,
  hints: [
    "Separe três perguntas: preciso falar com alguém (caso), preciso saber se algo da AWS me afeta (evento) ou preciso saber o que melhorar (recomendação)?",
    "Consultas abertas, como documentação, artigos e comunidade, não dependem de caso. Procurar uma organização externa e comprar um software de terceiros são necessidades diferentes.",
    "Um plano de suporte define o que você pode usar. O caso em si é aberto no Support Center.",
  ],
  explanations: [
    ["Atendimento, saúde e boas práticas", "O Support Center registra casos: conta e cobrança para todos e técnicos para planos que os incluem. O Health Dashboard informa eventos que podem afetar a conta. O Trusted Advisor inspeciona a conta e recomenda ações. Nenhum dos três substitui os outros."],
    ["Autoatendimento", "Documentação, Knowledge Center e re:Post são formas de procurar uma resposta sem abrir um caso. Se o cenário só pede uma resposta publicada e não diferencia as três, qualquer uma atende. Quando o cenário não diferencia dois recursos, o resultado aceita ambos. Para um problema urgente em produção, a escolha é um caso técnico."],
    ["Especialistas e software de terceiros", "O AWS Partner Network reúne organizações parceiras, como integradoras e fornecedores de software. O AWS Marketplace é o catálogo de software, dados e serviços de terceiros com cobrança na fatura AWS. Para só encontrar especialistas, ambos servem. Para comprar um software pela fatura da conta, a escolha é o Marketplace."],
    ["Opções de suporte", "A comparação de planos usa critérios explícitos. O Basic é para todas as contas. Os planos pagos incluem casos técnicos. A lista oficial atribui gerente técnico designado ao Enterprise Support e ao Unified Operations. Preços, prazos e condições mudam: consulte as páginas oficiais."],
  ],
  references: [
    ["Guia CLF-C02 · domínio 4", "https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain4.html"],
    ["Planos do AWS Support", "https://docs.aws.amazon.com/awssupport/latest/user/aws-support-plans.html"],
    ["Fim de suporte de Developer, Business e Enterprise On-Ramp", "https://docs.aws.amazon.com/awssupport/latest/user/support-plans-eos.html"],
    ["Gerenciamento de casos no Support Center", "https://docs.aws.amazon.com/awssupport/latest/user/case-management.html"],
    ["AWS Trusted Advisor", "https://docs.aws.amazon.com/awssupport/latest/user/trusted-advisor.html"],
    ["Recursos de solução de problemas e Knowledge Center", "https://docs.aws.amazon.com/awssupport/latest/user/troubleshooting.html"],
    ["Começando com o AWS Health Dashboard", "https://docs.aws.amazon.com/health/latest/ug/getting-started-health-dashboard.html"],
    ["AWS Health Dashboard: saúde dos serviços", "https://docs.aws.amazon.com/health/latest/ug/aws-health-dashboard-status.html"],
    ["AWS Partner Network", "https://aws.amazon.com/partners/"],
    ["O que é o AWS Marketplace", "https://docs.aws.amazon.com/marketplace/latest/buyerguide/what-is-marketplace.html"],
  ],
};
