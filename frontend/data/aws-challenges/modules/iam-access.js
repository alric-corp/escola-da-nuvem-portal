import { challengeSummary } from "../catalog.js";

// Desafio conceitual de identidade e acesso (tarefa 2.3). Sem policies, comandos ou configuração real.
// O resumo (clf-identidades-menor-privilegio) é registrado em catalog.js pelo integrador.
const requirements = {
  R1: { label: "R1", text: "As pessoas da equipe entram em várias contas da loja por um login centralizado." },
  R2: { label: "R2", text: "Nenhuma pessoa nem aplicação guarda chave de acesso de longa duração. O acesso usa credenciais temporárias." },
  R3: { label: "R3", text: "A aplicação em EC2 recebe o acesso pela própria instância, sem chave guardada no código ou no servidor." },
  R4: { label: "R4", text: "A equipe de análise, que tem conta própria, lê os relatórios da loja sem receber usuário permanente na conta da loja." },
  R5: { label: "R5", text: "O usuário raiz fica protegido com um segundo fator e fora do uso do dia a dia." },
  R6: { label: "R6", text: "A senha do banco de dados fica fora do código e é trocada periodicamente por rotação automática, sem alterar a aplicação." },
  R7: { label: "R7", text: "Cada função de trabalho recebe somente as permissões de que precisa, sem acesso total por conveniência." },
};

const options = [
  { id: "identity-center", name: "AWS IAM Identity Center", icon: ["services", "iam-identity-center"] },
  { id: "iam-users", name: "Usuários IAM individuais com senha", icon: ["resources", "users"] },
  { id: "role-instance", name: "Role IAM da instância", icon: ["resources", "iam-role"] },
  { id: "role-cross-account", name: "Role IAM entre contas", icon: ["resources", "iam-role"] },
  { id: "access-key", name: "Chave de acesso de longa duração", icon: ["services", "iam"] },
  { id: "secrets-manager", name: "AWS Secrets Manager", icon: ["services", "secrets-manager"] },
  { id: "parameter-store", name: "Parameter Store (Systems Manager)", icon: ["services", "systems-manager"] },
  { id: "root-mfa", name: "MFA na raiz e uso só nas tarefas exclusivas", icon: ["services", "iam"] },
  { id: "root-daily", name: "Raiz usada no dia a dia", icon: ["services", "iam"] },
  { id: "minimum-permissions", name: "Permissões mínimas por função de trabalho", icon: ["services", "iam"] },
  { id: "full-admin", name: "Acesso de administrador para todos", icon: ["services", "iam"] },
];

