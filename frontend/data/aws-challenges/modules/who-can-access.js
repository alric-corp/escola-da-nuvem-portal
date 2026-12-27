import { challengeSummary } from "../catalog.js";

// Desafio CH-V3-04 (#342): Quem pode acessar o quê?, tarefa 2.3 (Domínio 2 — Segurança e conformidade).
// Trabalha visualmente Usuário IAM, Grupo IAM, Role IAM, Política IAM (gerenciada pela AWS × personalizada),
// menor privilégio, permissão concedida × não concedida, Deny explícito e SCP como teto organizacional, sem JSON.
export const whoCanAccessSummary = {
  id: "clf-quem-pode-acessar",
  version: 1,
  title: "Quem pode acessar o quê?",
  task: "2.3",
  secondaryTasks: [],
  domainId: "seguranca-conformidade",
  domain: "Segurança e conformidade",
  description: "Organize usuários, grupos, roles e políticas na Clínica VidaPlena e determine o resultado efetivo de quatro pedidos de acesso sem ler JSON.",
  icon: ["services", "iam"],
  related: ["f:identidades-e-permissoes", "f:governanca-e-conformidade", "s:iam", "s:organizations"],
};

const structurePool = [
  { id: "iam-user", name: "Usuário IAM (IAM User)", icon: ["resources", "users"] },
  { id: "iam-group", name: "Grupo IAM (IAM User Group)", icon: ["resources", "users"] },
  { id: "iam-role", name: "Role IAM para aplicação (IAM Role)", icon: ["resources", "iam-role"] },
  { id: "aws-managed-policy", name: "Política IAM gerenciada pela AWS", icon: ["resources", "document"] },
  { id: "customer-managed-policy", name: "Política IAM personalizada (gerenciada pelo cliente)", icon: ["services", "iam"] },
];

const decisionPool = [
  { id: "permitido", name: "Permitido: ação concedida e dentro do limite", icon: ["categories", "security"] },
  { id: "negado-implicito", name: "Negado por padrão: falta concessão no IAM", icon: ["categories", "management"] },
  { id: "negado-deny-explicito", name: "Negado: Deny explícito prevalece", icon: ["categories", "security"] },
  { id: "negado-teto-scp", name: "Negado: fora do limite organizacional (SCP)", icon: ["services", "organizations"] },
];

const options = [...structurePool, ...decisionPool];

const requirements = {
  R1: { label: "R1", text: "Reunir permissões comuns para vários usuários IAM da mesma equipe sem atribuir políticas pessoa por pessoa." },
  R2: { label: "R2", text: "Entregar credenciais temporárias a uma aplicação em execução na AWS sem guardar chaves fixas no servidor." },
  R3: { label: "R3", text: "Reaproveitar uma política pronta e mantida pela própria AWS para uma função padrão de visualização geral." },
  R4: { label: "R4", text: "Aplicar menor privilégio restringindo ações somente ao bucket específico da unidade, com regras sob medida da empresa." },
  R5: { label: "R5", text: "Determinar o resultado quando o pedido está dentro do limite das SCPs e falta uma concessão no IAM." },
  R6: { label: "R6", text: "Determinar o resultado quando a política IAM concede a ação, a SCP da conta-membro permite o serviço e não há negação." },
  R7: { label: "R7", text: "Determinar o resultado quando uma política concede a ação, mas outra política aplicável traz um Deny explícito para ela." },
  R8: { label: "R8", text: "Determinar o resultado quando o IAM concede a criação da instância, mas a lista de permissões da unidade organizacional inclui apenas outra Região." },
};

const assessPool = (pool, req, valid, notes) =>
  Object.fromEntries(pool.map(({ id }) => [id, { fails: valid.includes(id) ? [] : [req], explanation: notes[id] }]));

const wrongStructureRole = "Esta posição pede uma peça de identidade ou política IAM (usuário, grupo, role ou tipo de política), e não um veredito de acesso.";
const wrongDecisionRole = "Esta posição pede o resultado efetivo da avaliação do pedido (permitido ou motivo da negação), e não uma peça cadastral.";

