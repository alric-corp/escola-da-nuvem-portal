import { challengeSummary } from "../catalog.js";

// Desafio CH-V3-05 (#343): Protegendo uma organização AWS, tarefa 2.3 (Domínio 2 — Segurança e conformidade).
// Diferencia-se de CH-V3-04 (#342): enquanto CH-V3-04 ensina estrutura e avaliação de permissões,
// CH-V3-05 ensina autenticação, proteção do usuário-raiz, MFA, IAM Identity Center, federação,
// credenciais temporárias, roles para aplicações e acesso entre contas ao longo do ciclo de vida das identidades.
export const protectingOrganizationSummary = {
  id: "clf-protegendo-organizacao-aws",
  version: 1,
  title: "Protegendo uma organização AWS",
  task: "2.3",
  secondaryTasks: [],
  domainId: "seguranca-conformidade",
  domain: "Segurança e conformidade",
  description: "Escolha como autenticar e proteger funcionários, prestadores, aplicações e múltiplas contas no ciclo de vida de identidades do Grupo Atlântico.",
  icon: ["services", "iam-identity-center"],
  related: [
    "f:credenciais-e-federacao", "c:iam-cognito-identity-center",
    "s:iam-identity-center", "s:iam", "s:organizations", "s:directory-service",
  ],
};

const options = [
  { id: "protecao-raiz", name: "Usuário-raiz sem chaves de acesso e guardado só para tarefas exclusivas", icon: ["services", "iam"] },
  { id: "mfa", name: "Autenticação multifator (MFA) obrigatória no login", icon: ["categories", "security"] },
  { id: "iam-identity-center", name: "AWS IAM Identity Center", icon: ["services", "iam-identity-center"] },
  { id: "federacao-diretorio", name: "Federação com sincronização de usuários e grupos do diretório corporativo", icon: ["services", "directory-service"] },
  { id: "credenciais-temporarias", name: "Sessão com credenciais temporárias e prazo curto de expiração", icon: ["resources", "iam-role"] },
  { id: "role-aplicacao", name: "Role IAM assumida pela própria aplicação na AWS", icon: ["resources", "instance"] },
  { id: "role-entre-contas", name: "Role IAM de acesso entre contas (cross-account role)", icon: ["services", "organizations"] },
  { id: "usuarios-em-cada-conta", name: "Criar usuários IAM e senhas fixas separadas nas 12 contas", icon: ["resources", "users"] },
  { id: "chave-longa-planilha", name: "Compartilhar chave de acesso permanente por arquivo de configuração", icon: ["resources", "document"] },
];

const requirements = {
  R1: { label: "R1", text: "Resguardar a identidade criada com a conta e reservá-la para tarefas exclusivas, sem chaves de acesso." },
  R2: { label: "R2", text: "Exigir um segundo fator de verificação além da senha para impedir invasão caso uma senha vaze." },
  R3: { label: "R3", text: "Oferecer um portal único de entrada para que funcionários acessem várias contas da organização com sessões temporárias." },
  R4: { label: "R4", text: "Usar o login corporativo e refletir no acesso à AWS as mudanças de usuários e grupos do diretório da empresa." },
  R5: { label: "R5", text: "Entregar acesso que expira sozinho ao fim de uma janela curta para um prestador externo, sem credencial eterna." },
  R6: { label: "R6", text: "Permitir que um serviço de backend autentique chamadas a outros recursos da AWS sem chaves salvas no código." },
  R7: { label: "R7", text: "Permitir que analistas autenticados em uma conta AWS assumam acesso controlado em outra conta da organização sem duplicar cadastros." },
};

const assess = (req, answer, notes) =>
  Object.fromEntries(options.map(({ id }) => [id, { fails: id === answer ? [] : [req], explanation: notes[id] }]));

const antiPatterns = {
  "usuarios-em-cada-conta": "Não atende: multiplicar usuários IAM e senhas permanentes nas 12 contas dificulta revogar acessos quando alguém sai da empresa e amplia o risco de credenciais esquecidas.",
  "chave-longa-planilha": "Não atende: chaves de acesso de longa duração compartilhadas não expiram sozinhas, podem vazar sem rastreabilidade individual e contrariam as boas práticas do IAM.",
};

