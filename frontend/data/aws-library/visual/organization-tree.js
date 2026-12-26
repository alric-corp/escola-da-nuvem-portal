// Organização fictícia do AWS Organizations (#276). Fonte única da árvore usada pelas explorações de
// f:governanca-e-conformidade e f:cobranca-e-custos, e contrato de dados que a #277 reutiliza (contractVersion 1).
// Só estrutura: raiz, OUs, contas, papel de cada conta e rótulos. Fora do contrato: políticas, SCPs, Allow e Deny,
// teto de permissões, usuários e roles do IAM, conjuntos de permissões, controles e valores de cobrança.
// Mudar id, kind, role ou parent de um nó exige nova contractVersion e aviso aos consumidores.
// Os nós estão em pré-ordem; os filhos seguem a ordem de exibição. Nada aqui é uma organização real.

const node = (id, kind, parent, label, purpose, role) =>
  Object.freeze({ id, kind, ...(role ? { role } : {}), parent, label, purpose });

const nodes = Object.freeze([
  node("raiz-organizacao", "root", null, "Raiz da organização",
    "Topo da hierarquia. Não é o usuário raiz (root user) de uma conta."),
  node("conta-gerenciamento", "account", "raiz-organizacao", "Conta de gerenciamento",
    "Criou a organização e paga a fatura consolidada. Não hospeda as cargas da loja.", "management"),
  node("ou-seguranca", "ou", "raiz-organizacao", "OU Segurança",
    "Agrupa as contas usadas pela equipe de segurança."),
  node("conta-auditoria", "account", "ou-seguranca", "Conta de auditoria",
    "Usada pela equipe de segurança para revisar as outras contas.", "member"),
  node("conta-registros", "account", "ou-seguranca", "Conta de registros",
    "Guarda cópias dos registros de atividade da loja.", "member"),
  node("ou-desenvolvimento", "ou", "raiz-organizacao", "OU Desenvolvimento",
    "Agrupa as contas onde a equipe cria e testa mudanças."),
  node("conta-desenvolvimento", "account", "ou-desenvolvimento", "Conta de desenvolvimento",
    "Ambiente de trabalho das pessoas desenvolvedoras.", "member"),
  node("conta-testes", "account", "ou-desenvolvimento", "Conta de testes",
    "Recebe as versões antes da produção.", "member"),
  node("ou-producao", "ou", "raiz-organizacao", "OU Produção",
    "Agrupa as contas que atendem os clientes da loja."),
  node("conta-producao", "account", "ou-producao", "Conta de produção da loja",
    "Hospeda o site da loja.", "member"),
  node("ou-pagamentos", "ou", "ou-producao", "OU Pagamentos",
    "OU dentro de Produção, da equipe de pagamentos."),
  node("conta-pagamentos", "account", "ou-pagamentos", "Conta de pagamentos",
    "Hospeda o serviço de pagamentos da loja.", "member"),
]);

const term = (pt, en, note, source) => Object.freeze({ pt, en, note, source });

const terms = Object.freeze({
  organization: term("organização", "organization", "", "F7"),
  root: term("raiz da organização", "administrative root (root)", "Não é o usuário raiz de uma conta.", "F7, F14"),
  ou: term("unidade organizacional (OU)", "organizational unit (OU)",
    "Agrupa contas; não guarda recursos nem é conjunto de permissões.", "F7, F16"),
  management: term("conta de gerenciamento", "management account", "Conta pagadora da organização.", "F7, F9"),
  member: term("conta-membro", "member account", "Pertence a uma organização por vez.", "F7"),
});

const sources = Object.freeze([
  { label: "O que é o AWS Organizations (em inglês)", url: "https://docs.aws.amazon.com/organizations/latest/userguide/orgs_introduction.html" },
  { label: "Conceitos do AWS Organizations (em inglês)", url: "https://docs.aws.amazon.com/organizations/latest/userguide/orgs_getting-started_concepts.html" },
  { label: "Unidades organizacionais (em inglês)", url: "https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_ous.html" },
  { label: "Políticas de controle de serviço, SCPs (em inglês)", url: "https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_scps.html" },
  { label: "Cobrança consolidada do AWS Organizations (em inglês)", url: "https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/consolidated-billing.html" },
  { label: "Usuário raiz de uma conta AWS (em inglês)", url: "https://docs.aws.amazon.com/IAM/latest/UserGuide/id_root-user.html" },
].map((source) => Object.freeze(source)));

export const organizationTree = Object.freeze({
  contractVersion: 1,
  factsCheckedAt: "2026-12-19",
  scenario: "Loja virtual fictícia com contas separadas por finalidade.",
  nodes, terms, sources,
});

const byId = new Map(nodes.map((item) => [item.id, item]));

// Ids da raiz até o nó, inclusive os dois extremos.
export function pathTo(id) {
  const path = [];
  for (let current = byId.get(id); current; current = byId.get(current.parent)) path.unshift(current.id);
  return path;
}

// Ids abaixo do nó, em pré-ordem, sem o próprio nó.
export function descendantsOf(id) {
  return nodes.filter((item) => item.id !== id && pathTo(item.id).includes(id)).map((item) => item.id);
}

// Ids das contas abaixo do nó, em pré-ordem. Inclui a conta de gerenciamento quando ela está abaixo do nó.
// O alcance de uma SCP são só as contas-membro: o consumidor filtra por role === "member".
export function accountsUnder(id) {
  return descendantsOf(id).filter((child) => byId.get(child).kind === "account");
}