const slots = [
  {
    id: "pessoas", title: "Pessoas da equipe",
    description: "Atendimento, financeiro e desenvolvimento entram nas contas da loja pelo navegador.", requirements: ["R1", "R2"],
    assessments: {
      "identity-center": { fails: [], explanation: "O IAM Identity Center centraliza o acesso das pessoas às contas e entrega credenciais temporárias. As permissões são atribuídas por conta e por função de trabalho." },
      "iam-users": { fails: ["R1", "R2"], explanation: "Usuários IAM funcionam em uma conta, mas cada conta teria seu conjunto de usuários e senhas, e as credenciais de longa duração precisam ser administradas. Com várias contas, o acesso centralizado é mais simples de manter." },
      "access-key": { fails: ["R1", "R2"], explanation: "Uma chave de acesso de longa duração pode vazar, exige troca manual e não oferece login centralizado. Pessoas devem usar credenciais temporárias." },
      "role-cross-account": { fails: ["R1"], explanation: "A role entre contas é assumida por uma identidade de outra conta. Ela entrega credenciais temporárias, mas não substitui o login centralizado das pessoas da própria loja." },
    },
    wrongRole: "Esse mecanismo não serve para as pessoas da equipe entrarem nas contas.",
  },
  {
    id: "aplicacao", title: "Aplicação de pedidos em EC2",
    description: "O sistema de pedidos roda em uma instância e acessa outro serviço da AWS sem ninguém por trás.", requirements: ["R2", "R3"],
    assessments: {
      "role-instance": { fails: [], explanation: "A role associada à instância dá à aplicação credenciais temporárias que a AWS renova. Não há chave guardada. As permissões da role definem o que a aplicação pode fazer." },
      "access-key": { fails: ["R2", "R3"], explanation: "Uma chave de longa duração guardada na instância ou no código pode vazar e precisa de troca manual. A instância pode receber o acesso por uma role." },
      "iam-users": { fails: ["R2", "R3"], explanation: "Um usuário IAM é uma identidade com credenciais de longa duração, pensada para uma pessoa ou caso específico. Uma aplicação no EC2 usa uma role." },
      "identity-center": { fails: ["R3"], explanation: "O IAM Identity Center atende a pessoas que entram nas contas. A aplicação é uma workload e recebe acesso por uma role da instância." },
    },
    wrongRole: "Esse mecanismo não entrega o acesso à aplicação pela própria instância.",
  },
  {
    id: "equipe", title: "Equipe de análise de outra conta",
    description: "A equipe de dados tem uma conta AWS própria e precisa ler os relatórios que ficam na conta da loja.", requirements: ["R2", "R4"],
    assessments: {
      "role-cross-account": { fails: [], explanation: "Uma role na conta da loja define quem pode assumi-la (a conta da equipe) e o que a sessão pode fazer. A equipe recebe credenciais temporárias e não ganha usuário na conta da loja." },
      "iam-users": { fails: ["R2", "R4"], explanation: "Criar usuários IAM para a outra equipe cria credenciais permanentes na conta da loja que alguém precisa administrar. A role entre contas evita isso." },
      "access-key": { fails: ["R2", "R4"], explanation: "Compartilhar uma chave de longa duração cria credencial permanente, difícil de rastrear por pessoa e de revogar sem afetar quem a usa." },
      "identity-center": { fails: ["R4"], explanation: "O IAM Identity Center serve ao acesso da força de trabalho da própria organização às contas. Neste cenário a outra equipe já tem conta e assume uma role entre contas." },
    },
    wrongRole: "Esse mecanismo não dá à equipe de outra conta um acesso delegado e temporário.",
  },
  {
    id: "raiz", title: "Usuário raiz da conta",
    description: "A raiz foi criada na abertura da conta e tem poder total sobre ela.", requirements: ["R5"],
    assessments: {
      "root-mfa": { fails: [], explanation: "O segundo fator reduz o risco se a senha for descoberta. A raiz fica reservada às poucas tarefas que só ela executa. O trabalho diário usa identidades com permissões limitadas." },
      "root-daily": { fails: ["R5"], explanation: "A raiz tem acesso total. Usá-la no dia a dia aumenta o impacto de qualquer erro ou vazamento." },
      "access-key": { fails: ["R5"], explanation: "Uma chave de acesso de longa duração para a raiz amplia o risco, porque dá poder total a uma credencial que pode vazar." },
    },
    wrongRole: "Esse mecanismo não protege o usuário raiz.",
  },
  {
    id: "segredo", title: "Senha do banco de dados",
    description: "A aplicação precisa da senha do banco e a equipe quer trocá-la periodicamente.", requirements: ["R6"],
    assessments: {
      "secrets-manager": { fails: [], explanation: "O Secrets Manager guarda o segredo fora do código, controla quem o lê e oferece rotação gerenciada. A aplicação busca o valor atual quando precisa." },
      "parameter-store": { fails: ["R6"], explanation: "O Parameter Store guarda configuração e pode cifrar valores, mas não faz rotação de credenciais. Para senhas de banco, a AWS recomenda o Secrets Manager, que tem rotação automática. Para um valor que não é segredo ou não precisa de rotação, ele é uma opção adequada." },
      "access-key": { fails: ["R6"], explanation: "Uma chave de acesso identifica quem chama a AWS. Ela não é o lugar para guardar a senha de um banco de dados." },
    },
    wrongRole: "Esse mecanismo não guarda a senha do banco de forma que ela possa ser trocada sem alterar o código.",
  },
  {
    id: "permissoes", title: "Permissões por função de trabalho",
    description: "Cada grupo de pessoas faz um trabalho diferente e as permissões precisam acompanhá-lo.", requirements: ["R7"],
    assessments: {
      "minimum-permissions": { fails: [], explanation: "Conceder o necessário para a tarefa, por função de trabalho, reduz o impacto de erros e vazamentos. Se faltar permissão, o trabalho para. Revise e ajuste quando a função mudar." },
      "full-admin": { fails: ["R7"], explanation: "Acesso total para todos evita erros de permissão, mas amplia o dano possível. O princípio do menor privilégio pede só o que a função precisa." },
    },
    wrongRole: "Esse mecanismo não define as permissões de uma função de trabalho.",
  },
];

