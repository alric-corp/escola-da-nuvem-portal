const lastReviewed = "2026-12-12";

export const policies = {
  id: "policies",
  version: 1,
  certification: "clf-c02",
  title: "Políticas e próximos passos",
  summary: "Confira os prazos da prova, encontre seu resultado oficial e planeje o próximo passo.",
  lastReviewed,
  sources: [
    { id: "aws-before-test", label: "AWS · Antes da prova", url: "https://aws.amazon.com/certification/policies/before-testing/", reviewedAt: lastReviewed },
    { id: "aws-after-test", label: "AWS · Depois da prova", url: "https://aws.amazon.com/certification/policies/after-testing/", reviewedAt: lastReviewed },
    { id: "aws-faq", label: "AWS · Perguntas frequentes", url: "https://aws.amazon.com/certification/faqs/", reviewedAt: lastReviewed },
    { id: "aws-clf-results", label: "AWS · Guia do exame CLF-C02", url: "https://docs.aws.amazon.com/pt_br/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02.html", reviewedAt: lastReviewed },
    { id: "aws-certification-record", label: "AWS · Informações sobre a certificação", url: "https://aws.amazon.com/certification/policies/general-information/", reviewedAt: lastReviewed },
    { id: "aws-digital-badges", label: "AWS · Badges digitais", url: "https://aws.amazon.com/certification/certification-digital-badges/", reviewedAt: lastReviewed },
    { id: "aws-benefits", label: "AWS · Benefícios da certificação", url: "https://aws.amazon.com/certification/benefits/", reviewedAt: lastReviewed },
    { id: "aws-recertification", label: "AWS · Opções de recertificação", url: "https://aws.amazon.com/certification/recertification/", reviewedAt: lastReviewed },
  ],
  sections: [
    {
      id: "cancelamento-e-reagendamento",
      title: "Cancelar ou mudar o horário",
      icon: "clock",
      disclosure: "collapsed",
      blocks: [
        { type: "list", items: [
          "Cancele ou reagende pela sua conta AWS Certification com pelo menos 24 horas de antecedência em relação ao horário da prova.",
          "Cada agendamento pode ser reagendado duas vezes. Para mudar o horário uma terceira vez, cancele o agendamento dentro do prazo e faça uma nova inscrição.",
          "Nas últimas 24 horas, o cancelamento e o reagendamento ficam indisponíveis e a taxa da prova não é reembolsável. Se usou um voucher, confira as condições e a validade dele antes de alterar a inscrição.",
        ] },
        { type: "link", label: "Conferir as regras de alteração na AWS", sourceId: "aws-before-test" },
        { type: "callout", title: "Se você faltou à prova", text: "A falta é registrada como ausência. Em regra, a taxa é perdida e a próxima inscrição fica disponível 24 horas depois do horário perdido. Consulte a AWS para verificar uma eventual exceção médica ou as condições do seu voucher." },
        { type: "link", label: "Conferir a política de ausência", sourceId: "aws-faq" },
      ],
    },
    {
      id: "resultado",
      title: "Consultar o resultado",
      icon: "inbox",
      disclosure: "expanded",
      blocks: [
        { type: "steps", items: [
          "Aguarde a publicação em até cinco dias úteis após a prova. Revisões técnicas ou de segurança podem alterar esse prazo.",
          "A AWS envia um e-mail quando o resultado fica disponível. Entre na sua conta AWS Certification e abra Exam History.",
          "Na linha do CLF-C02, abra Score Report para conferir o resultado oficial e, se quiser, salve o PDF em seu dispositivo.",
        ] },
        { type: "text", text: "A AWS expressa o resultado em uma escala padronizada. A pontuação mínima do resumo do exame se refere à prova inteira. A classificação por domínio ajuda a escolher o que revisar. A aprovação é definida pela pontuação geral." },
        { type: "callout", title: "Exemplo fictício", text: "Uma pessoa aprovada vê espaço para melhorar em Segurança e Conformidade. Ela pode usar esse sinal para orientar a próxima revisão. A aprovação já está confirmada no resultado geral." },
        { type: "link", label: "Como abrir o relatório oficial", sourceId: "aws-after-test" },
        { type: "link", label: "Conferir a escala e a interpretação no guia CLF-C02", sourceId: "aws-clf-results" },
      ],
    },
    {
      id: "resultado-aprovado",
      title: "Se você passou",
      icon: "check",
      disclosure: "collapsed",
      blocks: [
        { type: "list", items: [
          "Abra Achieved Certifications na sua conta AWS Certification para encontrar o certificado em PDF.",
          "Abra a área Digital Badges ou siga o e-mail da Credly para reivindicar o badge oficial. Você decide se quer compartilhá-lo pelo Credly.",
          "A AWS oferece às pessoas certificadas um voucher de 50% para um exame futuro elegível ou recertificação. Consulte as condições em Benefits na sua conta AWS Certification. Esse benefício tem regras próprias, separadas do voucher da Escola da Nuvem.",
        ] },
        { type: "link", label: "Onde encontrar o certificado em PDF", sourceId: "aws-certification-record" },
        { type: "link", label: "Como reivindicar o badge da AWS na Credly", sourceId: "aws-digital-badges" },
        { type: "link", label: "Consultar os benefícios oficiais", sourceId: "aws-benefits" },
      ],
    },
    {
      id: "resultado-nao-aprovado",
      title: "Se você ainda não passou",
      icon: "book",
      disclosure: "collapsed",
      blocks: [
        { type: "text", text: "Use a classificação do seu relatório para escolher um tema para reforçar. Revise esse tema, faça um treino e confira sua evolução na Jornada." },
        { type: "text", text: "Para tentar novamente, aguarde 14 dias corridos e faça uma nova inscrição com a taxa aplicável. Confira separadamente as condições de qualquer voucher que pretenda usar." },
        { type: "link", label: "Abrir Minha jornada", href: "?jornada=clf-c02" },
        { type: "link", label: "Revisar na Biblioteca AWS", href: "?biblioteca=clf-c02" },
        { type: "link", label: "Praticar nos Simulados", href: "?simulados=clf-c02" },
        { type: "link", label: "Conferir a política de nova tentativa", sourceId: "aws-faq" },
      ],
    },
    {
      id: "recertificacao",
      title: "Renovar a certificação",
      icon: "clock",
      disclosure: "collapsed",
      blocks: [
        { type: "text", text: "Confira a validade no resumo do exame e a data de vencimento na sua conta AWS Certification. Escolha uma opção de renovação enquanto a certificação estiver ativa." },
        { type: "list", items: [
          "AWS Cloud Quest: Recertify Cloud Practitioner é uma opção gratuita para quem tem a certificação ativa e está a até seis meses do vencimento. A renovação ocorre ao concluir a atividade no AWS Skill Builder.",
          "Você também pode passar na versão vigente do Cloud Practitioner ou passar em uma prova AWS de nível Associate ou Professional indicada na tabela oficial. Essas opções envolvem taxa de inscrição e podem aceitar o voucher AWS conforme as condições da sua conta.",
        ] },
        { type: "link", label: "Conferir as opções vigentes para renovar", sourceId: "aws-recertification" },
      ],
    },
    {
      id: "perguntas-frequentes",
      title: "Perguntas frequentes",
      icon: "message",
      disclosure: "collapsed",
      blocks: [
        { type: "callout", title: "Onde confirmo se passei?", text: "Abra o histórico da sua conta AWS Certification. O progresso dos Simulados e da Jornada fica no portal para orientar seus estudos." },
        { type: "callout", title: "Recebi o badge antes do relatório. Onde vejo a pontuação?", text: "A mensagem da Credly pode chegar primeiro. Consulte Exam History na sua conta AWS Certification para abrir o relatório quando estiver disponível." },
        { type: "link", label: "Ler as perguntas frequentes da AWS", sourceId: "aws-faq" },
      ],
    },
  ],
  interactions: [],
};
