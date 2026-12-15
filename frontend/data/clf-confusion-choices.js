// Curadoria O3 do CLF-C02. Cada linha identifica o simulado, a versão do banco
// e a questão. A decisão de cada opção traz uma referência canônica ou uma exclusão.
// O motor recebe somente as associações de conceito e os destinos de contraste.
export const clfConfusionChoiceReview = [
  // Mensageria e eventos
  ["clf-c02-02-v1", "clf-c02-02-v1", 5, {
    A: ["fora-da-fatia", "O tópico desta fatia é fila ou distribuição em tópico, sem incluir fluxos de dados."],
    B: ["s:sqs", "A opção identifica a fila gerenciada pedida, com ordenação no modo FIFO."],
    C: ["fora-da-fatia", "A opção é orquestração de fluxos. A distinção curada neste item é fila ou tópico."],
    D: ["s:sns", "A opção identifica publicação para assinantes, distinta da retenção e do consumo em fila."],
  }],
  ["clf-c02-easy-01-v1", "clf-c02-easy-01-v1", 45, {
    A: ["s:sqs", "A opção identifica uma fila consumida pelos componentes, distinta do fan-out direto."],
    B: ["s:sns", "A opção identifica entrega push a muitos assinantes a partir de uma publicação."],
    C: ["fora-da-fatia", "A opção é orquestração de fluxos, fora do contraste entre fila e tópico neste item."],
    D: ["fora-da-fatia", "A opção é coordenação de fluxos, fora do contraste entre fila e tópico neste item."],
  }],
  ["clf-c02-easy-02-v1", "clf-c02-easy-02-v1", 22, {
    A: ["s:sqs", "A opção identifica uma fila para consumo, distinta de notificações de um tópico."],
    B: ["fora-da-fatia", "O envio de e-mail isoladamente é um contraste diferente de fila e tópico."],
    C: ["fora-da-fatia", "A opção é coordenação de fluxos, fora do contraste curado."],
    D: ["s:sns", "A opção identifica um tópico de notificações com assinaturas, inclusive por e-mail e SMS."],
  }],
  ["clf-c02-hard-06-v1", "clf-c02-hard-06-v1", 36, {
    A: ["fora-da-fatia", "Funções executam o consumo e não fazem parte do contraste escolhido entre fila e tópico."],
    B: ["s:sqs", "A opção identifica a fila da qual o consumidor lê e exclui a mensagem após processar."],
    C: ["s:sns", "A opção identifica distribuição a assinantes. Aqui o requisito é buscar mensagens na fila."],
    D: ["fora-da-fatia", "A opção é um fluxo de dados, fora do contraste escolhido entre fila e tópico."],
  }],
  ["clf-c02-very-hard-06-v1", "clf-c02-very-hard-06-v1", 16, {
    A: ["s:eventbridge", "A opção identifica o barramento de eventos com regras e integração de fontes SaaS."],
    B: ["s:sqs", "A opção identifica retenção de mensagens para consumo, um papel diferente do barramento."],
    C: ["s:sns", "A opção identifica tópicos e assinaturas, inclusive com filtros. O caso pede um barramento integrado a fontes SaaS."],
    D: ["fora-da-fatia", "Ingestão de fluxos de dados está fora do trio de serviços curado."],
  }],

  // Observabilidade, auditoria e configuração
  ["clf-c02-65-v1", "clf-c02-65-v1", 56, {
    A: ["s:cloudwatch", "A opção remete a observabilidade, distinta de identificar o autor da chamada de gerenciamento neste caso."],
    B: ["s:cloudtrail", "A opção identifica o registro da atividade de gerenciamento e quem realizou a ação."],
    C: ["fora-da-fatia", "Recomendações de boas práticas não fazem parte do contraste curado."],
    D: ["fora-da-fatia", "Avaliação de vulnerabilidades está fora do contraste entre observabilidade e autoria da chamada."],
  }],
  ["clf-c02-02-v1", "clf-c02-02-v1", 9, {
    A: ["fora-da-fatia", "Avaliação de vulnerabilidades está fora do contraste de observabilidade e auditoria."],
    B: ["s:cloudwatch", "A opção identifica as métricas operacionais de CPU e de rede da instância."],
    C: ["s:cloudtrail", "A opção identifica o histórico de atividade de API, com finalidade diferente das métricas."],
    D: ["s:config", "A opção identifica a configuração de recursos, distinta de métricas de utilização."],
  }],
  ["clf-c02-hard-02-v1", "clf-c02-hard-02-v1", 59, {
    A: ["fora-da-fatia", "Controle de portfólio de serviços está fora do contraste de auditoria e configuração."],
    B: ["s:config", "A opção identifica o histórico de configuração de recursos compatíveis."],
    C: ["s:cloudtrail", "A opção identifica o histórico de chamadas, distinto da configuração observada dos recursos."],
    D: ["fora-da-fatia", "Provisionamento por modelos está fora do contraste curado."],
  }],
  ["clf-c02-hard-03-v1", "clf-c02-hard-03-v1", 55, {
    A: ["composta", "A escolha combina código Lambda e destino de logs. Um conceito isolado não explica o erro."],
    B: ["composta", "A escolha combina dois destinos e distribui os ambientes entre eles."],
    C: ["composta", "A escolha combina dois destinos com a atribuição inversa de papéis."],
    D: ["contextual", "A opção usa um único destino, mas o item não fornece outro conceito isolado comparável."],
  }],

  // Detecção de ameaças, avaliação de vulnerabilidades e descoberta de dados sensíveis
  ["clf-c02-02-v1", "clf-c02-02-v1", 52, {
    A: ["s:macie", "A opção identifica descoberta de dados sensíveis em objetos de buckets S3."],
    B: ["fora-da-fatia", "Recomendações de boas práticas estão fora do trio de segurança escolhido."],
    C: ["s:inspector", "A opção identifica avaliação de vulnerabilidades em recursos elegíveis."],
    D: ["s:guardduty", "A opção identifica detecção de atividade potencialmente maliciosa."],
  }],
  ["clf-c02-hard-01-v1", "clf-c02-hard-01-v1", 41, {
    A: ["s:guardduty", "A opção identifica detecção de ameaças, distinta de avaliar vulnerabilidades do software instalado."],
    B: ["s:macie", "A opção identifica descoberta de dados sensíveis em armazenamento de objetos."],
    C: ["s:inspector", "A opção identifica avaliação automatizada de vulnerabilidades nas instâncias elegíveis."],
    D: ["fora-da-fatia", "Proteção contra ataques de negação de serviço está fora do trio escolhido."],
  }],
  ["clf-c02-hard-06-v1", "clf-c02-hard-06-v1", 34, {
    A: ["fora-da-fatia", "Postura de segurança e consolidação de achados ficam fora do trio deste item."],
    B: ["s:inspector", "A opção identifica avaliação de vulnerabilidades, um papel diferente da detecção baseada em atividade."],
    C: ["fora-da-fatia", "Investigação de achados fica fora do trio neste item."],
    D: ["s:guardduty", "A opção identifica a detecção de ameaças por sinais de atividade AWS."],
  }],
  ["clf-c02-easy-04-v1", "clf-c02-easy-04-v1", 5, {
    A: ["s:inspector", "A opção identifica avaliação de vulnerabilidades em recursos elegíveis."],
    B: ["s:guardduty", "A opção identifica monitoramento para detectar atividade maliciosa ou não autorizada."],
    C: ["fora-da-fatia", "Histórico de configuração e avaliação de regras estão fora do trio de segurança escolhido."],
    D: ["s:macie", "A opção identifica descoberta de dados sensíveis em objetos do S3."],
  }],

  // Objetos, blocos e arquivos compartilhados
  ["clf-c02-65-v1", "clf-c02-65-v1", 47, {
    A: ["s:efs", "A opção identifica armazenamento de arquivos montável, distinto do disco de blocos solicitado."],
    B: ["s:s3", "A opção identifica armazenamento de objetos, distinto do dispositivo de blocos para o sistema operacional."],
    C: ["s:ebs", "A opção identifica o volume de blocos da instância."],
    D: ["fora-da-fatia", "A opção é gerenciamento de backup, fora dos tipos de acesso curados."],
  }],
  ["clf-c02-02-v1", "clf-c02-02-v1", 43, {
    A: ["fora-da-fatia", "O banco de dados não faz parte do contraste entre objetos, blocos e arquivos."],
    B: ["s:s3", "A opção identifica o armazenamento de imagens estáticas como objetos."],
    C: ["s:ebs", "A opção identifica blocos de volume, distintos da interface de objetos pedida."],
    D: ["s:efs", "A opção identifica arquivos por montagem compartilhada, distintos de objetos com chave."],
  }],
  ["clf-c02-hard-01-v1", "clf-c02-hard-01-v1", 9, {
    A: ["s:ebs", "A opção fornece blocos. O requisito é um sistema de arquivos de rede autônomo."],
    B: ["fora-da-fatia", "O volume ligado ao host fica fora do trio escolhido neste recorte."],
    C: ["s:efs", "A opção fornece um sistema de arquivos de rede compartilhado e independente de bucket."],
    D: ["s:s3", "A opção remete a um bucket. Mesmo usando S3 Files, o sistema continuaria associado a um bucket, vedado pelo caso."],
  }],
  ["clf-c02-hard-06-v1", "clf-c02-hard-06-v1", 9, {
    A: ["s:ebs", "A opção dá armazenamento de blocos, distinto de montagem NFS gerenciada compartilhada."],
    B: ["s:efs", "A opção oferece armazenamento primário em arquivos, com caminho comum às instâncias."],
    C: ["fora-da-fatia", "A opção é uma família de integração híbrida, fora do trio escolhido."],
    D: ["s:s3", "A opção remete ao repositório de objetos. A premissa exige que o armazenamento primário seja em arquivos e sem bucket."],
  }],
  ["clf-c02-hard-02-v1", "clf-c02-hard-02-v1", 30, {
    A: ["contextual", "A opção descreve uma classe de objetos. O vínculo amplo de S3 apagaria a distinção que o item pede."],
    B: ["contextual", "A opção descreve outra classe do mesmo serviço, sem conceito de acesso diferente."],
    C: ["contextual", "A opção trata de classe com restauração, fora do contraste por tipo de armazenamento."],
    D: ["contextual", "A opção trata de classe em uma zona, fora do contraste por tipo de armazenamento."],
  }],
];

