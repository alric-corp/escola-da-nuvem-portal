// Teto da SCP (#277, entregas E1 a E4): matriz de três estados, cenários fixos, explicação do resultado, escopo e exceções.
// Conteúdo estático, fictício e offline. A SCP (Service Control Policy) não concede permissões: define as permissões máximas
// disponíveis para usuários e roles das contas-membro. Fatos conferidos em 26/12/2026 contra a documentação oficial do AWS
// Organizations e do IAM (fontes em scpSources; as páginas em pt_br são tradução automática e o texto em inglês prevalece).
//
// Este módulo é também o dono de dois dados compartilhados:
// - scpOutcomeLabels: os rótulos comuns de resultado por motivo (`reason`), que a #274 consome para que a mesma chave
//   não tenha textos diferentes na mesma página;
// - resolveScpCeiling: o teto da SCP ao longo do caminho da hierarquia (regra H3, H4 e H5), que nenhum contrato assume.
// Nada aqui avalia política do IAM nem decide entre permitido e negado: a decisão continua com a função da #274.
// Os ids de contas e OUs (conta-producao, ou-producao...) são os da árvore fictícia da #276. Este módulo não importa a
// árvore: o caminho entra como argumento de resolveScpCeiling.

export const scpReviewedAt = "2026-12-26";

// Fontes oficiais, uma URL por página. S1 a S12 seguem a numeração do pacote revisado.
export const scpSources = [
  { id: "S1", label: "Políticas de controle de serviço (em inglês)", url: "https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_scps.html" },
  { id: "S3", label: "Como as SCPs são avaliadas (em inglês)", url: "https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_scps_evaluation.html" },
  { id: "S4", label: "Conceitos do AWS Organizations (em inglês)", url: "https://docs.aws.amazon.com/organizations/latest/userguide/orgs_getting-started_concepts.html" },
  { id: "S5", label: "Como as políticas são avaliadas (em inglês)", url: "https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic.html" },
  { id: "S6", label: "Decisão de acesso dentro de uma conta (em inglês)", url: "https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic_policy-eval-denyallow.html" },
  { id: "S7", label: "Negação explícita e negação implícita (em inglês)", url: "https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic_AccessPolicyLanguage_Interplay.html" },
  { id: "S8", label: "Políticas e permissões no IAM (em inglês)", url: "https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies.html" },
  { id: "S9", label: "Usuário raiz de uma conta AWS (em inglês)", url: "https://docs.aws.amazon.com/IAM/latest/UserGuide/id_root-user.html" },
  { id: "S10", label: "Tarefas e entidades fora do alcance das SCPs (em inglês)", url: "https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_scps.html#not-restricted-by-scp" },
];

// Fontes por item (ids de scpSources). Cada afirmação factual aponta para a página oficial que a sustenta.
export const scpSourceRefs = {
  core: ["S1", "S3"], matrix: ["S1", "S3"], intersection: ["S1"], scope: ["S1", "S3", "S4"],
  "scp-cenario-1": ["S1", "S3"], "scp-cenario-2": ["S1", "S7"], "scp-cenario-3": ["S1", "S3"],
  T1: ["S1", "S3"], T2: ["S1", "S7"], T3: ["S1", "S3"], T4: ["S3", "S7"], T5: ["S1", "S3", "S7"], T6: ["S3", "S7"],
  X1: ["S1", "S4"], X2: ["S1", "S6"], X3: ["S1", "S8", "S9", "S10"], X4: ["S1", "S3"], X5: ["S1", "S10"],
};

// Rótulos comuns por `reason` (tabela compartilhada com a #274, seção 12.4 do pacote dela). O complemento de
// `outside-ceiling` diz se a negação é explícita (instrução Deny numa SCP) ou se algum nível do caminho não permite a ação.
export const scpOutcomeLabels = {
  grant: { label: "Permitido" },
  "no-grant": { label: "Negado: negação implícita" },
  "explicit-deny": { label: "Negado: negação explícita" },
  "outside-ceiling": {
    label: "Negado: fora do teto",
    explicit: "por instrução Deny numa SCP (negação explícita)",
    implicit: "em pelo menos um nível do caminho, nenhuma SCP permite a ação",
    explicitJoin: ", ",
    implicitJoin: ", porque ",
  },
};

// Rótulo completo de um resultado de permissionOutcome ({ decision, reason, explicit }), com o complemento quando houver.
export function scpOutcomeLabel({ reason, explicit = false }) {
  const entry = scpOutcomeLabels[reason];
  if (!entry) throw new Error(`Motivo de resultado desconhecido: ${reason}`);
  if (reason !== "outside-ceiling") return entry.label;
  return explicit ? `${entry.label}${entry.explicitJoin}${entry.explicit}` : `${entry.label}${entry.implicitJoin}${entry.implicit}`;
}

