import { challengeSummary } from "../catalog.js";

// Desafio CH-D2-03 (#144): central de segurança. Tarefa principal 2.4, secundária 2.2.
// Fronteiras: auditoria e governança (CloudTrail, Config, CloudWatch, Artifact) são da #145; criptografia e segredos (KMS, Secrets Manager, ACM), da #146.
// A entrada de catálogo abaixo é a proposta para o integrador registrar em catalog.js. Até lá, o módulo se sustenta com ela.
export const securityCenterSummary = {
  id: "clf-central-seguranca",
  version: 1,
  title: "Central de segurança",
  task: "2.4",
  secondaryTasks: ["2.2"],
  domainId: "seguranca-conformidade",
  domain: "Segurança e conformidade",
  description: "Escolha o serviço de proteção, detecção, avaliação ou consolidação para sete necessidades da Loja Aurora.",
  icon: ["services", "security-hub"],
  related: ["s:waf", "s:shield", "s:guardduty", "s:inspector", "s:security-hub", "s:firewall-manager", "s:trusted-advisor", "f:protecao-e-deteccao", "c:guardduty-inspector-macie-security-hub", "c:shield-waf"],
};

const requirements = {
  R1: { label: "R1", text: "Filtrar as requisições HTTP e HTTPS que chegam ao site e bloquear as que correspondem a regras definidas pela equipe, como origem de IP ou conteúdo da requisição." },
  R2: { label: "R2", text: "Reduzir o impacto de um ataque de negação de serviço distribuído (DDoS) que tenta saturar a rede ou o transporte dos recursos que atendem a loja." },
  R3: { label: "R3", text: "Receber um alerta quando houver indícios de atividade suspeita na conta, como uso incomum de credenciais." },
  R4: { label: "R4", text: "Avaliar vulnerabilidades conhecidas em pacotes de software de recursos elegíveis, incluindo instâncias EC2, imagens de contêiner no Amazon Elastic Container Registry (Amazon ECR) e funções Lambda. Verificar alcance de rede somente em instâncias EC2." },
  R5: { label: "R5", text: "Reunir, em um único painel, os achados dos serviços de segurança de várias contas, para priorizar o que tratar primeiro." },
  R6: { label: "R6", text: "Aplicar a mesma política de proteção web a todas as contas da organização, inclusive às que forem criadas depois." },
  R7: { label: "R7", text: "Verificar se a conta segue boas práticas básicas de segurança e receber recomendações de correção." },
};

const options = [
  ["waf", "AWS WAF"], ["shield", "AWS Shield"], ["guardduty", "Amazon GuardDuty"], ["inspector", "Amazon Inspector"],
  ["security-hub", "AWS Security Hub (com Security Hub CSPM)"], ["firewall-manager", "AWS Firewall Manager"], ["trusted-advisor", "AWS Trusted Advisor"],
].map(([id, name]) => ({ id, name, icon: ["services", id] }));

// Uma avaliação por posição e por serviço: `valid` lista os serviços que atendem; os demais falham no requisito da posição.
const assess = (requirement, valid, notes) => Object.fromEntries(options.map(({ id }) => [id, { fails: valid.includes(id) ? [] : [requirement], explanation: notes[id] }]));

