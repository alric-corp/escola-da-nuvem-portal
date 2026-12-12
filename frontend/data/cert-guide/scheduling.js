const lastReviewed = "2026-12-12";

export const schedulingGuide = {
  id: "scheduling",
  version: 1,
  certification: "clf-c02",
  title: "Agende e prepare sua prova",
  summary: "Compare as modalidades, organize sua inscrição e confira o que precisa estar pronto no dia do CLF-C02.",
  lastReviewed,
  sources: [
    { id: "aws-agendamento", label: "AWS Certification — Antes do teste", url: "https://aws.amazon.com/certification/policies/before-testing/", reviewedAt: lastReviewed },
    { id: "aws-identificacao", label: "AWS Certification — Durante o teste", url: "https://aws.amazon.com/certification/policies/during-testing/", reviewedAt: lastReviewed },
    { id: "aws-clf-c02", label: "AWS Certified Cloud Practitioner — Idiomas", url: "https://aws.amazon.com/pt/certification/certified-cloud-practitioner/", reviewedAt: lastReviewed },
    { id: "aws-beneficios", label: "Benefícios de AWS Certification", url: "https://aws.amazon.com/certification/benefits/", reviewedAt: lastReviewed },
    { id: "pearson-aws", label: "Programa AWS na Pearson VUE", url: "https://www.pearsonvue.com/us/en/aws.html", reviewedAt: lastReviewed },
    { id: "onvue-aws", label: "OnVUE para exames AWS — Requisitos e check-in", url: "https://www.pearsonvue.com/us/en/aws/onvue.html", reviewedAt: lastReviewed },
    { id: "onvue-requisitos", label: "OnVUE — Requisitos de teste em português", url: "https://www.pearsonvue.com/br/pt/onvue/requirements.html", reviewedAt: lastReviewed },
  ],
  sections: [
    {
      id: "modalidades", title: "Onde fazer a prova", icon: "grid", disclosure: false,
      blocks: [
        {
          type: "comparison", title: "Centro de testes ou online",
          columns: ["Presencial", "Online com OnVUE"],
          rows: [
            { label: "Local e equipamento", values: ["Você vai ao centro escolhido e usa a estrutura do local.", "Você usa seu computador, sua internet e um ambiente privado que atenda aos requisitos."] },
            { label: "Horário", values: ["Confira unidade, deslocamento e horários no agendamento.", "Confira horários, fuso e idioma de supervisão no agendamento."] },
            { label: "Supervisão", values: ["A equipe do centro realiza o atendimento no local.", "O fiscal acompanha a prova a distância e se comunica com você pelo OnVUE."] },
            { label: "Identificação", values: ["Separe dois documentos principais ou um principal e um secundário.", "Separe um documento principal e confira a regra do formato para o Brasil."] },
          ],
          sourceIds: ["aws-agendamento", "aws-identificacao", "onvue-aws"],
        },
      ],
    },
    {
      id: "agendamento", title: "Como agendar", icon: "clock", disclosure: false,
      blocks: [
        {
          type: "steps",
          items: [
            { title: "Abra a conta de certificação", text: "Use seu AWS Builder ID para acessar o AWS Certification Account. Confira se o nome cadastrado corresponde ao da sua identificação." },
            { title: "Selecione o exame", text: "Na área de agendamento, encontre AWS Certified Cloud Practitioner (CLF-C02) e escolha agendar com a Pearson VUE." },
            { title: "Configure seu horário", text: "Na Pearson VUE, selecione idioma da prova e modalidade. Confira data e horário, o fuso indicado e o endereço do centro ou o idioma do fiscal online." },
            { title: "Confira o pagamento", text: "Aplique eventual voucher autorizado somente no checkout da Pearson VUE. Confira o valor final exibido antes de confirmar." },
            { title: "Leia a confirmação", text: "Confira o e-mail da Pearson VUE com data, modalidade, instruções de identificação e orientações para o dia." },
          ],
          sourceIds: ["aws-agendamento", "pearson-aws"],
        },
        { type: "link", label: "Acessar a conta de certificação AWS", url: "https://www.aws.training/Certification", sourceIds: ["aws-agendamento"] },
        {
          type: "callout", title: "Vouchers",
          text: "Consulte as regras do voucher da Escola no Guia do curso. O desconto concedido pela AWS a pessoas certificadas fica na área de benefícios da conta de certificação.",
          sourceIds: ["aws-agendamento", "aws-beneficios"],
        },
        { type: "link", label: "Consultar o Guia do curso", targetId: "course-guide" },
        { type: "link", label: "Consultar cancelamento e reagendamento", targetId: "cancelamento-e-reagendamento" },
      ],
    },
    {
      id: "documentacao-e-idiomas", title: "Documentos, idiomas e acomodações", icon: "globe", disclosure: true,
      blocks: [
        {
          type: "list",
          items: [
            "Confira se os documentos estão vigentes e se o nome coincide com a conta de certificação. Consulte a AWS para corrigir divergências de nome com antecedência.",
            "Presencial: leve dois documentos principais aceitos ou um principal e um secundário aceito. Online: separe um documento principal aceito.",
            "Português (Brasil) é um idioma da prova CLF-C02. A supervisão online tem idiomas e disponibilidade próprios. Confirme no agendamento em qual idioma você poderá falar com o fiscal.",
          ],
          sourceIds: ["aws-identificacao", "aws-clf-c02", "aws-agendamento"],
        },
        {
          type: "callout", title: "Documento em papel no Brasil",
          text: "A página OnVUE do programa AWS lista o Brasil entre as exceções para documento em papel. A política de identificação da AWS inclui documentos em papel na lista de formatos recusados. Se esse for seu documento, confirme o formato com a Pearson VUE para a modalidade e guarde a orientação antes de marcar a prova.",
          sourceIds: ["onvue-aws", "aws-identificacao", "pearson-aws"],
        },
        {
          type: "callout", title: "ESL +30 para exame em inglês",
          text: "Quem tem outro idioma nativo e fará a prova em inglês pode pedir 30 minutos extras. Antes de se inscrever, acesse a área de acomodações do AWS Certification Account e selecione ESL +30 MINUTES. Basta solicitar uma vez para futuras inscrições elegíveis. Para outras acomodações, consulte o canal oficial antes de agendar.",
          sourceIds: ["aws-agendamento", "pearson-aws"],
        },
      ],
    },
    {
      id: "preparo-onvue", title: "Checklist para o OnVUE", icon: "check", disclosure: false,
      blocks: [
        {
          type: "text", text: "Marque cada item que já conferiu nesta tela. Use as instruções da Pearson VUE para verificar a compatibilidade e as condições de admissão.",
          sourceIds: ["onvue-aws", "onvue-requisitos"],
        },
        { type: "link", label: "Abrir o teste de sistema no site da Pearson VUE", url: "https://www.pearsonvue.com/us/en/aws/onvue.html", sourceIds: ["onvue-aws"] },
      ],
    },
    {
      id: "check-in-onvue", title: "O que acontece no check-in online", icon: "out", disclosure: true,
      blocks: [
        {
          type: "steps",
          items: [
            { title: "Comece 30 minutos antes", text: "Abra a opção de check-in indicada na confirmação da Pearson VUE." },
            { title: "Confirme seu equipamento", text: "Siga as verificações de câmera, áudio e conexão no OnVUE." },
            { title: "Valide sua identidade e o ambiente", text: "No fluxo oficial, fotografe o rosto e o documento solicitado e mostre o ambiente em uma inspeção de 360°. Mantenha a mesa livre e siga as instruções do fiscal." },
          ],
          sourceIds: ["onvue-aws"],
        },
        {
          type: "callout", title: "Se precisar de ajuda",
          text: "Use os canais oficiais do programa AWS na Pearson VUE se o check-in falhar. Durante a prova, use o chat do OnVUE para falar com o fiscal e siga as instruções na tela.",
          sourceIds: ["onvue-aws", "pearson-aws"],
        },
        { type: "link", label: "Consultar o suporte do programa AWS na Pearson VUE", url: "https://www.pearsonvue.com/us/en/aws.html", sourceIds: ["pearson-aws"] },
      ],
    },
  ],
  interactions: [
    {
      id: "checklist-onvue", type: "checklist", sectionId: "preparo-onvue", title: "Conferência de preparação", persistence: "none",
      items: [
        { id: "teste-de-sistema", label: "Executei o teste de sistema antes de agendar", detail: "Use o mesmo computador e a mesma rede que usará na prova.", level: "required", sourceIds: ["onvue-aws", "onvue-requisitos"] },
        { id: "computador", label: "Conferi o computador e o sistema", detail: "Na revisão, o OnVUE exigia Windows 10 ou macOS 14 ou versões mais recentes. Confirme a versão aceita e a capacidade de fechar os outros aplicativos. Máquinas virtuais ficam fora dos requisitos.", level: "required", sourceIds: ["onvue-requisitos"] },
        { id: "tela", label: "Separei uma única tela", detail: "Desconecte monitores adicionais.", level: "required", sourceIds: ["onvue-aws", "onvue-requisitos"] },
        { id: "audio-e-video", label: "Testei câmera, microfone e alto-falante", detail: "Use equipamentos funcionando. Consulte o fornecedor sobre exceções antes de usar fone ou acessório.", level: "required", sourceIds: ["onvue-aws", "onvue-requisitos"] },
        { id: "conexao", label: "Conferi a estabilidade e a velocidade da rede", detail: "A exigência mínima publicada é 6 Mbps de download e 2 Mbps de upload. Confirme no teste de sistema.", level: "required", sourceIds: ["onvue-aws", "onvue-requisitos"] },
        { id: "ambiente", label: "Preparei um espaço privado, iluminado e com mesa livre", detail: "Fique sozinho durante a prova. Guarde materiais e dispositivos conforme as regras do OnVUE.", level: "required", sourceIds: ["onvue-aws"] },
        { id: "documento", label: "Confirmei meu documento com a Pearson VUE", detail: "Separe um documento principal vigente, com foto e nome correspondente ao cadastro. Confirme o formato para o Brasil.", level: "confirm", sourceIds: ["aws-identificacao", "onvue-aws"] },
        { id: "excecoes", label: "Conferi o que posso usar durante a prova", detail: "Consulte os itens permitidos e eventuais acomodações antes de deixar qualquer acessório no ambiente.", level: "confirm", sourceIds: ["aws-agendamento", "onvue-aws"] },
        { id: "energia", label: "Planejei a energia e reservei tempo para testar", detail: "Prefira deixar o computador conectado à tomada e fazer o teste com antecedência para conseguir ajustar problemas.", level: "recommended", sourceIds: ["onvue-aws"] },
      ],
    },
  ],
};