// Textos de apoio (E3 e delimitação do modelo).
export const scpCore = {
  title: "Quem limita não concede",
  intro: "A política de controle de serviço (Service Control Policy, SCP) do AWS Organizations não concede permissões. Ela define as permissões máximas disponíveis para usuários e roles do AWS Identity and Access Management (IAM) das contas-membro. Neste modelo, a ação só é permitida quando uma política baseada em identidade a concede e ela está dentro do teto da SCP.",
  notGrant: "A SCP não concede permissões. Ela define as permissões máximas disponíveis para usuários e roles das contas-membro.",
  inside: "Dentro do teto não quer dizer permitido. Sem uma política que conceda a ação, ela é negada por padrão (negação implícita).",
  outside: "A concessão do IAM não ultrapassa o teto da SCP. A ação precisa de um Allow em cada nível do caminho e fica bloqueada se houver um Deny explícito em qualquer nível.",
};

export const scpModel = {
  intro: "Este é um modelo simplificado com uma conta-membro fictícia, uma política baseada em identidade e as SCPs do caminho. A avaliação real da AWS considera outros tipos de política.",
  outOfModel: [
    "políticas baseadas em recurso;",
    "limites de permissões do IAM (permissions boundary), que são outro mecanismo;",
    "políticas de sessão;",
    "políticas de controle de recursos (Resource Control Policies, RCPs);",
    "contas de fora da organização.",
  ],
};

// Cenário fictício (5.1 do pacote). Os ids vêm da árvore fictícia da #276.
export const scpScenario = {
  title: "O cenário fictício",
  organization: "A loja virtual fictícia usa o AWS Organizations com todos os recursos habilitados. As SCPs só estão disponíveis nesse modo.",
  accountId: "conta-producao",
  terms: [
    { term: "Unidade organizacional (OU)", definition: "Agrupa contas e pode conter outras OUs." },
    { term: "Conta-membro", definition: "Conta AWS que faz parte de uma organização e é distinta da conta de gerenciamento." },
    { term: "Caminho", definition: "Sequência que vai da raiz da organização, passa pelas OUs que contêm a conta e chega à própria conta." },
  ],
  principal: "A entidade principal é uma role IAM da conta de produção da loja, dentro da OU Produção, usada pela equipe de relatórios. Os recursos ficam nessa mesma conta-membro.",
  ceiling: "Em cada nível da hierarquia, a SCP padrão FullAWSAccess permite todos os serviços. A exceção é a OU Produção: nela, a FullAWSAccess foi trocada por uma SCP que só permite o Amazon Simple Storage Service (Amazon S3), o Amazon Elastic Compute Cloud (Amazon EC2) e o Amazon CloudWatch. Pela herança, a regra vale também para a OU Pagamentos, aninhada nela.",
  premise: "Nenhuma outra política se aplica.",
};

// Dados de SCP por nó (5.6). Um nó sem anexos tem só a FullAWSAccess, que permite tudo (F14).
// `allow`: "*" ou lista de ações; `deny`: lista de ações. As ações são chaves do cenário (s3, ec2, cloudwatch, dynamodb).
export const scpAttachments = {
  "ou-producao": [{ id: "scp-lista-producao", allow: ["s3", "ec2", "cloudwatch"], deny: [] }],
};

// Variante de T4 e T6: a OU Produção mantém a FullAWSAccess e ganha uma SCP com instrução Deny para criar tabelas no DynamoDB.
export const scpAttachmentsDenyDynamodb = {
  "ou-producao": [
    { id: "scp-full-aws-access", allow: "*", deny: [] },
    { id: "scp-nega-dynamodb", allow: [], deny: ["dynamodb"] },
  ],
};

// Valor efetivo de um nó para a ação (etapa 1 de 5.6): "denies" se alguma SCP do nó tem Deny aplicável; "allows" se alguma
// permite (os Allow do mesmo nível se somam); "not-included" nos demais casos.
function nodeValue(attached, action) {
  if (!attached || attached.length === 0) return "allows";
  if (attached.some(({ deny }) => deny.includes(action))) return "denies";
  if (attached.some(({ allow }) => allow === "*" || allow.includes(action))) return "allows";
  return "not-included";
}

// Teto da conta (etapa 2 de 5.6). `path` é o caminho ordenado da raiz da organização até a conta, com os dois extremos
// (o que `pathTo` da #276 devolve). A conta de gerenciamento fica de fora, em qualquer posição da árvore (H5).
export function resolveScpCeiling({ role, path, attachments = scpAttachments, action }) {
  if (role !== "management" && role !== "member") throw new Error(`Papel de conta desconhecido: ${role}`);
  if (!Array.isArray(path) || path.length === 0) throw new Error("O caminho da conta precisa ter ao menos um nó");
  if (typeof action !== "string" || !action) throw new Error("A ação precisa ser uma chave do cenário");
  if (role === "management") return "none";
  const values = path.map((id) => nodeValue(attachments[id], action));
  if (values.includes("denies")) return "denies";
  if (values.includes("not-included")) return "not-included";
  return "allows";
}

