const lastReviewed = "2026-12-12";

export const scheduling = {
  id: "scheduling",
  version: "1.0.0",
  certification: "clf-c02",
  title: "Agende e prepare sua prova",
  summary: "Compare as modalidades, organize sua inscrição e confira o que precisa estar pronto no dia do CLF-C02.",
  lastReviewed,
  sources: [
    { id: "aws-agendamento", label: "AWS Certification — Antes do teste", url: "https://aws.amazon.com/certification/policies/before-testing/", reviewedAt: lastReviewed },
    { id: "aws-identificacao", label: "AWS Certification — Durante o teste", url: "https://aws.amazon.com/certification/policies/during-testing/", reviewedAt: lastReviewed },
    { id: "aws-clf-c02", label: "AWS Certified Cloud Practitioner — Idiomas", url: "https://aws.amazon.com/pt/certification/certified-cloud-practitioner/", reviewedAt: lastReviewed },
    { id: "aws-beneficios", label: "Benefícios de AWS Certification", url: "https://aws.amazon.com/certification/benefits/", reviewedAt: lastReviewed },
    { id: "aws-conta", label: "AWS Certification Account", url: "https://www.aws.training/Certification", reviewedAt: lastReviewed },
    { id: "pearson-aws", label: "Programa AWS na Pearson VUE", url: "https://www.pearsonvue.com/us/en/aws.html", reviewedAt: lastReviewed },
    { id: "onvue-aws", label: "OnVUE para exames AWS — Requisitos e check-in", url: "https://www.pearsonvue.com/us/en/aws/onvue.html", reviewedAt: lastReviewed },
    { id: "onvue-requisitos", label: "OnVUE — Requisitos de teste em português", url: "https://www.pearsonvue.com/br/pt/onvue/requirements.html", reviewedAt: lastReviewed },
  ],
  sections: [
    {
      id: "modalidades", title: "Onde fazer a prova", icon: "ui:grid", disclosure: "open",
      blocks: [
        {
          type: "comparison", title: "Centro de testes ou online",
          columns: [
            { id: "presencial", title: "Presencial", icon: "pictogram:building" },
            { id: "onvue", title: "Online com OnVUE", icon: "ui:network" },
          ],
          rows: [
            { label: "Local e equipamento", values: {
              presencial: "Você vai ao centro escolhido e usa a estrutura do local.",
              onvue: "Você usa seu computador, sua internet e um ambiente privado que atenda aos requisitos.",
            } },
            { label: "Horário", values: {
              presencial: "Confira unidade, deslocamento e horários no agendamento.",
              onvue: "Confira horários, fuso e idioma de supervisão no agendamento.",
            } },
            { label: "Supervisão", values: {
              presencial: "A equipe do centro realiza o atendimento no local.",
              onvue: "O fiscal acompanha a prova a distância e se comunica com você pelo OnVUE.",
            } },
            { label: "Identificação", values: {
              presencial: "Separe dois documentos principais ou um principal e um secundário.",
              onvue: "Separe um documento principal e confira a regra do formato para o Brasil.",
            } },
          ],
          sourceIds: ["aws-agendamento", "aws-identificacao", "onvue-aws"],
        },
      ],
    },
    {
      id: "agendamento", title: "Como agendar", icon: "ui:clock", disclosure: "open",
      blocks: [
        {
          type: "callout", tone: "info", title: "Antes de reservar",
          text: "Para saber se o OnVUE atende às suas necessidades, recomendamos fazer o teste do sistema antes de reservar. Solicite acomodações antes de agendar.",
          sourceIds: ["onvue-aws", "aws-agendamento"],
        },
        {
          type: "steps",
          items: [
            { title: "Abra a conta de certificação", icon: "pictogram:account", text: "Use seu AWS Builder ID para acessar o AWS Certification Account. Confira se o nome cadastrado corresponde ao da sua identificação." },
            { title: "Selecione o exame", icon: "ui:book", text: "Em Schedule New Exam, encontre AWS Certified Cloud Practitioner (CLF-C02) e escolha Schedule with Pearson VUE." },
            { title: "Configure seu horário", icon: "ui:clock", text: "Na Pearson VUE, selecione idioma da prova e modalidade. Confira data e horário, o fuso indicado e o endereço do centro ou o idioma do fiscal online." },
            { title: "Confira o pagamento", icon: "pictogram:tag", text: "Aplique eventual voucher autorizado somente no checkout da Pearson VUE. Confira o valor final exibido antes de confirmar." },
            { title: "Leia a confirmação", icon: "ui:check", text: "Confira o e-mail da Pearson VUE com data, modalidade, instruções de identificação e orientações para o dia." },
          ],
          sourceIds: ["aws-agendamento", "pearson-aws"],
        },
        { type: "link", label: "Acessar a conta de certificação AWS", source: "aws-conta" },
        {
          type: "callout", tone: "note", title: "Vouchers",
          text: "Consulte as regras do voucher da Escola no Guia do curso. O desconto concedido pela AWS a pessoas certificadas fica na área de benefícios da conta de certificação.",
          sourceIds: ["aws-agendamento", "aws-beneficios"],
        },
        { type: "link", label: "Consultar o Guia do curso", section: "course-guide/cg-voucher" },
        { type: "link", label: "Consultar cancelamento e reagendamento", section: "policies/cancelamento-e-reagendamento" },
      ],
    },
    {
      id: "documentacao-e-idiomas", title: "Documentos, idiomas e acomodações", icon: "ui:globe", disclosure: "collapsed",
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
          type: "callout", tone: "warning", title: "Documento em papel no Brasil",
          text: "A página OnVUE do programa AWS lista o Brasil entre as exceções para documento em papel. A política de identificação da AWS inclui documentos em papel na lista de formatos recusados. Se esse for seu documento, confirme o formato com a Pearson VUE para a modalidade e guarde a orientação antes de marcar a prova.",
          sourceIds: ["onvue-aws", "aws-identificacao", "pearson-aws"],
        },
        {
          type: "callout", tone: "info", title: "ESL +30 para exame em inglês",
          text: "Quem tem outro idioma nativo e fará a prova em inglês pode pedir 30 minutos extras. Antes de se inscrever, acesse a área de acomodações do AWS Certification Account e selecione ESL +30 MINUTES. Basta solicitar uma vez para futuras inscrições elegíveis. Para outras acomodações, consulte o canal oficial antes de agendar.",
          sourceIds: ["aws-agendamento", "pearson-aws"],
        },
      ],
    },
    {
      id: "preparo-onvue", title: "Checklist para o OnVUE", icon: "ui:check", disclosure: "open",
      blocks: [
        {
          type: "text", text: "Marque cada item que já conferiu nesta tela. Use as instruções da Pearson VUE para verificar a compatibilidade e as condições de admissão.",
          sourceIds: ["onvue-aws", "onvue-requisitos"],
        },
        { type: "interaction", id: "checklist-onvue" },
        { type: "link", label: "Ver teste de sistema na Pearson VUE", source: "onvue-aws" },
      ],
    },
    {
      id: "check-in-onvue", title: "O que acontece no check-in online", icon: "ui:out", disclosure: "collapsed",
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
          type: "callout", tone: "note", title: "Se precisar de ajuda",
          text: "Use os canais oficiais do programa AWS na Pearson VUE se o check-in falhar. Durante a prova, use o chat do OnVUE para falar com o fiscal e siga as instruções na tela.",
          sourceIds: ["onvue-aws", "pearson-aws"],
        },
        { type: "link", label: "Consultar o suporte do programa AWS na Pearson VUE", source: "pearson-aws" },
      ],
    },
  ],
  interactions: [
    {
      id: "checklist-onvue", type: "checklist", title: "Conferência de preparação",
      disclaimer: "Use as marcações para se organizar nesta tela. A admissão depende da verificação da Pearson VUE e a aprovação depende do resultado da prova.",
      items: [
        { id: "teste-de-sistema", text: "Execute e passe no teste de sistema antes do dia da prova. Use o mesmo computador e a mesma rede que usará no exame.", level: "required", sourceIds: ["onvue-aws", "onvue-requisitos"] },
        { id: "computador", text: "Na revisão, o OnVUE exigia Windows 10 ou macOS 14 ou versões mais recentes. Confirme a versão aceita e a capacidade de fechar os outros aplicativos. Use um computador físico.", level: "required", sourceIds: ["onvue-requisitos"] },
        { id: "tela", text: "Use uma única tela. Desconecte monitores adicionais.", level: "required", sourceIds: ["onvue-aws", "onvue-requisitos"] },
        { id: "audio-e-video", text: "Teste câmera, microfone e alto-falante. Consulte a Pearson VUE antes de usar fone ou acessório que exija exceção.", level: "required", sourceIds: ["onvue-aws", "onvue-requisitos"] },
        { id: "conexao", text: "Confira a estabilidade e a velocidade da rede. As exigências mínimas publicadas são 6 Mbps de download e 2 Mbps de upload. O OnVUE veta VPNs e redes corporativas, públicas ou compartilhadas.", level: "required", sourceIds: ["onvue-aws", "onvue-requisitos"] },
        { id: "ambiente", text: "Prepare um espaço privado, iluminado e com mesa livre. Fique sozinho durante a prova. Retire papéis, anotações e dispositivos conforme as regras do OnVUE.", level: "required", sourceIds: ["onvue-aws"] },
        { id: "documento", text: "Separe um documento principal vigente, com foto e nome correspondente ao cadastro. Confirme o formato para o Brasil com a Pearson VUE.", level: "confirm", sourceIds: ["aws-identificacao", "onvue-aws"] },
        { id: "excecoes", text: "A Pearson VUE oferece um quadro digital no programa AWS online. Confirme as permissões para acessórios e itens de conforto, conforme sua situação.", level: "confirm", sourceIds: ["aws-agendamento", "onvue-aws"] },
        { id: "energia", text: "Prefira conectar o computador à tomada e fazer o teste com antecedência para ter tempo de ajustar problemas.", level: "recommended", sourceIds: ["onvue-aws"] },
      ],
    },
  ],
};
