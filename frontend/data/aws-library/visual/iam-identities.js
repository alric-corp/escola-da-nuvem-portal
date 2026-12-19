// Dados das explorações de IAM (#273): "Quem é quem no IAM" em f:identidades-e-permissoes e "Proteja o usuário raiz da
// conta" em f:credenciais-e-federacao. Conteúdo conferido em 19/12/2026 contra a documentação oficial do IAM e do AWS
// Organizations (What is IAM?, IAM Identities, IAM users, IAM user groups, IAM roles, How IAM works, Security best
// practices in IAM, AWS account root user, Root user best practices, Account password policy, MFA in IAM, Policies and
// the root user, SCPs, Organizations: terminology and concepts) e o guia do exame CLF-C02, domínio 2.
//
// Exemplos fictícios e offline: nenhum e-mail, número de conta, ARN, chave ou senha. Não há simulador: a prática de
// cenários fixos fica em decisions.js. O texto de política de permissões usa só "conceder" e "permitir"; "restringir"
// fica para a SCP.

export const iamReviewedAt = "2026-12-19";

// Páginas já existentes que recebem as ligações. O fundamento de governança ganha, em outras entregas da SIGV1, a árvore
// da organização e a seção da SCP; hoje a ligação leva à página, que já existe.
export const iamLinks = {
  governance: { path: "clf-c02/fundamentos/governanca-e-conformidade", label: "Governança e conformidade na nuvem" },
  // Seção "Veja o exemplo" da própria página de identidades: tabela dos elementos hoje, tipos de política depois.
  policies: { section: "aws-library-foundation-visual", label: "Veja o exemplo" },
};

export const iamMap = {
  title: "Quem é quem no IAM",
  intro: "Cinco peças aparecem em quase toda pergunta de IAM. Cada cartão diz o que a peça é, que credencial ela usa e quem a usa. O grupo e a política não fazem login.",
  cards: [
    {
      id: "root",
      name: "Usuário raiz da conta",
      english: "AWS account root user",
      alias: "no guia do exame, usuário-raiz",
      visual: "pictogram/account",
      what: "Identidade criada junto com a conta, com acesso total por padrão aos serviços e recursos dela. Não recebe políticas baseadas em identidade. Numa conta-membro de uma organização do AWS Organizations, as políticas de controle de serviço (SCPs, service control policies) restringem inclusive o usuário raiz.",
      credential: "O e-mail e a senha usados na criação da conta. A MFA é exigida.",
      who: "Só as tarefas que exigem o usuário raiz. No dia a dia, use outra identidade.",
      linkLead: "O efeito das SCPs sobre as contas de uma organização está em",
      link: "governance",
    },
    {
      id: "user",
      name: "Usuário IAM",
      english: "IAM user",
      visual: "pictogram/user",
      what: "Identidade dentro de uma única conta, para uma pessoa ou uma aplicação.",
      credential: "De longa duração: senha e chaves de acesso, conforme o caso. Um usuário IAM novo não tem permissão alguma.",
      who: "Casos específicos. Para pessoas, a recomendação é a federação, com credenciais temporárias.",
    },
    {
      id: "group",
      name: "Grupo IAM",
      english: "IAM user group",
      visual: "pictogram/users",
      what: "Conjunto de usuários IAM, para gerir em comum as permissões deles. Um grupo não contém outro grupo.",
      credential: "Nenhuma própria. O grupo não faz login: quem se autentica é o usuário membro.",
      who: "Organiza as permissões de pessoas e aplicações que são usuários IAM. Cada membro recebe as permissões do grupo.",
    },
    {
      id: "role",
      name: "Role IAM",
      english: "IAM role",
      visual: "resources/iam-role",
      what: "Identidade com permissões, assumida por quem precisa dela, sem ligação fixa a uma pessoa.",
      credential: "Nenhuma de longa duração. A sessão da role recebe credenciais temporárias.",
      who: "Pessoas federadas e workloads, como uma aplicação ou um processo de backend.",
    },
    {
      id: "policy",
      name: "Política IAM",
      english: "IAM policy",
      visual: "pictogram/document",
      what: "Não é uma identidade. É um documento que define ações, recursos e condições.",
      credential: "Não se aplica: a política não faz login.",
      who: "É de onde vêm as permissões das identidades.",
      linkLead: "Os tipos de política e a forma de associá-las ficam em",
      link: "policies",
    },
  ],
  audiences: {
    title: "Pessoa ou workload?",
    items: [
      {
        id: "people",
        name: "Pessoas",
        visual: "pictogram/users",
        text: "Identidade humana: a equipe e os usuários externos que colaboram. Use federação, por exemplo com o AWS IAM Identity Center, e credenciais temporárias.",
      },
      {
        id: "workloads",
        name: "Workloads",
        visual: "pictogram/app",
        text: "Aplicação ou processo de backend. Use uma role IAM, com credenciais temporárias.",
      },
    ],
  },
  callouts: [
    {
      id: "organization-root",
      title: "Usuário raiz da conta não é a raiz da organização",
      text: "A raiz da organização (administrative root) é o contêiner do topo da hierarquia do AWS Organizations. Ela é única, nasce com a organização, não é uma identidade e não faz login. O usuário raiz da conta, ao contrário, é a identidade de login de uma conta.",
      linkLead: "A árvore de uma organização está em",
      link: "governance",
    },
    {
      id: "administrator",
      title: "Administrador não é o usuário raiz",
      text: "Um usuário IAM com permissões de administrador não é o usuário raiz da conta.",
    },
  ],
};

