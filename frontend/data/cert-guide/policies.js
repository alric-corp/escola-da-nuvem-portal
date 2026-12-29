const lastReviewed = "2026-12-29";

export const policies = {
  id: "policies",
  version: "0.2.0",
  certification: "clf-c02",
  title: "Políticas e próximos passos",
  summary: "Confira os prazos da prova, encontre seu resultado oficial e planeje o próximo passo.",
  lastReviewed,
  sources: [
    "before-testing", "after-testing", "faqs", "exam-guide", "certification-page", "recertification",
    { id: "aws-certification-record", label: "AWS · Informações sobre a certificação", url: "https://aws.amazon.com/certification/policies/general-information/", reviewedAt: lastReviewed },
    { id: "aws-digital-badges", label: "AWS · Badges digitais", url: "https://aws.amazon.com/certification/certification-digital-badges/", reviewedAt: lastReviewed },
    { id: "aws-benefits", label: "AWS · Benefícios da certificação", url: "https://aws.amazon.com/certification/benefits/", reviewedAt: lastReviewed },
  ],
  sections: [
    {
      id: "cancelamento-e-reagendamento",
      title: "Cancelar ou mudar o horário",
      icon: "ui:clock",
      disclosure: "collapsed",
      blocks: [
        { type: "list", items: [
          "Cancele ou reagende pela sua conta AWS Certification com pelo menos 24 horas de antecedência em relação ao horário da prova.",
          "Na conta, abra Manage Pearson Exams e escolha a prova em Upcoming Appointments.",
          "Cada agendamento pode ser reagendado duas vezes. Para mudar o horário uma terceira vez, cancele o agendamento dentro do prazo e faça uma nova inscrição.",
          "Cancelando dentro do prazo, quem pagou recebe de volta a taxa paga. Se usou um voucher, confira as condições e a validade antes de alterar: a validade não é prorrogada.",
          "Nas últimas 24 horas, o cancelamento e o reagendamento ficam indisponíveis e a taxa da prova não é reembolsável.",
        ] },
        { type: "link", label: "Conferir as regras de alteração na AWS", source: "before-testing" },
        { type: "callout", tone: "warning", title: "Se você faltou à prova", text: "A falta é registrada como ausência. Em regra, a taxa é perdida e a próxima inscrição fica disponível 24 horas depois do horário perdido. Em caso de doença ou emergência com documentação, peça a ausência justificada (exceção médica ou de emergência) à Pearson VUE. O voucher segue as próprias condições." },
        { type: "link", label: "Conferir a política de ausência", source: "faqs" },
      ],
    },
    {
      id: "resultado",
      title: "Consultar o resultado",
      icon: "ui:inbox",
      disclosure: "open",
      blocks: [
        { type: "steps", items: [
          { title: "Aguarde a publicação", icon: "ui:clock", text: "A AWS publica o resultado em até cinco dias úteis após a prova. Em geral, a tela não mostra aprovado ou reprovado ao terminar. Revisões técnicas ou de segurança podem alterar o prazo." },
          { title: "Abra o histórico", icon: "ui:inbox", text: "A AWS envia um e-mail quando o resultado fica disponível. Entre na sua conta AWS Certification e abra Exam History." },
          { title: "Consulte o relatório", icon: "ui:book", text: "Na linha do CLF-C02, abra Score Report para conferir o resultado oficial e, se quiser, salve o PDF em seu dispositivo." },
        ] },
        { type: "text", text: "A AWS reporta o resultado na {fact:scale}, com {fact:passing}. A classificação por domínio ajuda a escolher o que revisar. A aprovação é definida pela pontuação geral." },
        { type: "callout", tone: "note", title: "Exemplo fictício", text: "Uma pessoa aprovada vê espaço para melhorar em Segurança e Conformidade. Ela pode usar esse sinal para orientar a próxima revisão. A aprovação já está confirmada no resultado geral." },
        { type: "link", label: "Como abrir o relatório oficial", source: "after-testing" },
        { type: "link", label: "Conferir a escala e a interpretação no guia CLF-C02", source: "exam-guide" },
      ],
    },
    {
      id: "resultado-aprovado",
      title: "Se você passou: certificado e badge",
      icon: "ui:check",
      disclosure: "collapsed",
      blocks: [
        { type: "list", items: [
          "Abra Achieved Certifications na sua conta AWS Certification para encontrar o certificado em PDF. Ele traz um número de validação, que permite a quem você enviar conferir a certificação.",
          "Abra a área Digital Badges ou siga o e-mail da Credly para reivindicar o badge oficial. Você decide se quer compartilhá-lo pelo Credly.",
          "A AWS oferece às pessoas certificadas um voucher de 50% para um exame futuro elegível ou recertificação. Consulte as condições em Benefits na sua conta AWS Certification. Esse benefício tem regras próprias, separadas do voucher da Escola da Nuvem, e aparece na conta em até cinco dias úteis após a aprovação.",
        ] },
        { type: "link", label: "Onde encontrar o certificado em PDF", source: "aws-certification-record" },
        { type: "link", label: "Como reivindicar o badge da AWS na Credly", source: "aws-digital-badges" },
        { type: "link", label: "Consultar os benefícios oficiais", source: "aws-benefits" },
      ],
    },
    {
      id: "resultado-nao-aprovado",
      title: "Se você ainda não passou",
      icon: "ui:book",
      disclosure: "collapsed",
      blocks: [
        { type: "text", text: "Use a classificação por domínio do seu relatório oficial para escolher um tema que deseja reforçar." },
        { type: "link", label: "Revisar na Biblioteca AWS", destination: "library" },
        { type: "link", label: "Praticar nos Simulados AWS", destination: "practice" },
        { type: "link", label: "Acompanhar na Minha jornada de estudos", destination: "journey" },
        { type: "text", text: "Para tentar novamente, aguarde 14 dias corridos e faça uma nova inscrição, com a taxa completa. Não há limite de tentativas. Confira separadamente as condições de qualquer voucher que pretenda usar." },
        { type: "link", label: "Conferir a política de nova tentativa", source: "faqs" },
      ],
    },
    {
      id: "recertificacao",
      title: "Renovar a certificação",
      icon: "ui:clock",
      disclosure: "collapsed",
      blocks: [
        { type: "text", text: "{fact:validity-years}. Confira a data de vencimento na sua conta AWS Certification e escolha uma opção de renovação enquanto a certificação estiver ativa." },
        { type: "list", items: [
          "AWS Cloud Quest: Recertify Cloud Practitioner é uma opção gratuita para quem tem a certificação ativa e está a até seis meses do vencimento. A renovação ocorre ao concluir a atividade no AWS Skill Builder.",
          "Você também pode passar na versão vigente do Cloud Practitioner ou passar em uma prova AWS de nível Associate ou Professional indicada na tabela oficial. Essas opções envolvem taxa de inscrição e podem aceitar o voucher AWS conforme as condições da sua conta.",
        ] },
        { type: "text", text: "O novo período conta a partir da data em que você concluir a renovação." },
        { type: "link", label: "Conferir as opções vigentes para renovar", source: "recertification" },
        { type: "link", label: "Conferir a validade na página da certificação", source: "certification-page" },
      ],
    },
    {
      id: "perguntas-frequentes",
      title: "Perguntas frequentes",
      icon: "ui:message",
      disclosure: "collapsed",
      blocks: [
        { type: "callout", tone: "info", title: "Onde confirmo se passei?", text: "Abra o histórico da sua conta AWS Certification. O progresso dos Simulados e da Jornada fica no portal para orientar seus estudos." },
        { type: "callout", tone: "info", title: "Recebi o badge antes do relatório. Onde vejo a pontuação?", text: "A mensagem da Credly pode chegar primeiro. Consulte Exam History na sua conta AWS Certification para abrir o relatório quando estiver disponível." },
        { type: "link", label: "Ler as perguntas frequentes da AWS", source: "faqs" },
      ],
    },
  ],
  interactions: [],
};
