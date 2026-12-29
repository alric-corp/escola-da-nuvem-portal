const segment = (caption, nodes, steps) => ({
  caption, summary: nodes.map(({ label }) => label).join(" → "), nodes, steps,
});

export const wellArchitectedWaveBFlows = {
  B01: {
    before: segment("Pedidos das duas áreas", [
      { label: "Navegador", visual: "system:pictogram/browser" },
      { label: "Serviço regional", visual: "system:pictogram/app" },
      { label: "Manual ou agenda", visual: "data:pictogram/document" },
    ], [
      "Cada abertura de manual chega ao serviço na Região aprovada. O serviço busca a versão solicitada no Amazon S3.",
      "Para a agenda, o mesmo serviço autentica o usuário e consulta o banco regional.",
    ]),
    after: {
      ...segment("Pedido de manual público", [
        { label: "Navegador", visual: "system:pictogram/browser" },
        { label: "Cache do CloudFront", visual: "service:services/cloudfront" },
        { label: "S3 se faltar a versão", visual: "service:services/s3" },
      ], [
        "O CloudFront entrega a cópia válida na borda, perto do leitor. Se faltar a versão, busca o manual na origem e guarda uma cópia.",
      ]),
      continuations: [segment("Consulta à agenda privada", [
        { label: "Navegador", visual: "system:pictogram/browser" },
        { label: "CloudFront sem cache", visual: "service:services/cloudfront" },
        { label: "Serviço regional", visual: "system:pictogram/app" },
        { label: "Banco regional", visual: "data:pictogram/data" },
      ], [
        "Na rota da agenda, o CloudFront encaminha as credenciais ao serviço. Cada consulta autorizada segue para o banco na Região aprovada.",
      ])],
      verification: "Confira se o p95 geral dos manuais fica em até 300 ms em cada área. Separe acertos e falhas de cache e conte as buscas na origem. Teste a agenda com dois usuários distintos.",
    },
  },
  B02: {
    before: segment("Processamento de mídia", [
      { label: "Pedidos de mídia", visual: "data:pictogram/image" },
      { label: "Fila SQS única", visual: "service:services/sqs" },
      { label: "Frota EC2 fixa", visual: "service:services/ec2" },
    ], [
      "Os mesmos servidores recebem pedidos de miniaturas e de vídeos. Uma miniatura pode esperar enquanto todos processam vídeos.",
    ]),
    after: {
      ...segment("Processamento de fotos", [
        { label: "Referência da foto", visual: "data:pictogram/image" },
        { label: "Fila SQS de fotos", visual: "service:services/sqs" },
        { label: "AWS Lambda", visual: "service:services/lambda" },
        { label: "Miniatura publicada", visual: "result:pictogram/image" },
      ], [
        "O Lambda lê a fila de fotos em lotes de uma mensagem. Cada execução gera uma miniatura.",
      ]),
      continuations: [segment("Processamento de vídeos", [
        { label: "Referência do vídeo", visual: "data:pictogram/package" },
        { label: "Fila SQS de vídeos", visual: "service:services/sqs" },
        { label: "ECS em Fargate", visual: "service:services/fargate" },
        { label: "Vídeo finalizado", visual: "result:pictogram/result" },
      ], [
        "Uma tarefa do ECS em Fargate lê um pedido da fila longa, processa o vídeo por 2 horas e confirma a mensagem após salvar o resultado.",
      ])],
      verification: "Reproduza o pico. Meça fila e execução juntas para conferir o p95 de até 3 segundos das miniaturas. Confira se todos os vídeos ficam prontos até a manhã seguinte.",
    },
  },
  B03: {
    before: segment("Semana de testes", [
      { label: "Semana inteira", visual: "event:pictogram/clock" },
      { label: "EC2 ligada por 168 h", visual: "service:services/ec2" },
      { label: "Exercícios no EBS", visual: "service:services/ebs" },
    ], [
      "A instância sob demanda fica ligada até no fim de semana. O volume raiz EBS armazena os exercícios entre as aulas.",
    ]),
    after: {
      ...segment("Rotina dos dias úteis", [
        { label: "Agendamento", visual: "event:pictogram/clock" },
        { label: "Início da EC2", visual: "service:services/ec2" },
        { label: "Leitura do EBS", visual: "service:services/ebs" },
        { label: "Teste antes das 8h", visual: "action:pictogram/search" },
      ], [
        "O agendamento inicia a instância com antecedência. A equipe testa o acesso aos exercícios antes das 8h.",
        "Às 18h a automação para a instância. Os dados permanecem no volume EBS, que segue cobrado.",
      ]),
      verification: "Confira a prontidão às 8h e os exercícios da véspera. Na fatura, procure as 52 horas de computação previstas e separe os custos residuais, incluindo o armazenamento.",
    },
  },
  B04: {
    before: segment("Validação de documentos", [
      { label: "Duas filas SQS", visual: "service:services/sqs" },
      { label: "ECS compartilhado", visual: "service:services/ecs" },
      { label: "Documentos validados", visual: "result:pictogram/document" },
    ], [
      "Cada equipe envia documentos por sua fila. O serviço processa ambas. A fatura agrega gastos sem identificar a equipe de cada tarefa.",
    ]),
    after: {
      ...segment("Acompanhamento mensal por equipe", [
        { label: "Relatório de custos", visual: "service:services/cost-and-usage-reports" },
        { label: "Tags e tempo no ECS", visual: "action:pictogram/tag" },
        { label: "Conferência da fatura", visual: "action:pictogram/billing" },
        { label: "Custo por mil válidos", visual: "result:pictogram/metric" },
      ], [
        "A editora cruza o relatório com o tempo registrado pela aplicação. Separa gastos exclusivos por tag e divide o gasto comum pelo uso.",
        "Para cada equipe, soma os custos diretos e a parcela comum, divide pelos documentos únicos aprovados e multiplica por mil.",
      ]),
      verification: "Confira se gastos diretos, rateados e sem atribuição somam o total faturado. Repita um documento e confira que o tempo aumenta e a entrega continua contando uma vez.",
    },
  },
  B05: {
    before: segment("Conferência de uma publicação", [
      { label: "Tela da gráfica", visual: "system:pictogram/browser" },
      { label: "AWS Lambda", visual: "service:services/lambda" },
      { label: "PDF no S3", visual: "service:services/s3" },
      { label: "PDF na função", visual: "service:services/lambda" },
    ], [
      "A tela envia a chave e a versão à função. O Lambda solicita o arquivo inteiro ao S3 com GetObject e descarta o conteúdo depois de ler os dados do arquivo.",
    ]),
    after: {
      ...segment("Conferência com resposta curta", [
        { label: "Tela da gráfica", visual: "system:pictogram/browser" },
        { label: "AWS Lambda", visual: "service:services/lambda" },
        { label: "PDF no S3", visual: "service:services/s3" },
        { label: "Metadados na função", visual: "service:services/lambda" },
      ], [
        "Com a mesma chave e versão, a função solicita apenas os metadados com HeadObject. O S3 responde sem transferir o PDF.",
      ]),
      verification: "Repita as consultas com as mesmas permissões. Compare os resultados, inclusive erros, e confirme a queda de pelo menos 95% na média de bytes por verificação.",
    },
  },
  B06: {
    before: segment("Destino dos lotes", [
      { label: "Lote do estúdio", visual: "data:pictogram/package" },
      { label: "Área comum no S3", visual: "service:services/s3" },
      { label: "Réplica de tudo", visual: "resource:resources/s3-bucket" },
    ], [
      "Cada lote gera arquivos de trabalho e resultados finais no mesmo caminho. O S3 replica ambos, inclusive arquivos sem uso após 30 dias.",
    ]),
    after: {
      ...segment("Do arquivo temporário ao resultado", [
        { label: "Intermediários no S3", visual: "resource:resources/s3-bucket" },
        { label: "Processamento", visual: "action:pictogram/process" },
        { label: "Área final no S3", visual: "resource:resources/s3-bucket" },
        { label: "Réplica dos finais", visual: "resource:resources/s3-bucket" },
      ], [
        "Cada lote mantém um registro. A equipe processa os intermediários perto da origem quando as regras de localização e disponibilidade permitem.",
        "O ciclo de vida expira os intermediários elegíveis após 30 dias. O prefixo final tem retenção própria e só ele gera novas réplicas.",
      ]),
      verification: "Compare GB-dia, cópias e bytes transferidos por resultado válido no mesmo período. Confira que os intermediários expiram e que cada entrega final segue acessível e vinculada ao lote.",
    },
  },
};