// Fluxo estático de B: quatro etapas, sem animação. O texto de cada etapa também aparece na lista abaixo do desenho.
export const iamFlow = {
  title: "O caminho de um pedido no IAM",
  nodes: ["Credenciais de login", "Autenticação", "Autorização", "Resultado"],
  visual: ["actor:pictogram/user", "action:pictogram/lock", "decision:pictogram/rule", "result:pictogram/result"],
  steps: [
    "A pessoa ou a aplicação apresenta as credenciais de login.",
    "Autenticação: o IAM associa as credenciais a um principal confiável. Com MFA configurada, a resposta do dispositivo também é exigida para concluir a entrada.",
    "Autorização: o IAM identifica as políticas aplicáveis ao pedido e decide permitir ou negar.",
    "Resultado: permitido ou negado. Sem permissão aplicável, o pedido é negado por padrão.",
  ],
  note: "Por padrão, o usuário raiz tem acesso total e, em geral, os pedidos dele aos recursos da conta são permitidos. Numa conta-membro de uma organização, as SCPs restringem inclusive o usuário raiz. Por isso os cenários de prática usam usuários IAM e roles numa conta autônoma fictícia.",
};

// D: relação entre usuários, grupos e políticas. A lista em texto vem antes do desenho e diz tudo o que ele mostra.
export const iamRelations = {
  summary: "Como usuários, grupos e políticas se relacionam",
  facts: [
    "Ana é membro dos grupos Financeiro e Auditoria.",
    "Caio é membro do grupo Financeiro.",
    "A aplicação de relatórios não é membro de grupo e usa a role dela.",
    "Cada grupo recebe as permissões que as políticas associadas a ele concedem. Ana recebe as permissões dos dois grupos.",
  ],
  notes: ["Um grupo não contém outro grupo.", "Quem faz login é o usuário, não o grupo."],
  columns: ["Usuário IAM", "Grupo IAM", "Permissões vêm de políticas"],
  rows: [["Ana", "Financeiro", "Políticas do grupo"], ["Ana", "Auditoria", "Políticas do grupo"], ["Caio", "Financeiro", "Políticas do grupo"]],
};

// C: proteção do usuário raiz. Lista de referência, sem caixas de marcar e sem veredito.
export const rootProtection = {
  title: "Proteja o usuário raiz da conta",
  intro: "O usuário raiz da conta (AWS account root user; no guia do exame, usuário-raiz) é a identidade criada com a conta. A lista resume o que a AWS recomenda e quando ele é necessário. É uma lista de leitura, sem caixas de marcar.",
  checklistTitle: "O que a AWS recomenda",
  checklist: [
    {
      id: "C1",
      text: "Registre MFA para o usuário raiz. Todos os tipos de conta (autônoma, de gerenciamento e membro) exigem MFA no usuário raiz.",
      deepen: {
        summary: "Aprofundamento: mais de um dispositivo de MFA",
        text: "É possível registrar até oito dispositivos de MFA no usuário raiz. A AWS recomenda registrar mais de um e usar MFA resistente a phishing, como passkeys e chaves de segurança.",
      },
    },
    { id: "C2", text: "Use o usuário raiz só nas tarefas que o exigem. Para o dia a dia, crie uma identidade administrativa." },
    { id: "C3", text: "Não crie chaves de acesso para o usuário raiz." },
    { id: "C4", text: "Prefira credenciais temporárias: pessoas por federação (por exemplo, com o IAM Identity Center) e workloads por roles IAM." },
    { id: "C5", text: "Conceda às identidades do dia a dia só as permissões necessárias à tarefa (menor privilégio)." },
    { id: "C6", text: "Use uma senha forte e única para o usuário raiz. A política de senha do IAM vale para usuários IAM e não se aplica à senha do usuário raiz." },
  ],
  tasksTitle: "Três tarefas que exigem o usuário raiz",
  tasks: [
    "Fechar uma conta autônoma.",
    "Restaurar permissões quando o único administrador IAM revogou as próprias.",
    "Registrar-se como vendedor no Reserved Instance Marketplace.",
  ],
  comparison: {
    summary: "Aprofundamento: conta autônoma × conta-membro com acesso raiz centralizado",
    intro: "O acesso raiz centralizado (centralized root access) é um recurso do IAM para contas-membro do AWS Organizations. Ele muda o que há para proteger e quem executa as tarefas privilegiadas.",
    caption: "Conta autônoma e conta-membro com acesso raiz centralizado",
    headers: ["Aspecto", "Conta autônoma", "Conta-membro com acesso raiz centralizado"],
    rows: [
      [
        "Credenciais do usuário raiz",
        "Existem (e-mail e senha da criação da conta) e precisam de proteção, com MFA.",
        "A conta de gerenciamento ou o administrador delegado do IAM pode removê-las. Contas novas criadas no Organizations não têm credenciais do usuário raiz por padrão. Sem elas, não há senha nem MFA de usuário raiz a proteger.",
      ],
      [
        "Tarefas que exigem o usuário raiz",
        "Alterar o e-mail, a senha e as chaves do usuário raiz e fechar a conta exigem o usuário raiz.",
        "A conta de gerenciamento ou o administrador delegado do IAM pode executar algumas tarefas privilegiadas na conta-membro. Com todos os recursos, usuários ou roles autorizados na conta de gerenciamento e no administrador delegado podem fechar contas-membro e atualizar o e-mail do usuário raiz delas.",
      ],
      [
        "SCP",
        "Não há SCP, porque a conta não faz parte de uma organização.",
        "As SCPs da organização restringem inclusive o usuário raiz. Elas não afetam a conta de gerenciamento.",
      ],
    ],
    linkLead: "A árvore de uma organização e a ação das SCPs estão em",
  },
};