const slots = [
  {
    id: "equipe-faturamento",
    title: "1. Cinco analistas com a mesma função",
    description: "Cinco analistas de faturamento já possuem usuários IAM na conta e precisam receber exatamente o mesmo conjunto de permissões, facilitando entradas e saídas da equipe.",
    requirements: ["R1"],
    wrongRole: wrongStructureRole,
    assessments: assessPool(structurePool, "R1", ["iam-group"], {
      "iam-user": "Não atende: o Usuário IAM representa uma identidade individual. Anexar permissões diretamente em cada usuário dificulta manter cinco pessoas sincronizadas.",
      "iam-group": "Atende: o Grupo IAM reúne usuários IAM para administrar permissões em conjunto. O grupo não é uma identidade de login; cada membro entra com seu usuário e herda as permissões anexadas ao grupo.",
      "iam-role": "Não atende: esta posição organiza usuários IAM já existentes na conta sob um mesmo conjunto de políticas. Para agrupar usuários IAM, a peça própria é o Grupo IAM.",
      "aws-managed-policy": "Não atende: uma política define regras de permissão, mas não agrupa os cinco usuários IAM. Primeiro reúne-se a equipe em um Grupo IAM para anexar a política uma só vez.",
      "customer-managed-policy": "Não atende: a política personalizada descreve permissões específicas, porém continua sendo um documento, não o contêiner que agrupa os cinco usuários IAM.",
    }),
  },
  {
    id: "servico-agendamento",
    title: "2. Aplicação de agendamentos em instância EC2",
    description: "O sistema que confirma consultas roda em uma instância Amazon EC2 e precisa gravar comprovantes no Amazon S3 sem chaves permanentes salvas em arquivos.",
    requirements: ["R2"],
    wrongRole: wrongStructureRole,
    assessments: assessPool(structurePool, "R2", ["iam-role"], {
      "iam-user": "Não atende: criar um Usuário IAM para uma aplicação exigiria chaves de acesso de longa duração, que podem ser expostas e precisam de rotação manual.",
      "iam-group": "Não atende: um Grupo IAM só reúne usuários IAM e não entrega credenciais temporárias a uma instância Amazon EC2.",
      "iam-role": "Atende: uma Role IAM associada à instância entrega credenciais temporárias renovadas automaticamente à aplicação, sem guardar chaves fixas no código.",
      "aws-managed-policy": "Não atende: uma política define o que pode ser feito, mas não é a identidade assumida pela instância EC2. A política é anexada à Role IAM.",
      "customer-managed-policy": "Não atende: a política personalizada define permissões, porém a aplicação precisa assumir uma Role IAM para receber credenciais temporárias.",
    }),
  },
  {
    id: "auditor-visao-padrao",
    title: "3. Permissão pronta de leitura geral para auditoria",
    description: "Um revisor interno precisa apenas visualizar metadados de vários serviços da conta, uma função comum já coberta por catálogo padrão mantido e atualizado pela AWS.",
    requirements: ["R3"],
    wrongRole: wrongStructureRole,
    assessments: assessPool(structurePool, "R3", ["aws-managed-policy"], {
      "iam-user": "Não atende: Usuário IAM é uma identidade, enquanto a necessidade pede escolher o tipo de documento de política já mantido pela AWS.",
      "iam-group": "Não atende: Grupo IAM organiza usuários, mas não é o documento pronto de permissões mantido pela AWS.",
      "iam-role": "Não atende: Role IAM é uma identidade assumível; falta escolher qual tipo de política IAM define as permissões padrão.",
      "aws-managed-policy": "Atende: uma Política IAM gerenciada pela AWS é criada e atualizada pela própria AWS para funções de trabalho comuns, como leitura geral para revisão, sem precisar escrever regras do zero.",
      "customer-managed-policy": "Não atende: criar uma política personalizada daria manutenção extra à equipe para cobrir dezenas de serviços quando uma política gerenciada pela AWS já atende à função padrão.",
    }),
  },
  {
    id: "menor-privilegio-laudos",
    title: "4. Permissão restrita somente ao bucket de laudos",
    description: "A aplicação da unidade Norte só pode ler e gravar objetos no bucket específico de laudos dessa unidade, ficando impedida de tocar nos demais buckets da clínica.",
    requirements: ["R4"],
    wrongRole: wrongStructureRole,
    assessments: assessPool(structurePool, "R4", ["customer-managed-policy"], {
      "iam-user": "Não atende: Usuário IAM é uma identidade, não o documento de permissão ajustado a um recurso específico.",
      "iam-group": "Não atende: Grupo IAM reúne usuários e não substitui a criação de uma regra restrita a um único bucket da empresa.",
      "iam-role": "Não atende: a aplicação já usa uma Role IAM, mas a pergunta trata de qual tipo de política anexar a ela para limitar o acesso ao bucket exato.",
      "aws-managed-policy": "Não atende: políticas gerenciadas pela AWS são genéricas (por exemplo, acesso amplo ao S3) porque a AWS não conhece os nomes dos buckets exclusivos da clínica. Elas excederiam o menor privilégio.",
      "customer-managed-policy": "Atende: a Política IAM personalizada (gerenciada pelo cliente) permite que a própria clínica conceda apenas as ações necessárias no bucket exato da unidade, cumprindo o princípio de menor privilégio.",
    }),
  },
  {
    id: "pedido-sem-politica",
    title: "5. Pedido de um usuário novo ainda sem grupo nem política",
    description: "Rafael acaba de ganhar um Usuário IAM na conta-membro e tenta listar buckets do Amazon S3. A ação está dentro do limite das SCPs. Rafael ainda está sem grupo e sem política IAM associada.",
    requirements: ["R5"],
    wrongRole: wrongDecisionRole,
    assessments: assessPool(decisionPool, "R5", ["negado-implicito"], {
      permitido: "Não atende: no IAM todo pedido começa negado por padrão. Sem uma política aplicável concedendo Allow, nenhuma ação é liberada.",
      "negado-implicito": "Atende: um Usuário IAM novo começa sem permissões. Quando nenhuma política concede a ação (ausência de Allow), o IAM bloqueia o pedido por negação implícita (padrão).",
      "negado-deny-explicito": "Não atende: ninguém anexou uma regra de proibição explícita a Rafael; o bloqueio ocorre simplesmente porque nenhuma permissão foi concedida ainda.",
      "negado-teto-scp": "Não atende: mesmo que a SCP da organização permita o Amazon S3, a SCP nunca concede permissões. Sem política IAM concedendo a ação, a causa é a negação implícita.",
    }),
  },
  {
    id: "pedido-faturamento-valido",
    title: "6. Leitura concedida ao grupo dentro de serviço liberado na OU",
    description: "Bianca faz parte do Grupo IAM Faturamento, cuja política concede leitura ao bucket financeiro. A conta-membro está numa OU cuja SCP permite o Amazon S3, e não existe regra de negação.",
    requirements: ["R6"],
    wrongRole: wrongDecisionRole,
    assessments: assessPool(decisionPool, "R6", ["permitido"], {
      permitido: "Atende: as duas condições são cumpridas na conta-membro — a política IAM herdada do grupo concede a leitura, o serviço está dentro do limite máximo da SCP da organização e não há nenhum Deny explícito.",
      "negado-implicito": "Não atende: Bianca herda a concessão (Allow) da política associada ao Grupo IAM Faturamento, portanto há permissão concedida.",
      "negado-deny-explicito": "Não atende: o cenário informa que não existe regra de negação explícita em nenhuma política aplicável.",
      "negado-teto-scp": "Não atende: o Amazon S3 está permitido no limite da SCP da unidade organizacional, logo a SCP não bloqueia a leitura.",
    }),
  },
  {
    id: "pedido-exclusao-bloqueada",
    title: "7. Concessão em um grupo × proibição explícita em outro",
    description: "André pertence ao grupo Operação (política que permite ler, gravar e excluir arquivos) e ao grupo Guarda Legal (política com Deny explícito para excluir arquivos). Ele tenta excluir um arquivo.",
    requirements: ["R7"],
    wrongRole: wrongDecisionRole,
    assessments: assessPool(decisionPool, "R7", ["negado-deny-explicito"], {
      permitido: "Não atende: pertencer a um grupo que permite excluir não supera uma proibição explícita. Na avaliação do IAM, qualquer Deny explícito vence qualquer Allow.",
      "negado-implicito": "Não atende: a negação implícita só ocorre quando falta um Allow. Aqui o grupo Operação concedeu Allow, mas o segundo grupo aplicou um Deny explícito.",
      "negado-deny-explicito": "Atende: um usuário herda as políticas de todos os grupos a que pertence. Quando uma política concede Allow e outra impõe um Deny explícito para a mesma ação, o Deny explícito sempre prevalece.",
      "negado-teto-scp": "Não atende: a proibição descrita veio da política IAM do grupo Guarda Legal dentro da conta, não de uma SCP do AWS Organizations.",
    }),
  },
  {
    id: "pedido-fora-do-teto",
    title: "8. Pedido de criação de instância em outra Região",
    description: "A política IAM de Helena concede acesso administrativo na conta-membro de Testes. Na unidade organizacional (OU), a lista de permissões das SCPs só inclui São Paulo para criar instâncias. Helena pede uma instância na Virgínia do Norte. Nenhuma política aplicável tem Deny explícito para o pedido.",
    requirements: ["R8"],
    wrongRole: wrongDecisionRole,
    assessments: assessPool(decisionPool, "R8", ["negado-teto-scp"], {
      permitido: "Não atende: em uma conta-membro do AWS Organizations, uma política IAM — mesmo administrativa — não consegue ultrapassar o limite máximo definido pela SCP da OU.",
      "negado-implicito": "Não atende: dentro do IAM da conta, a política administrativa de Helena concedia a ação; quem barrou o pedido foi o teto organizacional da SCP.",
      "negado-deny-explicito": "Não atende: uma SCP também pode conter Deny explícito. Neste pedido, a lista de permissões da OU omite a Virgínia do Norte e nenhuma política aplicável contém uma proibição expressa para a ação.",
      "negado-teto-scp": "Atende: a Virgínia do Norte ficou fora da lista de permissões da SCP na OU. Falta Allow nesse nível do caminho da conta. A permissão administrativa de Helena no IAM fica sujeita a esse limite.",
    }),
  },
];