const slots = [
  {
    id: "filtro-web", title: "Filtro de requisições web", description: "Controla as requisições que chegam ao site.", requirements: ["R1"],
    assessments: assess("R1", ["waf"], {
      waf: "O AWS WAF avalia requisições HTTP e HTTPS enviadas a recursos protegidos, como o Amazon CloudFront e o Application Load Balancer, e responde conforme as regras definidas pela equipe.",
      shield: "O AWS Shield mitiga ataques de negação de serviço distribuído. Ele não avalia o conteúdo de cada requisição segundo regras da equipe.",
      guardduty: "O Amazon GuardDuty gera achados sobre atividade suspeita. Ele não bloqueia requisições web.",
      inspector: "O Amazon Inspector avalia vulnerabilidades em pacotes de software e verifica alcance de rede em instâncias EC2. A filtragem de requisições é função do AWS WAF.",
      "security-hub": "O AWS Security Hub reúne e prioriza achados, e o Security Hub CSPM verifica controles de segurança. Nenhum dos dois filtra requisições.",
      "firewall-manager": "O AWS Firewall Manager administra políticas do AWS WAF em várias contas. Quem avalia as requisições é o AWS WAF.",
      "trusted-advisor": "O AWS Trusted Advisor recomenda boas práticas. Ele não bloqueia requisições.",
    }),
  },
  {
    id: "ddos", title: "Mitigação de DDoS", description: "Mantém a loja disponível durante um ataque de saturação.", requirements: ["R2"],
    assessments: assess("R2", ["shield"], {
      waf: "As regras do AWS WAF atuam sobre requisições HTTP e HTTPS. Aqui a saturação ocorre na rede e no transporte, que é o foco do AWS Shield. Em inundações de requisições web, o AWS WAF pode complementar o Shield.",
      shield: "O AWS Shield protege contra ataques de negação de serviço distribuído. O Shield Standard é aplicado automaticamente e o Shield Advanced é uma opção para proteção ampliada.",
      guardduty: "O Amazon GuardDuty detecta atividade suspeita na conta. Ele não mitiga tráfego que satura recursos.",
      inspector: "O Amazon Inspector avalia vulnerabilidades. Ele não mitiga ataques de saturação.",
      "security-hub": "O AWS Security Hub reúne achados. Ele não mitiga ataques.",
      "firewall-manager": "O AWS Firewall Manager administra políticas, entre elas as do Shield Advanced. A mitigação em si é feita pelo AWS Shield.",
      "trusted-advisor": "O AWS Trusted Advisor recomenda boas práticas. Ele não mitiga ataques.",
    }),
  },
  {
    id: "atividade-suspeita", title: "Detecção de atividade suspeita", description: "Sinaliza comportamentos que merecem investigação.", requirements: ["R3"],
    assessments: assess("R3", ["guardduty"], {
      waf: "O AWS WAF previne ao aplicar regras a requisições web. Ele não analisa a atividade da conta para sinalizar comportamento suspeito.",
      shield: "O AWS Shield mitiga ataques de saturação. Ele não sinaliza uso incomum de credenciais.",
      guardduty: "O Amazon GuardDuty analisa fontes de dados e logs da conta, como eventos de gerenciamento do AWS CloudTrail, logs de fluxo da VPC e logs de DNS, e gera achados quando identifica atividade suspeita.",
      inspector: "O Amazon Inspector avalia vulnerabilidades de software em recursos. Ele não avalia o comportamento da conta.",
      "security-hub": "O AWS Security Hub recebe e organiza o achado do GuardDuty. A detecção da atividade suspeita é feita pelo GuardDuty.",
      "firewall-manager": "O AWS Firewall Manager administra políticas de proteção. Ele não detecta atividade suspeita.",
      "trusted-advisor": "O AWS Trusted Advisor recomenda boas práticas. Ele não detecta atividade suspeita.",
    }),
  },
  {
    id: "vulnerabilidades", title: "Avaliação de vulnerabilidades", description: "Examina recursos em busca de falhas conhecidas.", requirements: ["R4"],
    assessments: assess("R4", ["inspector"], {
      waf: "O AWS WAF filtra requisições web. Ele não examina pacotes de software dos recursos.",
      shield: "O AWS Shield mitiga ataques de saturação. Ele não avalia vulnerabilidades de software.",
      guardduty: "O Amazon GuardDuty procura comportamento suspeito. Ele não avalia vulnerabilidades conhecidas em pacotes de software.",
      inspector: "O Amazon Inspector identifica vulnerabilidades em pacotes de software de recursos elegíveis, incluindo instâncias EC2, imagens de contêiner no Amazon ECR e funções Lambda. Os achados de alcance de rede são gerados somente para instâncias EC2.",
      "security-hub": "O AWS Security Hub reúne o achado do Amazon Inspector. A avaliação é feita pelo Inspector.",
      "firewall-manager": "O AWS Firewall Manager administra políticas de proteção. Ele não avalia vulnerabilidades.",
      "trusted-advisor": "O AWS Trusted Advisor faz recomendações de boas práticas. Ele não faz varredura de vulnerabilidades de software.",
    }),
  },
  {
    id: "consolidacao", title: "Consolidação de achados", description: "Concentra e prioriza o que os serviços encontram.", requirements: ["R5"],
    assessments: assess("R5", ["security-hub"], {
      waf: "O AWS WAF aplica regras a requisições web. Ele não reúne achados de outros serviços.",
      shield: "O AWS Shield mitiga ataques de saturação. Ele não reúne achados de outros serviços.",
      guardduty: "O Amazon GuardDuty é uma fonte de achados de atividade suspeita. Ele não reúne os achados dos demais serviços.",
      inspector: "O Amazon Inspector é uma fonte de achados de vulnerabilidade. Ele não reúne os achados dos demais serviços.",
      "security-hub": "O AWS Security Hub coleta achados de várias contas e serviços, como GuardDuty e Inspector, e ajuda a priorizar. Esses serviços continuam sendo as fontes dos achados.",
      "firewall-manager": "O AWS Firewall Manager administra políticas de proteção. Ele não é o ponto de consolidação dos achados.",
      "trusted-advisor": "O AWS Trusted Advisor traz recomendações por categoria. Ele não consolida os achados dos serviços de segurança.",
    }),
  },
  {
    id: "politica-central", title: "Política central entre contas", description: "Administra proteções em toda a organização.", requirements: ["R6"],
    assessments: assess("R6", ["firewall-manager"], {
      waf: "O AWS WAF é o controle que a política aplica. Sozinho, ele é configurado recurso a recurso, e não cobre sozinho as contas novas da organização.",
      shield: "O AWS Shield foca a mitigação de DDoS. Ele não administra a política de proteção web em várias contas.",
      guardduty: "O Amazon GuardDuty detecta atividade suspeita. Ele não aplica políticas de proteção.",
      inspector: "O Amazon Inspector avalia vulnerabilidades. Ele não aplica políticas de proteção.",
      "security-hub": "O AWS Security Hub reúne achados. Ele não aplica políticas de proteção às contas.",
      "firewall-manager": "O AWS Firewall Manager permite definir a proteção uma vez e aplicá-la às contas e aos recursos da organização em seu escopo, inclusive os adicionados depois. A AWS apresenta o AWS Network Security Manager como sucessor dele para políticas de WAF e Shield Advanced. O Firewall Manager continua operando até a migração ficar disponível e é o serviço citado no guia do CLF-C02.",
      "trusted-advisor": "O AWS Trusted Advisor recomenda boas práticas. Ele não aplica políticas de proteção às contas.",
    }),
  },
  {
    id: "boas-praticas", title: "Verificação de boas práticas", description: "Avalia a conta e indica o que corrigir.", requirements: ["R7"],
    assessments: assess("R7", ["trusted-advisor", "security-hub"], {
      waf: "O AWS WAF é um controle de proteção. Ele não avalia se a conta segue boas práticas.",
      shield: "O AWS Shield é um controle de proteção. Ele não avalia se a conta segue boas práticas.",
      guardduty: "O Amazon GuardDuty detecta atividade suspeita. Ele não avalia a configuração da conta.",
      inspector: "O Amazon Inspector avalia vulnerabilidades de software em recursos. Ele não avalia a postura geral da conta.",
      "security-hub": "O AWS Security Hub CSPM, que envia seus achados ao AWS Security Hub, verifica controles de segurança contra padrões e boas práticas. Esta é uma resposta válida, junto com o AWS Trusted Advisor.",
      "firewall-manager": "O AWS Firewall Manager é um controle de administração de políticas. Ele não avalia a postura da conta.",
      "trusted-advisor": "O AWS Trusted Advisor inspeciona o ambiente e recomenda ações, inclusive de segurança. A amplitude das verificações depende do plano de suporte. Esta é uma resposta válida, junto com o AWS Security Hub.",
    }),
  },
];