// E1: matriz 2 × 2. O rótulo da célula vem de `reason` (sem complemento: a célula vale para os dois tipos de bloqueio); `state` é o número do estado no pacote (0 = combinação de controle).
export const scpMatrix = {
  caption: "Concessão e teto da SCP: o resultado de cada combinação",
  rowHeader: "Concessão",
  columns: ["Dentro do teto da SCP", "Fora do teto da SCP"],
  rows: [
    {
      label: "A política baseada em identidade concede a ação",
      cells: [
        { state: 1, reason: "grant", text: "Estado 1. Concedido e dentro do teto." },
        { state: 3, reason: "outside-ceiling", text: "Estado 3. Concedido, mas fora do teto: a concessão não ultrapassa o teto." },
      ],
    },
    {
      label: "Nenhuma política aplicável concede a ação",
      cells: [
        { state: 2, reason: "no-grant", text: "Estado 2. Dentro do teto, sem concessão: a SCP não concede." },
        { state: 0, reason: "outside-ceiling", result: "Negado: sem concessão e fora do teto", text: "Há duas causas para a negação." },
      ],
    },
  ],
};

// Diagrama de interseção (E1): descrição textual equivalente, uma linha por região.
export const scpIntersection = {
  title: "Interseção entre o que o IAM concede e o que a SCP permite",
  regions: [
    { id: "both", name: "Região comum: concedido e dentro do teto", result: "Permitido" },
    { id: "scp-only", name: "Só dentro do teto da SCP", result: "Negado: negação implícita" },
    { id: "iam-only", name: "Só concedido pela política baseada em identidade", result: "Negado: fora do teto" },
    { id: "neither", name: "Fora das duas regiões", result: "Negado: sem concessão e fora do teto" },
  ],
  text: "Só a região comum é permitida.",
};

// E2: três cenários fixos, um por estado.
export const scpScenarios = [
  {
    id: "scp-cenario-1",
    state: 1,
    title: "Estado 1: concedido e dentro do teto",
    situation: "A role lê relatórios num bucket do Amazon S3, na mesma conta-membro. A política baseada em identidade concede a leitura, e o S3 está na lista da SCP da OU Produção.",
    outcome: "T1",
    reason: "A política baseada em identidade concede a ação, e a ação está dentro do teto em todos os níveis do caminho.",
  },
  {
    id: "scp-cenario-2",
    state: 2,
    title: "Estado 2: dentro do teto, sem concessão",
    situation: "A role tenta iniciar uma instância do Amazon EC2. O EC2 está na lista da SCP, mas nenhuma política concede a ação.",
    outcome: "T2",
    reason: "Negação implícita por ausência de concessão. A ação está dentro do teto, mas a SCP não concede.",
  },
  {
    id: "scp-cenario-3",
    state: 3,
    title: "Estado 3: concedido, mas fora do teto",
    situation: "A role tenta criar uma tabela no Amazon DynamoDB. A política baseada em identidade concede a ação, mas o DynamoDB não está na lista da SCP da OU Produção.",
    outcome: "T3",
    reason: "Na OU Produção, nenhuma SCP permite essa ação. A política do IAM concede a ação, mas ela fica fora do teto.",
  },
];