const slots = [
  {
    id: "guarda-usuario-raiz",
    title: "1. Identidade de maior privilégio de uma conta recém-aberta",
    description: "Ao criar novas contas para filiais, um coordenador perguntou se podia usar o e-mail de abertura da conta e gerar uma chave de acesso nele para operar os sistemas no dia a dia.",
    requirements: ["R1"],
    assessments: assess("R1", "protecao-raiz", {
      ...antiPatterns,
      "protecao-raiz": "Atende: reserve o usuário-raiz para tarefas exclusivas e mantenha essa identidade sem chaves de acesso. Em uma conta-membro, as SCPs também limitam o usuário-raiz nas ações que abrangem.",
      mfa: "Não atende: ativar MFA no usuário-raiz é indispensável, mas não basta se a equipe continuar usando o usuário-raiz e chaves dele na rotina diária.",
      "iam-identity-center": "Não atende: o IAM Identity Center organiza o acesso diário das equipes, mas não substitui a regra específica de afastar o usuário-raiz do uso cotidiano e remover chaves dele.",
      "federacao-diretorio": "Não atende: federação atende colaboradores humanos no dia a dia, enquanto esta decisão define a guarda específica do usuário-raiz da conta.",
      "credenciais-temporarias": "Não atende: usar sessões temporárias é ótimo para o dia a dia, mas aqui é preciso definir explicitamente a postura de proteção e reserva do usuário-raiz.",
      "role-aplicacao": "Não atende: roles de aplicação atendem softwares em execução, não a guarda do usuário-raiz da conta.",
      "role-entre-contas": "Não atende: acesso entre contas delega sessões entre contas distintas, sem definir a guarda do usuário-raiz.",
    }),
  },
  {
    id: "barreira-segundo-fator",
    title: "2. Proteção contra senha descoberta em tentativa de phishing",
    description: "A equipe de segurança quer garantir que, mesmo que alguém descubra a senha de uma conta privilegiada ou de um operador, o login seja bloqueado sem a confirmação de um dispositivo físico ou aplicativo autenticador.",
    requirements: ["R2"],
    assessments: assess("R2", "mfa", {
      ...antiPatterns,
      "protecao-raiz": "Não atende: guardar o usuário-raiz reduz exposição, mas o mecanismo que exige um segundo elemento além da senha no momento da autenticação é a MFA.",
      mfa: "Atende: a autenticação multifator (MFA) combina algo que a pessoa sabe (senha) com algo que ela possui (chave de segurança ou código temporário), barrando logins que tenham apenas a senha.",
      "iam-identity-center": "Não atende: o IAM Identity Center suporta MFA, mas a peça conceitual que responde diretamente pela exigência do segundo fator no login é a própria MFA.",
      "federacao-diretorio": "Não atende: federar unifica a origem da identidade, porém sem MFA ativa uma senha vazada no diretório ainda permitiria autenticação.",
      "credenciais-temporarias": "Não atende: credenciais temporárias limitam a duração da sessão depois do login; quem barra a entrada com senha roubada é a MFA.",
      "role-aplicacao": "Não atende: aplicações não digitam senha nem código MFA; esta necessidade trata da autenticação forte de pessoas.",
      "role-entre-contas": "Não atende: assumir role entre contas delega acesso, mas o controle que adiciona o segundo fator ao login humano é a MFA.",
    }),
  },
  {
    id: "portal-unico-equipes",
    title: "3. Acesso centralizado de 80 funcionários a 12 contas AWS",
    description: "Engenheiros, analistas financeiros e suporte precisam entrar diariamente em várias contas do AWS Organizations a partir de um único portal web, recebendo permissões por função sem ter um usuário IAM criado em cada conta.",
    requirements: ["R3"],
    assessments: assess("R3", "iam-identity-center", {
      ...antiPatterns,
      "protecao-raiz": "Não atende: proteger o usuário-raiz é obrigatório, mas não oferece portal único de acesso às 12 contas para os 80 funcionários.",
      mfa: "Não atende: MFA reforça o login, mas não centraliza o acesso multi-conta da força de trabalho.",
      "iam-identity-center": "Atende: o AWS IAM Identity Center é o serviço recomendado para gerenciar de forma centralizada o acesso único (SSO) da força de trabalho a múltiplas contas do AWS Organizations, entregando credenciais temporárias.",
      "federacao-diretorio": "Não atende: a integração com o diretório fornece login corporativo e sincronização de cadastros. Esta posição pede o serviço que oferece o portal central para acessar várias contas.",
      "credenciais-temporarias": "Não atende: o IAM Identity Center entrega credenciais temporárias nos bastidores, mas aqui o requisito pede o serviço central de portal único para as 12 contas.",
      "role-aplicacao": "Não atende: roles de aplicação servem a cargas de software, não ao login humano pelo navegador nas 12 contas.",
      "role-entre-contas": "Não atende: obrigar 80 funcionários a manter um usuário base e trocar manualmente de role conta a conta é menos simples do que o portal central do AWS IAM Identity Center.",
    }),
  },
  {
    id: "ciclo-vida-rh",
    title: "4. Contratação e desligamento sincronizados com o diretório da empresa",
    description: "O RH mantém os colaboradores em um provedor de identidade corporativo externo. A equipe quer usar o mesmo login na AWS e atualizar quem tem acesso e de quais grupos faz parte quando alguém entra, muda de setor ou sai da empresa.",
    requirements: ["R4"],
    assessments: assess("R4", "federacao-diretorio", {
      ...antiPatterns,
      "protecao-raiz": "Não atende: o usuário-raiz não tem relação com o ciclo de admissão e desligamento de colaboradores.",
      mfa: "Não atende: MFA protege a autenticação, mas não desativa sozinha o acesso quando um funcionário deixa a empresa no sistema de RH.",
      "iam-identity-center": "Não atende: o IAM Identity Center recebe a integração. Ativar o serviço por si só deixa em aberto o login pelo provedor externo e a atualização dos usuários e grupos.",
      "federacao-diretorio": "Atende: a federação usa o provedor corporativo para autenticar. A sincronização atualiza usuários e grupos no IAM Identity Center quando o cadastro muda. Sessões já emitidas nas contas AWS podem continuar válidas até expirar e devem ser tratadas à parte no desligamento.",
      "credenciais-temporarias": "Não atende: sessões curtas limitam por quanto tempo um acesso concedido vale. A atualização de usuários e grupos depende da integração com o diretório.",
      "role-aplicacao": "Não atende: esta necessidade trata do ciclo de vida de pessoas no diretório corporativo, não de aplicações.",
      "role-entre-contas": "Não atende: uma role entre contas delega acesso de uma conta AWS a outra, sem vincular o cadastro ao provedor de identidade do RH.",
    }),
  },
  {
    id: "prestador-janela-curta",
    title: "5. Consultor externo convidado para diagnóstico de quatro horas",
    description: "Um especialista externo vai apoiar uma revisão pontual nesta tarde. A segurança exige que as credenciais entregues a ele deixem de valer automaticamente ao final da sessão, sem chave permanente para lembrar de apagar depois.",
    requirements: ["R5"],
    assessments: assess("R5", "credenciais-temporarias", {
      ...antiPatterns,
      "protecao-raiz": "Não atende: jamais se compartilha o usuário-raiz com terceiros, e esta carta não descreve o mecanismo de sessão temporária do consultor.",
      mfa: "Não atende: exigir MFA ajuda no login, mas se o consultor recebesse uma chave permanente ela continuaria válida depois das quatro horas.",
      "iam-identity-center": "Não atende: aqui o foco conceitual do requisito é a natureza da credencial entregue para a janela curta — temporária e com expiração automática, em vez de chave fixa.",
      "federacao-diretorio": "Não atende: o ponto decisivo pedido na posição é usar credenciais temporárias com expiração automática ao fim da janela de quatro horas.",
      "credenciais-temporarias": "Atende: credenciais temporárias (emitidas pelo AWS Security Token Service ao assumir uma role ou sessão federada) possuem prazo curto de validade e expiram automaticamente, evitando credenciais esquecidas após o fim do serviço.",
      "role-aplicacao": "Não atende: o consultor é um prestador humano em janela pontual, não um aplicativo rodando em servidor da AWS.",
      "role-entre-contas": "Não atende: o enunciado não informa que o consultor opera a partir de outra conta AWS; o requisito central é a expiração automática por credenciais temporárias.",
    }),
  },
  {
    id: "microsservico-rastreamento",
    title: "6. Serviço de rastreamento de cargas gravando eventos na AWS",
    description: "O aplicativo que acompanha entregas roda em instâncias Amazon EC2 e funções AWS Lambda, precisando ler filas e gravar dados sem nenhum arquivo de chaves fixas no repositório de código.",
    requirements: ["R6"],
    assessments: assess("R6", "role-aplicacao", {
      ...antiPatterns,
      "protecao-raiz": "Não atende: aplicações nunca usam credenciais do usuário-raiz.",
      mfa: "Não atende: um processo automatizado de software não interage com prompts humanos de MFA.",
      "iam-identity-center": "Não atende: o IAM Identity Center destina-se ao acesso de pessoas (força de trabalho), não à identidade de execução de instâncias EC2 ou funções Lambda.",
      "federacao-diretorio": "Não atende: diretórios de RH autenticam funcionários, não workloads internas na AWS.",
      "credenciais-temporarias": "Não atende: embora a aplicação receba credenciais temporárias por baixo dos panos, o mecanismo próprio para workloads na AWS associarem essa identidade sem chaves no código é uma Role IAM da aplicação.",
      "role-aplicacao": "Atende: aplicações em execução na AWS (como em instâncias EC2, contêineres ou funções Lambda) devem assumir uma Role IAM dedicada à carga, recebendo credenciais temporárias renovadas automaticamente sem chaves no código.",
      "role-entre-contas": "Não atende: aqui a aplicação acessa recursos da própria operação; a questão é substituir chaves fixas no código por uma Role IAM de aplicação.",
    }),
  },
  {
    id: "auditoria-outra-conta",
    title: "7. Analistas da conta Conformidade lendo registros na conta Frota",
    description: "A equipe de governança já está autenticada na conta AWS de Conformidade e precisa consultar relatórios guardados na conta AWS de Frota, sem que ninguém crie usuários IAM duplicados dentro da conta de Frota.",
    requirements: ["R7"],
    assessments: assess("R7", "role-entre-contas", {
      ...antiPatterns,
      "protecao-raiz": "Não atende: a guarda do usuário-raiz não delega leitura controlada de uma conta AWS para outra.",
      mfa: "Não atende: MFA autentica o usuário, mas não estabelece relação de confiança entre a conta Frota e a conta Conformidade.",
      "iam-identity-center": "Não atende: o cenário especifica que os analistas já operam a partir da conta Conformidade e precisam assumir acesso delegado na conta Frota por relação de confiança entre contas.",
      "federacao-diretorio": "Não atende: federação liga um IdP externo à AWS; delegar acesso direto de uma conta AWS confiável para outra conta AWS usa role entre contas.",
      "credenciais-temporarias": "Não atende: a sessão será temporária, mas o mecanismo arquitetural específico que estabelece confiança da conta Frota para identidades da conta Conformidade é a Role IAM entre contas.",
      "role-aplicacao": "Não atende: esta posição trata de delegação controlada entre duas contas AWS distintas, não apenas de uma instância local.",
      "role-entre-contas": "Atende: na conta de origem, Conformidade autoriza seus analistas a assumir a role. Na conta de destino, Frota define em quem a role confia e limita as permissões da sessão temporária à leitura necessária.",
    }),
  },
];