const rows = clfConfusionChoiceReview.flatMap(([examId, bankVersion, questionId, decisions]) => {
  const applicable = Object.entries(decisions).filter(([, [ref]]) => /^[sf]:/.test(ref));
  if (applicable.length < 2) return [];
  const options = Object.fromEntries(applicable.map(([id, [ref]]) => [id, ref]));
  return [{ examId, bankVersion, questionId, options }];
});

const contrasts = [
  ["s:sns", "s:sqs", "c:mensageria-e-eventos"],
  ["s:sns", "s:eventbridge", "c:mensageria-e-eventos"],
  ["s:sqs", "s:eventbridge", "c:mensageria-e-eventos"],
  ["s:cloudwatch", "s:cloudtrail", "c:cloudwatch-cloudtrail-config-x-ray"],
  ["s:cloudwatch", "s:config", "c:cloudwatch-cloudtrail-config-x-ray"],
  ["s:cloudtrail", "s:config", "c:cloudwatch-cloudtrail-config-x-ray"],
  ["s:macie", "s:guardduty", "c:guardduty-inspector-macie-security-hub"],
  ["s:macie", "s:inspector", "c:guardduty-inspector-macie-security-hub"],
  ["s:guardduty", "s:inspector", "c:guardduty-inspector-macie-security-hub"],
  ["s:s3", "s:efs", "c:armazenamento-aws"],
  ["s:s3", "s:ebs", "c:armazenamento-aws"],
  ["s:efs", "s:ebs", "c:armazenamento-aws"],
].map(([chosenRef, correctRef, contrastRef]) => ({ chosenRef, correctRef, contrastRef }));

export const clfConfusionChoiceMap = {
  certificationId: "clf-c02",
  version: 1,
  rows,
  contrasts,
};
