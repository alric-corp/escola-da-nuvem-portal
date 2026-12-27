import { challengeSummary } from "./catalog.js";

const requirements = {
  R1: { label: "R1", text: "O mesmo pedido chega aos três consumidores: estoque, e-mail de confirmação e nota fiscal." },
  R2: { label: "R2", text: "O produtor publica cada pedido uma vez e segue, sem chamar cada consumidor ou esperar sua resposta." },
  R3: { label: "R3", text: "Um quarto consumidor entra sem mudar o código do produtor e sem um fluxo central de etapas." },
  R4: { label: "R4", text: "Se o estoque ficar indisponível por até três dias, os pedidos ficam em uma fila. O próprio estoque retira as mensagens quando voltar, no seu ritmo." },
  R5: { label: "R5", text: "O código do estoque roda sem servidores para a equipe administrar." },
};

const options = [
  ["sns", "Amazon SNS"], ["sqs", "Amazon SQS"], ["eventbridge", "Amazon EventBridge"],
  ["step-functions", "AWS Step Functions"], ["lambda", "AWS Lambda"], ["ec2", "Amazon EC2"], ["api-gateway", "Amazon API Gateway"],
].map(([id, name]) => ({ id, name, icon: ["services", id] }));

const slots = [
  {
    id: "distribuicao", title: "Distribuição de eventos",
    description: "Entrega uma cópia de cada pedido a cada consumidor.", requirements: ["R1", "R2", "R3"],
    assessments: {
      sns: { fails: [], explanation: "O produtor publica no tópico. O SNS envia uma cópia aos assinantes e a equipe pode adicionar outra assinatura sem mudar o produtor." },
      sqs: { fails: ["R1", "R3"], explanation: "O produtor pode enviar uma vez à fila. Os consumidores da mesma fila disputam as mensagens. Para o mesmo pedido chegar a três consumidores independentes, é preciso distribuir cópias antes das filas." },
      eventbridge: { fails: [], explanation: "O produtor publica no barramento. Uma regra reconhece o pedido e envia uma cópia aos destinos. É possível incluir outro destino ou regra sem mudar o produtor." },
      "step-functions": { fails: ["R3"], explanation: "Uma máquina de estados pode receber o pedido e coordenar o repasse a cada consumidor. Incluir outro consumidor exige alterar esse fluxo central." },
      lambda: { fails: ["R3"], explanation: "Uma função pode ser chamada de forma assíncrona e repassar o pedido. No cenário, incluir outro consumidor exige mudar o código central que faz o repasse." },
      ec2: { fails: ["R3"], explanation: "Um aplicativo no servidor pode aceitar o pedido e repassá-lo de forma assíncrona. No cenário, incluir outro consumidor exige mudar a lógica central desse aplicativo." },
      "api-gateway": { fails: ["R1", "R2", "R3"], explanation: "O API Gateway recebe uma requisição e a encaminha para a integração daquela rota. O produtor chama uma API e recebe sua resposta. Distribuir cópias e conectar novos consumidores exigiria uma outra peça de distribuição." },
    },
  },
  {
    id: "fila", title: "Retenção em fila",
    description: "Guarda os pedidos do estoque até ele retirar.", requirements: ["R4"],
    assessments: {
      sqs: { fails: [], explanation: "O estoque retira mensagens no próprio ritmo. A fila as mantém até a exclusão ou o fim da retenção, que é de quatro dias por padrão e pode variar de um minuto a 14 dias." },
      sns: { fails: ["R4"], explanation: "O SNS envia aos assinantes. Para destinos gerenciados pela AWS, como SQS e Lambda, pode tentar reenviar por até 23 dias. Uma fila de mensagens não entregues pode guardar falhas de entrega. A fila de trabalho que o estoque consulta é outro papel." },
      eventbridge: { fails: ["R4"], explanation: "O EventBridge envia aos destinos e, por padrão, tenta entregar por até 24 horas e 185 tentativas. Pode encaminhar falhas a uma fila de mensagens não entregues. Também pode arquivar e reproduzir eventos. O estoque precisa de uma fila de trabalho que possa consultar no seu ritmo." },
    },
    wrongRole: "Esse serviço não oferece uma fila de trabalho da qual o estoque possa retirar pedidos.",
  },
  {
    id: "processamento", title: "Processamento",
    description: "Executa o código que atualiza o estoque.", requirements: ["R5"],
    assessments: {
      lambda: { fails: [], explanation: "O Lambda consulta a fila com um mapeamento de origem de eventos, chama a função com lotes de mensagens e exclui as mensagens processadas com sucesso. A equipe mantém o código e a AWS administra os servidores." },
      ec2: { fails: ["R5"], explanation: "Um aplicativo no EC2 pode consumir a fila e atualizar o estoque. A equipe precisa administrar instâncias e o sistema operacional." },
    },
    wrongRole: "Esse serviço, sozinho, não executa o código que atualiza o estoque.",
  },
];