export const protectingOrganization = {
  ...(challengeSummary(protectingOrganizationSummary.id) ?? protectingOrganizationSummary),
  factsCheckedAt: "2026-12-26",
  taskDescription: "Tarefa 2.3 · Escolher mecanismos de autenticação, credenciais temporárias e gestão do ciclo de vida de identidades em múltiplas contas.",
  scenario: "O Grupo Logístico Atlântico cresceu para 12 contas no AWS Organizations, reunindo funcionários próprios, consultores externos temporários e aplicações de rastreamento. Diferente do desafio sobre regras de permissão, aqui seu foco é a autenticação e o ciclo de vida das identidades: como entrar com segurança, evitar chaves permanentes e revogar acessos sem brechas.",
  assumptions: [
    ["Foco no ciclo de vida", "Aqui você decide como pessoas, prestadores e aplicações provam quem são e recebem sessões seguras ao longo do tempo, sem políticas JSON."],
    ["Uso único", "Cada necessidade recebe o mecanismo mais direto para aquela etapa do ciclo de vida."],
  ],
  scenarioRequirements: ["R1", "R2", "R3", "R4", "R5", "R6", "R7"],
  layout: {
    kind: "diagram", pieceUse: "single",
    choiceLabel: "Escolher proteção",
    title: "Proteja a autenticação e o ciclo de vida das identidades nas 12 contas",
    diagramLabel: "Ciclo de vida de identidades do Grupo Atlântico em três etapas",
    paletteTitle: "Mecanismos de autenticação e delegação",
    paletteOrder: [
      "usuarios-em-cada-conta", "role-aplicacao", "mfa", "federacao-diretorio", "chave-longa-planilha",
      "role-entre-contas", "protecao-raiz", "iam-identity-center", "credenciais-temporarias",
    ],
    steps: [
      {
        title: "Etapa 1 · Blindagem da conta e autenticação forte",
        description: "Proteja a identidade máxima de abertura da conta e exija segundo fator de login.",
        branches: [
          { slot: "guarda-usuario-raiz" },
          { slot: "barreira-segundo-fator" },
        ],
      },
      {
        title: "Etapa 2 · Funcionários e prestadores ao longo do tempo",
        description: "Centralize o acesso às 12 contas, sincronize com o RH e limite janelas de terceiros.",
        branches: [
          { slot: "portal-unico-equipes" },
          { slot: "ciclo-vida-rh" },
          { slot: "prestador-janela-curta" },
        ],
      },
      {
        title: "Etapa 3 · Aplicações e colaboração entre contas",
        description: "Elimine chaves fixas no código e delegue leitura entre contas sem duplicar cadastros.",
        branches: [
          { slot: "microsservico-rastreamento" },
          { slot: "auditoria-outra-conta" },
        ],
      },
    ],
  },
  options,
  slots,
  requirements,
  hints: [
    "Compare o risco de tratar uma tarefa administrativa rara e uma atividade diária com a mesma identidade.",
    "Separe três perguntas: como a pessoa prova quem é, de onde vêm os seus grupos e por quanto tempo a sessão vale?",
    "Observe quem precisa acessar cada recurso e em qual conta ele está. Compare o acesso de uma pessoa ao de um programa em execução.",
  ],
  explanations: [
    ["Permissões (CH-V3-04) × autenticação e ciclo de vida (CH-V3-05)", "Enquanto as políticas IAM e SCPs definem o que uma identidade pode fazer (autorização), mecanismos como MFA, federação, IAM Identity Center e credenciais temporárias governam quem entra, por quanto tempo a sessão vale e como encerrar o acesso quando alguém sai da empresa."],
    ["Usuário-raiz e MFA", "Reserve o usuário-raiz para tarefas exclusivas, sem chaves de acesso. Nas contas-membro, as SCPs também limitam as ações que o usuário-raiz pode executar. A MFA acrescenta uma camada de proteção ao login."],
    ["Login corporativo, cadastro e sessões", "A federação delega o login ao provedor corporativo. A sincronização atualiza os usuários e grupos que recebem acesso. Uma sessão de role já emitida na conta AWS tem sua própria validade. O processo de desligamento precisa considerar as sessões existentes."],
    ["Credenciais temporárias em vez de chaves fixas", "Funcionários entram por acesso federado no AWS IAM Identity Center, prestadores recebem sessões com expiração curta, aplicações assumem roles de serviço ou instância e contas parceiras assumem roles entre contas — tudo movido por credenciais temporárias."],
  ],
  references: [
    ["Guia do exame CLF-C02 · Domínio 2 (Tarefa 2.3)", "https://docs.aws.amazon.com/pt_br/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain2.html"],
    ["Boas práticas de segurança no IAM (credenciais temporárias e MFA)", "https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html"],
    ["Proteção e tarefas exclusivas do usuário-raiz", "https://docs.aws.amazon.com/IAM/latest/UserGuide/id_root-user.html"],
    ["O que é o AWS IAM Identity Center", "https://docs.aws.amazon.com/singlesignon/latest/userguide/what-is.html"],
    ["Provedores de identidade e federação no IAM", "https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_providers.html"],
    ["Provedores externos e sincronização no IAM Identity Center", "https://docs.aws.amazon.com/singlesignon/latest/userguide/manage-your-identity-source-idp.html"],
    ["Autenticação e sessões existentes no IAM Identity Center", "https://docs.aws.amazon.com/singlesignon/latest/userguide/authconcept.html"],
    ["Limites das SCPs nas contas-membro", "https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_scps.html"],
    ["Credenciais de segurança temporárias no IAM (AWS STS)", "https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_temp.html"],
    ["Delegação de acesso entre contas AWS com roles", "https://docs.aws.amazon.com/IAM/latest/UserGuide/tutorial_cross-account-with-roles.html"],
  ],
};
