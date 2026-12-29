const lastReviewed = "2026-12-29";

export const scheduling = {
  id: "scheduling",
  version: "1.1.1",
  certification: "clf-c02",
  title: "Agende e prepare sua prova",
  summary: "Compare as modalidades, organize sua inscrição e confira o que precisa estar pronto no dia do CLF-C02.",
  lastReviewed,
  sources: [
    "before-testing", "faqs",
    { id: "aws-identificacao", label: "AWS Certification — Durante o teste", url: "https://aws.amazon.com/certification/policies/during-testing/", reviewedAt: lastReviewed },
    { id: "aws-adolescentes", label: "AWS Certification — Política de teste de adolescentes", url: "https://aws.amazon.com/pt/certification/policies/general-policies/", reviewedAt: lastReviewed },
    { id: "aws-clf-c02", label: "AWS Certified Cloud Practitioner — Idiomas", url: "https://aws.amazon.com/pt/certification/certified-cloud-practitioner/", reviewedAt: lastReviewed },
    { id: "aws-beneficios", label: "Benefícios de AWS Certification", url: "https://aws.amazon.com/certification/benefits/", reviewedAt: lastReviewed },
    { id: "aws-conta", label: "AWS Certification Account", url: "https://www.aws.training/Certification", reviewedAt: lastReviewed },
    { id: "pearson-aws", label: "Programa AWS na Pearson VUE", url: "https://www.pearsonvue.com/us/en/aws.html", reviewedAt: lastReviewed },
    { id: "onvue-aws", label: "OnVUE para exames AWS — Requisitos e check-in", url: "https://www.pearsonvue.com/us/en/aws/onvue.html", reviewedAt: lastReviewed },
    { id: "onvue-requisitos", label: "OnVUE — Requisitos de teste em português", url: "https://www.pearsonvue.com/br/pt/onvue/requirements.html", reviewedAt: lastReviewed },
  ],
  sections: [
    {
      id: "modalidades", title: "Onde fazer a prova", icon: "ui:grid", disclosure: "collapsed",
      blocks: [
        {
          type: "comparison", title: "Centro de testes ou online",
          columns: [
            { id: "presencial", title: "Presencial", icon: "pictogram:building" },
            { id: "onvue", title: "Online com OnVUE", icon: "pictogram:browser" },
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
              onvue: "Um fiscal acompanha a distância. A AWS não lista português entre os idiomas de supervisão.",
            } },
            { label: "Identificação", values: {
              presencial: "A partir dos 18 anos, leve dois documentos principais ou um principal e um secundário. Dos 13 aos 17, leve um documento com foto e vá com o responsável indicado no consentimento.",
              onvue: "A partir dos 18 anos, separe um documento principal. Dos 13 aos 17, você e seu responsável devem apresentar documentos no check-in.",
            } },
            { label: "Chegada", values: {
              presencial: "Chegue de 15 a 30 minutos antes do horário marcado.",
              onvue: "O check-in abre 30 minutos antes do horário marcado.",
            } },
            { label: "Pausas", values: {
              presencial: "Pausas não programadas são possíveis, com o relógio correndo.",
              onvue: "Sem pausas: você não pode sair da frente da câmera.",
            } },
          ],
          sourceIds: ["before-testing", "aws-identificacao", "onvue-aws"],
        },
      ],
    },
    {
      id: "agendamento", title: "Como agendar", icon: "ui:clock", disclosure: "open",
      blocks: [
        {
          type: "callout", tone: "info", title: "Antes de reservar",
          text: "Para saber se o OnVUE atende às suas necessidades, recomendamos fazer o teste do sistema antes de reservar. Solicite acomodações antes de agendar.",
          sourceIds: ["onvue-aws", "before-testing"],
        },
        {
          type: "steps",
          items: [
            { title: "Abra a conta de certificação", icon: "pictogram:account", text: "Use o AWS Builder ID para acessar o AWS Certification Account, separado da conta AWS. Confira nome e sobrenome. Com 18 anos ou mais, a data de nascimento deve coincidir com a do documento principal. Se você tem de 13 a 17 anos, seu responsável legal cria a conta em seu nome. Não informe a data de nascimento. Aguarde a aprovação do consentimento pela AWS antes de agendar." },
            { title: "Selecione o exame", icon: "ui:book", text: "Em Schedule New Exam, encontre AWS Certified Cloud Practitioner (CLF-C02) e escolha Schedule with Pearson para abrir a Pearson VUE." },
            { title: "Configure seu horário", icon: "ui:clock", text: "Na Pearson VUE, selecione idioma da prova e modalidade. Confira data e horário, o fuso indicado e o endereço do centro ou o idioma do fiscal online." },
            { title: "Confira o pagamento", icon: "pictogram:tag", text: "Pague com cartão ou aplique um voucher autorizado somente no checkout da Pearson VUE. Confira o valor final exibido antes de confirmar." },
            { title: "Leia a confirmação", icon: "ui:check", text: "Confira o e-mail da Pearson VUE com data, modalidade, instruções de identificação e orientações para o dia." },
          ],
          sourceIds: ["before-testing", "pearson-aws", "aws-identificacao", "aws-adolescentes"],
        },
        { type: "link", label: "Acessar a conta de certificação AWS", source: "aws-conta" },
        { type: "link", label: "Consultar cancelamento e reagendamento", section: "policies/cancelamento-e-reagendamento" },
      ],
    },
    {
      id: "voucher", title: "Voucher e pagamento", icon: "pictogram:tag", disclosure: "collapsed",
      blocks: [
        {
          type: "list",
          items: [
            "O voucher é um código informado no pagamento da Pearson VUE. Cada um vale para um único uso.",
            "Confira a validade antes de marcar ou remarcar: ela não é prorrogada.",
            "Um voucher parcial cobre só parte do preço. Confira o valor restante no checkout.",
          ],
          sourceIds: ["faqs", "before-testing"],
        },
        {
          type: "callout", tone: "note", title: "Voucher da Escola da Nuvem",
          text: "Tem requisitos e prazo próprios, descritos no Guia do curso. O portal não emite nem garante voucher. O desconto que a AWS dá a pessoas certificadas fica na área Benefits da conta de certificação.",
          sourceIds: ["faqs", "aws-beneficios"],
        },
        { type: "link", label: "Consultar as regras do voucher no Guia do curso", destination: "course-guide", anchor: "cg-voucher" },
        { type: "link", label: "Ver os benefícios da AWS para pessoas certificadas", source: "aws-beneficios" },
      ],
    },
    {
      id: "idioma-e-acomodacoes", title: "Idioma e acomodações", icon: "ui:globe", disclosure: "collapsed",
      blocks: [
        {
          type: "list",
          items: [
            "Português (Brasil) é um idioma da prova CLF-C02. Em uma prova traduzida, há um botão para ver a questão em inglês.",
            "A supervisão online tem idiomas e disponibilidade próprios. Na revisão, a AWS listava inglês, japonês, espanhol (América Latina) e mandarim (China continental). Português não aparecia, e a comunicação com o fiscal é obrigatória.",
            "Acomodações por deficiência ou necessidade específica são pedidas antes de agendar cada exame.",
          ],
          sourceIds: ["aws-clf-c02", "before-testing", "aws-identificacao"],
        },
        {
          type: "callout", tone: "info", title: "ESL +30 para exame em inglês",
          text: "Quem tem outro idioma nativo e fará a prova em inglês pode pedir 30 minutos extras. Antes de se inscrever, acesse a área de acomodações do AWS Certification Account e selecione ESL +30 MINUTES. Basta solicitar uma vez para futuras inscrições elegíveis.",
          sourceIds: ["before-testing", "pearson-aws"],
        },
        { type: "link", label: "Conferir idiomas de supervisão e acomodações", source: "before-testing" },
      ],
    },
    {
      id: "data-e-horario", title: "Data, horário e fuso", icon: "ui:clock", disclosure: "collapsed",
      blocks: [
        {
          type: "text",
          text: "Confira data, horário e fuso antes de confirmar e de novo no e-mail de confirmação.",
          sourceIds: ["before-testing", "pearson-aws"],
        },
        {
          type: "callout", tone: "note", title: "Exemplo fictício",
          text: "A confirmação mostra uma prova online às 10h00, no horário de Brasília.",
          sourceIds: ["aws-identificacao"],
        },
        {
          type: "steps",
          items: [
            { title: "A partir das 9h30", text: "Você já pode iniciar o check-in." },
            { title: "Às 10h00", text: "É o horário marcado da prova." },
            { title: "Depois das 10h15", text: "Com mais de 15 minutos de atraso, não é possível iniciar e a taxa é perdida." },
          ],
          sourceIds: ["aws-identificacao", "onvue-aws"],
        },
        {
          type: "list",
          items: [
            "Fuso: 10h00 em Brasília são 9h00 em Manaus. Converta para o relógio de onde você estará.",
            "Em páginas em inglês, 03/04 pode significar 4 de março (mês/dia). 2:00 PM é 14h00 e 12:00 PM é meio-dia. Na dúvida, procure o nome do mês no e-mail ou confirme com a Pearson VUE.",
          ],
          sourceIds: ["pearson-aws"],
        },
        { type: "link", label: "Conferir o agendamento na conta de certificação", source: "aws-conta" },
      ],
    },
    {
      id: "preparo-onvue", title: "Checklist para o OnVUE", icon: "ui:check", disclosure: "open",
      blocks: [
        {
          type: "text", text: "Marque o que já conferiu. Quem fará a prova no centro de testes pode ir direto aos documentos.",
          sourceIds: ["onvue-aws", "onvue-requisitos"],
        },
        { type: "interaction", id: "checklist-onvue" },
        { type: "link", label: "Fazer o teste de sistema na Pearson VUE", source: "onvue-aws" },
      ],
    },
    {
      id: "documentacao-e-idiomas", title: "Documentos, idiomas e acomodações", icon: "pictogram:account", disclosure: "collapsed",
      blocks: [
        {
          type: "list",
          items: [
            "Nome e sobrenome na conta de certificação devem coincidir com os do documento. Acentos e nomes do meio podem ficar de fora.",
            "Com 18 anos ou mais, confira se a data de nascimento na conta coincide com a do documento principal. No centro de testes, leve dois documentos principais ou um principal e um secundário. No OnVUE, separe um principal.",
            "O documento principal deve ser original, vigente, emitido por órgão oficial, com foto recente, data de nascimento e assinatura, como um passaporte. Documento digital, copiado ou vencido não é aceito.",
            "Se você tem de 13 a 17 anos, não informe a data de nascimento na conta. No centro de testes, apresente um documento com foto, inclusive a carteira escolar com foto. O responsável indicado no consentimento acompanha você e leva o próprio documento principal e uma cópia do formulário aprovado.",
            "No OnVUE, quem tem de 13 a 17 anos apresenta um documento válido próprio. O responsável mostra o dele e dá consentimento no check-in.",
            "O idioma da prova e as acomodações são definidos antes de agendar. Confira se o que você pediu consta na confirmação.",
          ],
          sourceIds: ["aws-identificacao", "aws-adolescentes", "onvue-aws", "before-testing"],
        },
        {
          type: "callout", tone: "warning", title: "Documento em papel no Brasil",
          text: "A página OnVUE do programa AWS lista o Brasil entre as exceções para documento em papel. A política de identificação da AWS inclui documentos em papel na lista de formatos recusados. Se esse for seu documento, confirme o formato com a Pearson VUE para a modalidade e guarde a orientação antes de marcar a prova.",
          sourceIds: ["onvue-aws", "aws-identificacao", "pearson-aws"],
        },
        {
          type: "callout", tone: "info", title: "Nome ou data diferentes",
          text: "Para menores de 18 anos, a ausência da data de nascimento na conta é esperada. Quem nunca fez prova pode corrigir o nome na conta até dois dias úteis antes do primeiro exame. Se houver um erro de nome ou de data cadastrada e a conta não permitir corrigir, cancele o agendamento dentro do prazo, abra um chamado no suporte da AWS Training and Certification e remarque após a correção.",
          sourceIds: ["aws-identificacao"],
        },
        { type: "link", label: "Conferir as regras de identificação", source: "aws-identificacao" },
        { type: "link", label: "Consultar o processo para adolescentes na AWS", source: "aws-adolescentes" },
        { type: "link", label: "Rever idioma e acomodações", section: "scheduling/idioma-e-acomodacoes" },
      ],
    },
    {
      id: "dia-da-prova", title: "Organize o dia da prova", icon: "ui:flag", disclosure: "collapsed",
      blocks: [
        {
          type: "list",
          items: [
            "Releia o e-mail de confirmação: horário, fuso, modalidade e documentos.",
            "Online: reinicie o computador e evite que a rede seja usada para streaming ou downloads grandes.",
            "Online: deixe a mesa vazia, só com o computador, os itens pré-aprovados e uma bebida em recipiente sem identificação.",
            "Centro de testes: chegue de 15 a 30 minutos antes e guarde os pertences como a equipe orientar.",
          ],
          sourceIds: ["aws-identificacao", "onvue-aws"],
        },
        { type: "link", label: "Ver o que esperar no dia da prova", source: "aws-identificacao" },
      ],
    },
    {
      id: "check-in-onvue", title: "Check-in", icon: "pictogram:account", disclosure: "open",
      blocks: [
        {
          type: "callout", tone: "warning", title: "Não se atrase",
          text: "Na prova online, com mais de 15 minutos de atraso, ou se o computador não passar no teste de sistema, não é possível iniciar e a taxa é perdida.",
          sourceIds: ["aws-identificacao", "onvue-aws"],
        },
        {
          type: "steps",
          items: [
            { title: "Comece 30 minutos antes", text: "Na prova online, abra a opção de check-in indicada na confirmação da Pearson VUE." },
            { title: "Confirme seu equipamento", text: "Siga as verificações de câmera, áudio e conexão no OnVUE." },
            { title: "Valide sua identidade e o ambiente", text: "No fluxo oficial, fotografe o rosto e o documento solicitado e mostre o ambiente em uma inspeção de 360°." },
            { title: "Aceite as regras", text: "Você tem 5 minutos para ler e aceitar o código de conduta. Sem o aceite, a prova termina sem reembolso." },
          ],
          sourceIds: ["onvue-aws", "aws-identificacao"],
        },
        {
          type: "text",
          text: "No centro de testes: apresente os documentos, assine o termo do provedor, tire a foto se pedirem e guarde os pertences antes de entrar na sala.",
          sourceIds: ["aws-identificacao"],
        },
        { type: "link", label: "Ver o check-in online na Pearson VUE", source: "onvue-aws" },
      ],
    },
    {
      id: "durante-a-prova", title: "Regras durante a prova", icon: "pictogram:rule", disclosure: "collapsed",
      blocks: [
        {
          type: "list",
          items: [
            "Online: não há pausa. Não se levante nem saia do campo da câmera, nem para ir ao banheiro.",
            "Online: não use o celular, não fale nem leia em voz alta, salvo se o fiscal pedir. A sessão é gravada.",
            "Online: use o quadro branco digital. Papel e caneta não são permitidos.",
            "Centro de testes: uma pausa não programada é possível, mas o relógio continua, o check-in é repetido na volta e não se pode sair do prédio.",
          ],
          sourceIds: ["aws-identificacao", "onvue-aws"],
        },
        { type: "link", label: "Conferir as regras na AWS", source: "aws-identificacao" },
      ],
    },
    {
      id: "dificuldades", title: "Se algo der errado", icon: "ui:message", disclosure: "collapsed",
      blocks: [
        {
          type: "list",
          items: [
            "Antes do horário: fale com a Pearson VUE. A página do programa AWS tem chat e telefones, com um número gratuito para o Brasil.",
            "Durante a prova online: avise o fiscal pelo chat do OnVUE. Ele não pode pausar nem prolongar o tempo, nem consertar seu computador ou sua rede.",
            "Computador travado ou conexão interrompida: feche e abra o OnVUE de novo pela pasta de downloads. Se continuar, procure o atendimento da Pearson VUE.",
            "No centro de testes: avise o administrador na hora e peça que o incidente seja registrado.",
            "Doença ou emergência que impeça a presença: peça a ausência justificada à Pearson VUE, com documentação.",
          ],
          sourceIds: ["onvue-aws", "aws-identificacao", "pearson-aws", "before-testing"],
        },
        { type: "link", label: "Falar com a Pearson VUE sobre o programa AWS", source: "pearson-aws" },
      ],
    },
  ],
  interactions: [
    {
      id: "checklist-onvue", type: "checklist", title: "Conferência de preparação",
      disclaimer: "Use as marcações para se organizar nesta tela. A admissão depende da verificação da Pearson VUE e a aprovação depende do resultado da prova.",
      items: [
        { id: "teste-de-sistema", text: "Execute e passe no teste de sistema antes do dia da prova. Use o mesmo computador e a mesma rede que usará no exame.", level: "required", sourceIds: ["onvue-aws", "onvue-requisitos"] },
        { id: "computador", text: "Na revisão, o OnVUE exigia Windows 10 ou macOS 14 ou versões mais recentes. Confirme a versão aceita e a capacidade de fechar os outros aplicativos. Use um computador físico, sem sistema em versão beta.", level: "required", sourceIds: ["onvue-requisitos"] },
        { id: "tela", text: "Use uma única tela. Desconecte monitores adicionais.", level: "required", sourceIds: ["onvue-aws", "onvue-requisitos"] },
        { id: "audio-e-video", text: "Teste câmera, microfone e alto-falante. Não use fones nem headset, salvo exceção confirmada com a Pearson VUE.", level: "required", sourceIds: ["onvue-aws", "onvue-requisitos"] },
        { id: "conexao", text: "Confira a estabilidade e a velocidade da rede. As exigências mínimas publicadas são 6 Mbps de download e 2 Mbps de upload. O OnVUE veta VPNs e redes corporativas, públicas ou compartilhadas.", level: "required", sourceIds: ["onvue-aws", "onvue-requisitos"] },
        { id: "ambiente", text: "Prepare um espaço privado, silencioso e com mesa livre. Fique sozinho durante a prova. Retire papéis, anotações e dispositivos conforme as regras do OnVUE.", level: "required", sourceIds: ["onvue-aws"] },
        { id: "documento", text: "Com 18 anos ou mais, confira nome e data de nascimento no documento principal e na conta. Se você tem de 13 a 17 anos, separe seu documento válido e peça ao responsável que apresente o dele no check-in. Confirme o formato para o Brasil com a Pearson VUE.", level: "confirm", sourceIds: ["aws-identificacao", "onvue-aws"] },
        { id: "excecoes", text: "A Pearson VUE oferece um quadro digital no programa AWS online. Confirme as permissões para acessórios e itens de conforto, conforme sua situação.", level: "confirm", sourceIds: ["before-testing", "onvue-aws"] },
        { id: "energia", text: "Prefira conectar o computador à tomada e fazer o teste com antecedência para ter tempo de ajustar problemas.", level: "recommended", sourceIds: ["onvue-aws"] },
      ],
    },
  ],
};