export const securityCenter = {
  ...(challengeSummary(securityCenterSummary.id) ?? securityCenterSummary),
  factsCheckedAt: "2026-12-11",
  taskDescription: "Identificar os componentes e os recursos de segurança",
  scenario: "A Loja Aurora, uma loja virtual fictícia, atende clientes por uma distribuição do Amazon CloudFront e um Application Load Balancer, com servidores no Amazon EC2 e funções no AWS Lambda. A conta faz parte de uma organização com várias contas. Você cuida da segurança e recebeu sete necessidades. Atribua a cada uma o serviço da AWS mais adequado. Alguns serviços previnem, outros detectam, avaliam, reúnem ou administram, e nenhum faz tudo.",
  assumptions: [
    ["Recursos", "O tráfego web chega por um recurso que aceita uma política de filtro de requisições HTTP e HTTPS. Os recursos avaliados em R4 são de tipos elegíveis para a avaliação automática de vulnerabilidades."],
    ["Organização", "A conta pertence a uma organização do AWS Organizations, e a equipe pode designar uma conta administradora."],
    ["Ataque de saturação", "Em R2, o problema está na rede e no transporte. Excesso de requisições HTTP é tratado por regras web, como em R1."],
    ["Plano de suporte", "Em R7, as verificações disponíveis podem depender do plano de suporte da conta."],
    ["Escopo", "O exercício é conceitual. Nenhum serviço substitui os outros, e habilitar um serviço não garante segurança total. Um serviço pode ser usado em mais de uma necessidade."],
  ],
  layout: { kind: "cards", pieceUse: "reusable", choiceLabel: "Escolher serviço", reuseNote: "Um serviço pode ser usado em mais de uma necessidade.", title: "Atribua um serviço a cada necessidade", paletteTitle: "Serviços de segurança" },
  options, slots, requirements,
  hints: [
    "Separe o que impede (proteção), o que sinaliza (detecção), o que examina recursos (avaliação) e o que reúne ou administra.",
    "Dois serviços podem receber o achado de um terceiro sem fazer o trabalho dele. Pergunte quem gera o achado e quem apenas o reúne.",
  ],
  explanations: [
    ["Proteção, detecção, avaliação e consolidação", "O AWS WAF e o AWS Shield previnem. O Amazon GuardDuty detecta atividade suspeita. O Amazon Inspector avalia vulnerabilidades em recursos compatíveis. O AWS Security Hub reúne e prioriza achados, e o Security Hub CSPM verifica controles. O AWS Firewall Manager administra políticas entre contas. O AWS Trusted Advisor recomenda boas práticas."],
    ["Mais de uma resposta válida", "Em R7, o AWS Trusted Advisor e o AWS Security Hub CSPM atendem, com enfoques diferentes: recomendações por categoria e controles de padrões de segurança."],
  ],
  references: [
    ["Guia CLF-C02 · domínio 2", "https://docs.aws.amazon.com/pt_br/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain2.html"],
    ["AWS WAF", "https://docs.aws.amazon.com/waf/latest/developerguide/waf-chapter.html"],
    ["AWS Shield e Shield Advanced", "https://docs.aws.amazon.com/waf/latest/developerguide/ddos-overview.html"],
    ["AWS Firewall Manager", "https://docs.aws.amazon.com/waf/latest/developerguide/fms-chapter.html"],
    ["Amazon GuardDuty", "https://docs.aws.amazon.com/guardduty/latest/ug/what-is-guardduty.html"],
    ["Amazon Inspector", "https://docs.aws.amazon.com/inspector/latest/user/what-is-inspector.html"],
    ["Tipos de achados do Amazon Inspector", "https://docs.aws.amazon.com/inspector/latest/user/findings-types.html"],
    ["AWS Security Hub CSPM", "https://docs.aws.amazon.com/securityhub/latest/userguide/what-is-securityhub.html"],
    ["AWS Trusted Advisor", "https://docs.aws.amazon.com/awssupport/latest/user/trusted-advisor.html"],
  ],
};