export const applicationIntegration = {
  ...challengeSummary("clf-integracao-aplicacoes"),
  factsCheckedAt: "2026-12-05",
  taskDescription: "Identificar serviços AWS das demais categorias em escopo",
  scenario: "Cada compra na loja virtual fictícia gera um pedido. O serviço de pedidos publica o evento para três consumidores. Os sistemas de e-mail e nota fiscal já estão ligados à distribuição. Complete o caminho que leva o pedido até a atualização do estoque.",
  assumptions: [
    ["Escopo da montagem", "Use um serviço por posição. Para um orquestrador ou código próprio na distribuição, considere o repasse definido no fluxo ou no código central desse componente. Os sistemas de e-mail e nota fiscal já têm seus próprios destinos integrados."],
  ],
  scenarioRequirements: ["R1", "R2", "R3", "R4", "R5"],
  layout: {
    kind: "diagram", pieceUse: "single", title: "Monte o caminho do pedido", diagramLabel: "Fluxo do pedido", paletteTitle: "Serviços AWS",
    paletteOrder: ["step-functions", "sqs", "api-gateway", "eventbridge", "ec2", "sns", "lambda"],
    steps: [
      { title: "Serviço de pedidos", description: "Publica cada pedido" },
      { slot: "distribuicao", branches: [{ title: "E-mail de confirmação" }, { title: "Nota fiscal" }] },
      { slot: "fila" },
      { slot: "processamento" },
    ],
  },
  options, slots, requirements,
  hints: [
    "Procure três capacidades diferentes: entregar cópias, guardar pedidos pendentes e executar o código do estoque.",
    "Uma mensagem pode chegar a vários destinos. A fila do estoque recebe sua própria cópia e a mantém até que o estoque a processe.",
  ],
  explanations: [
    ["Da entrega ao consumo", "O SNS e o EventBridge enviam aos destinos e podem fazer novas tentativas de entrega. Uma fila de mensagens não entregues (DLQ) configurada na distribuição recebe falhas de entrega. A fila de trabalho do estoque guarda os pedidos que chegaram. O estoque consulta essa fila e confirma o processamento para que as mensagens sejam excluídas."],
  ],
  advanced: {
    title: "Como as duas soluções são configuradas (opcional)",
    items: [
      ["Amazon SNS → Amazon SQS → AWS Lambda", "Use um tópico SNS padrão com uma assinatura pelo protocolo Amazon SQS para a fila do estoque. A política da fila concede sqs:SendMessage ao serviço SNS e restringe aws:SourceArn ao ARN do tópico. Os sistemas de e-mail e nota fiscal usam outras assinaturas."],
      ["Amazon EventBridge → Amazon SQS → AWS Lambda", "Use um barramento padrão ou personalizado e uma regra que reconheça os pedidos. Os destinos da regra incluem a fila e os sistemas de e-mail e de nota fiscal. Cada regra tem até cinco destinos, uma cota fixa. Na política da fila, conceda sqs:SendMessage ao serviço EventBridge e restrinja aws:SourceArn ao ARN da regra."],
      ["Retenção, consumo e duplicatas", "Configure pelo menos três dias de retenção na fila. O padrão de quatro dias atende ao exercício. Configure o mapeamento de origem de eventos do Lambda com permissões da AWSLambdaSQSQueueExecutionRole. A AWS recomenda tempo de visibilidade de pelo menos seis vezes o tempo limite da função, mais a janela de lote, se usada. O processamento é pelo menos uma vez. Escreva a função de forma idempotente para que uma duplicata não repita a atualização."],
      ["Criptografia da fila", "O SSE-SQS usa chaves gerenciadas pelo SQS. O SSE-KMS usa chaves no AWS KMS. Para a fila com SSE-KMS, a função que consome as mensagens precisa de kms:Decrypt na chave correspondente. Verifique também as permissões de uso da chave para o serviço que publica na fila."],
      ["Duas etapas em que uma fila de falhas pode ser usada", "A DLQ de entrega recebe mensagens que o SNS ou o EventBridge não conseguiu enviar ao destino. Uma DLQ configurada no SQS pode receber mensagens que chegaram à fila do estoque, mas excederam o limite de recebimentos sem processamento bem-sucedido."],
    ],
  },
  references: [
    ["Guia CLF-C02 · domínio 3", "https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain3.html"],
    ["Assinar um tópico SNS com uma fila SQS", "https://docs.aws.amazon.com/sns/latest/dg/subscribe-sqs-queue-to-sns-topic.html"],
    ["Retentativas de entrega do SNS", "https://docs.aws.amazon.com/sns/latest/dg/sns-message-delivery-retries.html"],
    ["Políticas de destino do EventBridge", "https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-use-resource-based.html"],
    ["Retentativas do EventBridge", "https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-rule-retry-policy.html"],
    ["Cotas do EventBridge", "https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-quota.html"],
    ["Arquivo e reprodução de eventos", "https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-archive.html"],
    ["Retenção de mensagens do SQS", "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/quotas-messages.html"],
    ["Tempo de visibilidade do SQS", "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html"],
    ["Criptografia em repouso no SQS", "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-server-side-encryption.html"],
    ["Integração Lambda e SQS", "https://docs.aws.amazon.com/lambda/latest/dg/with-sqs.html"],
    ["Configuração do mapeamento Lambda e SQS", "https://docs.aws.amazon.com/lambda/latest/dg/services-sqs-configure.html"],
  ],
};