export const iamAccess = {
  ...challengeSummary("clf-identidades-menor-privilegio"),
  factsCheckedAt: "2026-12-11",
  taskDescription: "Identificar os recursos de gerenciamento de acesso da AWS",
  scenario: "Uma loja virtual fictícia contratou pessoas, roda a aplicação de pedidos em uma instância Amazon EC2 e vai deixar uma equipe de outra conta AWS ler seus relatórios. Escolha o mecanismo de identidade ou a proteção adequada para cada necessidade.",
  assumptions: [
    ["Escopo", "A loja tem várias contas AWS reunidas em uma organização do AWS Organizations e ainda não usa provedor de identidade externo. O exercício é conceitual: não pede credenciais, políticas nem comandos."],
    ["Pessoas e aplicações", "Pessoas são identidades humanas e entram pelo navegador. A aplicação em EC2 é uma workload e não tem pessoa por trás."],
    ["Outra equipe", "A equipe de análise tem conta AWS própria e não deve ganhar usuário permanente na conta da loja."],
    ["Uma resposta por posição", "Use um mecanismo por posição. Com contas únicas, poucas pessoas ou valores sem rotação, outras escolhas podem fazer sentido. Aqui valem as premissas acima."],
  ],
  scenarioRequirements: ["R1", "R2", "R3", "R4", "R5", "R6", "R7"],
  layout: {
    kind: "cards", pieceUse: "single", choiceLabel: "Escolher mecanismo", title: "Atribua um mecanismo a cada necessidade", paletteTitle: "Mecanismos e proteções",
    paletteOrder: ["access-key", "role-cross-account", "root-daily", "secrets-manager", "full-admin", "identity-center", "parameter-store",
      "role-instance", "minimum-permissions", "iam-users", "root-mfa"],
  },
  options, slots, requirements,
  hints: [
    "Separe quem acessa: pessoas, uma aplicação ou outra equipe. Cada um usa um mecanismo diferente.",
    "Prefira credenciais temporárias a chaves de longa duração e conceda só o necessário para cada função.",
  ],
  explanations: [
    ["Autenticação e autorização", "Autenticação prova quem faz a solicitação. Autorização define o que essa identidade pode fazer. O MFA reforça a autenticação. O menor privilégio orienta a autorização."],
    ["Pessoas, aplicações e roles", "Identidade humana é a pessoa que acessa a AWS. Workload é a aplicação que acessa sem pessoa. Uma role é assumida por quem a AWS confia e entrega credenciais temporárias. Um grupo reúne usuários IAM com as mesmas permissões e não faz login."],
    ["Federação e segredos", "Federação permite entrar nas contas com identidades gerenciadas de forma central, como no IAM Identity Center. Um segredo, como a senha de um banco, fica guardado à parte do código e pode ser trocado sem alterar a aplicação."],
  ],
  references: [
    ["Guia CLF-C02 · domínio 2", "https://docs.aws.amazon.com/pt_br/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain2.html"],
    ["Boas práticas de segurança no IAM", "https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html"],
    ["O que é o IAM Identity Center", "https://docs.aws.amazon.com/singlesignon/latest/userguide/what-is.html"],
    ["Roles do IAM", "https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles.html"],
    ["Role para instâncias do EC2", "https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_use_switch-role-ec2.html"],
    ["Acesso a contas de terceiros", "https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_common-scenarios_aws-accounts.html"],
    ["Usuário raiz da conta", "https://docs.aws.amazon.com/IAM/latest/UserGuide/id_root-user.html"],
    ["MFA no IAM", "https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_mfa.html"],
    ["O que é o AWS Secrets Manager", "https://docs.aws.amazon.com/secretsmanager/latest/userguide/intro.html"],
    ["AWS Systems Manager Parameter Store", "https://docs.aws.amazon.com/systems-manager/latest/userguide/systems-manager-parameter-store.html"],
  ],
};