// E3: uma linha por combinação (T1 a T6). `input` e `expected` são os da função de resultado da #274 (deny sempre "absent").
// O texto parte do rótulo comum e nomeia as causas de `causes`; T5 e T6 não afirmam ordem de avaliação, e T1 não diz que a SCP concedeu.
export const scpTruthTable = [
  {
    id: "T1", grant: "Concede", ceiling: "Dentro do teto",
    input: { grant: "applicable", deny: "absent", ceiling: "allows" },
    expected: { decision: "allowed", reason: "grant", explicit: false, causes: [] },
    text: "A política baseada em identidade concede a ação e ela está dentro do teto da SCP em todos os níveis do caminho. A SCP não concedeu nada: só não bloqueou.",
  },
  {
    id: "T2", grant: "Não concede", ceiling: "Dentro do teto",
    input: { grant: "absent", deny: "absent", ceiling: "allows" },
    expected: { decision: "denied", reason: "no-grant", explicit: false, causes: ["no-grant"] },
    text: "A ação está dentro do teto, mas nenhuma política baseada em identidade a concede. Sem concessão, a ação é negada por padrão.",
  },
  {
    id: "T3", grant: "Concede", ceiling: "Fora do teto: falta um Allow em pelo menos um nível",
    input: { grant: "applicable", deny: "absent", ceiling: "not-included" },
    expected: { decision: "denied", reason: "outside-ceiling", explicit: false, causes: ["outside-ceiling"] },
    text: "A política baseada em identidade concede a ação, mas a concessão não ultrapassa o teto.",
  },
  {
    id: "T4", grant: "Concede", ceiling: "Fora do teto: Deny numa SCP do caminho",
    input: { grant: "applicable", deny: "absent", ceiling: "denies" },
    expected: { decision: "denied", reason: "outside-ceiling", explicit: true, causes: ["outside-ceiling"] },
    text: "Neste caso, a OU Produção mantém a FullAWSAccess e tem outra SCP com Deny para criar uma tabela no Amazon DynamoDB. A política baseada em identidade concede a ação, e a negação explícita prevalece.",
  },
  {
    id: "T5", grant: "Não concede", ceiling: "Fora do teto: falta um Allow em pelo menos um nível",
    input: { grant: "absent", deny: "absent", ceiling: "not-included" },
    expected: { decision: "denied", reason: "outside-ceiling", explicit: false, causes: ["outside-ceiling", "no-grant"] },
    text: "Há duas causas: a ação está fora do teto e nenhuma política baseada em identidade a concede. O modelo não define ordem entre elas.",
  },
  {
    id: "T6", grant: "Não concede", ceiling: "Fora do teto: Deny numa SCP do caminho",
    input: { grant: "absent", deny: "absent", ceiling: "denies" },
    expected: { decision: "denied", reason: "outside-ceiling", explicit: true, causes: ["outside-ceiling", "no-grant"] },
    text: "Há duas causas: uma negação explícita numa SCP do caminho e a ausência de concessão por política baseada em identidade. O modelo não define ordem entre elas.",
  },
];

// E4: escopo e exceções (aprofundamento). `input` é a entrada da função de resultado; X3 e X5 ficam fora do contrato dela.
export const scpScopeCases = [
  {
    id: "X1", who: "Role da conta de gerenciamento", situation: "A política baseada em identidade concede a ação.",
    input: { grant: "applicable", deny: "absent", ceiling: "none" },
    result: "Permitido", text: "A SCP não se aplica à conta de gerenciamento. A concessão do IAM basta.",
  },
  {
    id: "X2", who: "Role da conta de gerenciamento", situation: "Nenhuma política concede a ação.",
    input: { grant: "absent", deny: "absent", ceiling: "none" },
    result: "Negado: negação implícita", text: "A SCP não se aplica à conta de gerenciamento, e nada concede a ação.",
  },
  {
    id: "X3", who: "Usuário raiz da conta de produção", situation: "Criar a tabela no Amazon DynamoDB, que está fora do teto.",
    input: null,
    result: "Negado", text: "A SCP limita também o usuário raiz de uma conta-membro. Criar a tabela está sujeito a esse limite.",
  },
  {
    id: "X4", who: "Role da conta de desenvolvimento (só a FullAWSAccess no caminho)", situation: "Nenhuma política concede a ação.",
    input: { grant: "absent", deny: "absent", ceiling: "allows" },
    result: "Negado: negação implícita", text: "O teto padrão inclui todas as ações, e a identidade ainda precisa de concessão.",
  },
  {
    id: "X5", who: "Função vinculada a serviço (service-linked role)", situation: "A ação usa as permissões associadas à própria função.",
    input: null,
    result: "Fora do escopo da SCP", text: "A SCP não restringe ações executadas com permissões associadas à própria função vinculada a serviço.",
  },
];

export const scpScope = {
  title: "Aprofundamento: a quem a SCP se aplica, e a quem não",
  summary: "Aprofundamento: escopo e exceções da SCP",
  rules: [
    "A conta de gerenciamento não é afetada pela SCP. A AWS recomenda manter os recursos fora dela, justamente porque a SCP não restringe usuários e roles dessa conta.",
    "O usuário raiz de uma conta-membro é afetado pela SCP. A AWS lista exceções, como contratar o plano Enterprise Support.",
    "Ações realizadas com permissões associadas à própria função vinculada a serviço (service-linked role) ficam fora do alcance da SCP.",
    "As SCPs só estão disponíveis em organizações com todos os recursos habilitados.",
    "Sem concessão não há acesso, mesmo que a FullAWSAccess permita tudo.",
    "O modelo desta página não é o avaliador completo da AWS: deixa de fora o que a delimitação do modelo lista.",
  ],
  member: "Uma conta-membro é uma conta AWS da organização, diferente da conta de gerenciamento. Ela é criada ou convidada a partir da conta de gerenciamento, pertence a uma organização por vez e tem os próprios usuários, roles e usuário raiz.",
  table: {
    caption: "Casos de escopo da SCP",
    headers: ["Quem", "Situação", "Resultado", "Por quê"],
  },
};