export const whoCanAccess = {
  ...(challengeSummary(whoCanAccessSummary.id) ?? whoCanAccessSummary),
  factsCheckedAt: "2026-12-26",
  taskDescription: "Tarefa 2.3 · Compreender identidades, políticas, menor privilégio e avaliação conceitual de permissões no AWS IAM.",
  scenario: "A Clínica VidaPlena opera sistemas de agendamento e faturamento em contas-membro de uma organização no AWS Organizations. Na primeira etapa, escolha a peça conceitual do IAM que organiza cada acesso com menor privilégio. Na segunda etapa, indique o resultado efetivo de quatro tentativas de acesso, sem precisar ler código nem políticas em JSON.",
  assumptions: [
    ["Sem JSON", "Todas as regras estão descritas em linguagem simples. No CLF-C02 você interpreta finalidade e efeito das políticas, sem escrever documentos JSON."],
    ["Conta-membro na organização", "Os pedidos da etapa 2 ocorrem em uma conta-membro sujeita às políticas IAM da conta e ao limite organizacional (SCP) da sua unidade organizacional (OU)."],
    ["Sem outras políticas ocultas", "Considere apenas as políticas mencionadas em cada cartão (sem políticas baseadas em recurso ou limites adicionais não citados)."],
    ["Escopo", "Exercício conceitual com nomes e cenários fictícios, sem dados reais de pacientes ou credenciais."],
  ],
  assumptionNote: "Uma peça pode ser escolhida mais de uma vez se fizer sentido na sua análise, mas observe se a posição pede uma peça estrutural ou um resultado de acesso.",
  factTable: {
    title: "Resumo visual: quem é quem nas permissões e como o pedido é decidido",
    caption: "Papel conceitual de cada elemento na avaliação de permissões do IAM e limite da SCP",
    columns: ["Elemento", "Faz login?", "Papel nas permissões"],
    rows: [
      ["Usuário IAM (IAM User)", "Sim", "Identidade individual de uma conta; começa sem nenhuma permissão."],
      ["Grupo IAM (IAM User Group)", "Não", "Coleção de usuários IAM para atribuir políticas em comum; um grupo não contém outro grupo."],
      ["Role IAM (IAM Role)", "Assumida", "Identidade assumida por aplicações ou pessoas federadas com credenciais temporárias."],
      ["Política IAM (gerenciada × personalizada)", "Não", "Documento que concede ou nega ações; a da AWS é pronta para uso comum e a do cliente ajusta o menor privilégio aos recursos próprios."],
      ["SCP (AWS Organizations)", "Não", "Não concede permissões: define apenas o limite máximo que políticas IAM podem alcançar nas contas-membro."],
    ],
    note: "Regra prática sem JSON: todo pedido começa negado; só passa se houver Allow no IAM, estiver dentro do limite da SCP (em conta-membro) e não sofrer nenhum Deny explícito.",
  },
  layout: {
    kind: "diagram", pieceUse: "reusable",
    choiceLabel: "Escolher peça",
    reuseNote: "Uma peça pode ser escolhida mais de uma vez se fizer sentido na sua análise, mas observe se a posição pede uma peça estrutural ou um resultado de acesso.",
    title: "Estruture o acesso e avalie os quatro pedidos da Clínica VidaPlena",
    diagramLabel: "Duas etapas de controle de acesso: estruturação no IAM e decisão de pedidos",
    paletteTitle: "Identidades, políticas e resultados de avaliação",
    paletteOrder: [
      "negado-implicito", "aws-managed-policy", "iam-role", "permitido",
      "customer-managed-policy", "negado-teto-scp", "iam-user", "negado-deny-explicito", "iam-group",
    ],
    steps: [
      {
        title: "Etapa 1 · Quem recebe e onde fica a permissão",
        description: "Escolha entre usuário, grupo, role e políticas gerenciadas ou personalizadas.",
        branches: [
          { slot: "equipe-faturamento" },
          { slot: "servico-agendamento" },
          { slot: "auditor-visao-padrao" },
          { slot: "menor-privilegio-laudos" },
        ],
      },
      {
        title: "Etapa 2 · O pedido passa ou é barrado?",
        description: "Avalie concessão no IAM, negação implícita, Deny explícito e limite da SCP.",
        branches: [
          { slot: "pedido-sem-politica" },
          { slot: "pedido-faturamento-valido" },
          { slot: "pedido-exclusao-bloqueada" },
          { slot: "pedido-fora-do-teto" },
        ],
      },
    ],
  },
  options,
  slots,
  requirements,
  hints: [
    "Na etapa 1, separe identidade (quem age: usuário ou role), agrupamento de pessoas (grupo) e documento de regras (política pronta da AWS × política sob medida do cliente).",
    "Na etapa 2, siga três perguntas em ordem: alguma política IAM concedeu Allow? Existe algum Deny explícito? Em conta-membro, a ação cabe dentro do teto da SCP?",
    "Lembre: a SCP nunca concede acesso sozinha, e um Deny explícito sempre vence qualquer Allow.",
  ],
  explanations: [
    ["Identidade × grupo × política", "Usuários IAM e Roles IAM são identidades; aplicações em EC2 devem usar Roles IAM com credenciais temporárias. O Grupo IAM apenas organiza usuários IAM e não faz login. As Políticas IAM são os documentos que definem as permissões."],
    ["Política gerenciada pela AWS × personalizada", "Políticas gerenciadas pela AWS aceleram perfis comuns e são atualizadas pela AWS, mas costumam abranger recursos de forma ampla. Quando o menor privilégio exige apontar apenas um bucket ou tabela específica da empresa, cria-se uma política personalizada (gerenciada pelo cliente)."],
    ["Negação implícita × Deny explícito", "Por padrão, tudo o que não foi permitido está negado (negação implícita): um Allow resolve. Já um Deny explícito bloqueia a ação mesmo que outra política dê acesso total."],
    ["SCP como teto organizacional", "Uma SCP do AWS Organizations limita as permissões de contas-membro. No caminho da conta, a ação precisa de Allow nas SCPs de cada nível. Um Deny explícito em qualquer nível também bloqueia a ação. No exercício, a concessão para agir vem da política IAM."],
  ],
  references: [
    ["Guia do exame CLF-C02 · Domínio 2 (Tarefa 2.3)", "https://docs.aws.amazon.com/pt_br/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain2.html"],
    ["Identidades do IAM (usuários, grupos de usuários e roles)", "https://docs.aws.amazon.com/IAM/latest/UserGuide/id.html"],
    ["Políticas gerenciadas pela AWS e políticas gerenciadas pelo cliente", "https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies_managed-vs-inline.html"],
    ["Lógica de avaliação de políticas no IAM (Allow e Deny explícito)", "https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic.html"],
    ["Políticas de controle de serviço (SCPs) no AWS Organizations", "https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_scps.html"],
    ["Como o AWS Organizations avalia Allow e Deny em SCPs", "https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_scps_evaluation.html"],
  ],
};
