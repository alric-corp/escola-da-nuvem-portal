import { wellArchitectedWaveBFlows as flows } from "./well-architected-wave-b-flows.js";

export const wellArchitectedWaveBScenarios = [
  {
    id: "B01", wave: "B", reviewedAt: "2026-12-29",
    title: "Manuais públicos e agenda privada",
    requirement: "Uma rede de oficinas mede o tempo para abrir seus manuais em duas áreas geográficas. Hoje, 95% das aberturas levam até 950 ms (p95). A meta é chegar a 300 ms ou menos em cada área.",
    premises: [
      "Cada versão do manual tem seu próprio endereço. As respostas da agenda privada não podem ficar em cache compartilhado. O banco da agenda deve permanecer na Região aprovada.",
      "Um cache guarda cópias para atender a pedidos repetidos.",
    ],
    beforeArchitecture: flows.B01.before,
    options: [
      {
        id: "A", label: "Usar no CloudFront um cache por endereço para todas as rotas",
        feedback: "Duas pessoas podem consultar o mesmo endereço da agenda e ter compromissos diferentes. A segunda poderia receber a resposta da primeira.",
      },
      {
        id: "B", label: "Separar as rotas e usar o cache do CloudFront só para os manuais",
        feedback: "Uma cópia válida perto do leitor evita a viagem até a origem. A agenda segue para o serviço regional, que autentica cada consulta.",
      },
      {
        id: "C", label: "Replicar a aplicação e o banco da agenda em outra Região AWS",
        feedback: "Aproximar a aplicação pode reduzir a espera. A réplica, porém, levaria dados da agenda para fora da Região autorizada.",
      },
    ],
    accepted: ["B"],
    primaryPillars: ["eficiencia-de-desempenho"],
    principles: ["PERF2", "PERF5"],
    applications: {
      PERF2: "O CloudFront aproxima os manuais de quem os consulta.",
      PERF5: "Um arquivo público versionado admite reúso. A resposta personalizada exige outro tratamento.",
    },
    secondaryEffects: "Eficiência de desempenho é o foco porque a meta mede a espera do leitor. Reduzir pedidos à origem também pode mudar o custo. A disponibilidade precisaria ser avaliada pela proporção de pedidos atendidos.",
    tradeoff: "No primeiro acesso a uma versão, o CloudFront pode precisar buscar o arquivo na origem. Uma média global baixa pode esconder demora em uma das áreas.",
    afterArchitecture: flows.B01.after,
    relatedRefs: ["s:cloudfront", "s:s3", "f:well-architected"],
    sources: [
      { label: "Entrega pelo CloudFront", url: "https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/HowCloudFrontWorks.html" },
      { label: "Políticas de cache", url: "https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/using-managed-cache-policies.html" },
    ],
  },
  {
    id: "B02", wave: "B", reviewedAt: "2026-12-29",
    title: "Miniaturas e vídeos de um estúdio",
    requirement: "Mesmo nos picos, o estúdio precisa publicar 95% das miniaturas em até 3 segundos (p95), incluindo a espera na fila. Cada vídeo exige 2 horas contínuas de processamento e deve ficar pronto até a manhã seguinte.",
    premises: [
      "Com a maior frota autorizada e uma fila única, o p95 das miniaturas foi de 7 segundos. O piloto usa filas padrão do Amazon SQS e arquivos de tamanhos conhecidos.",
      "No piloto, uma função de evento do Lambda pode executar por até 30 minutos sob demanda. Uma tarefa em contêiner no ECS com Fargate pode durar horas.",
    ],
    beforeArchitecture: flows.B02.before,
    options: [
      {
        id: "A", label: "Separar as filas, com Lambda para miniaturas e ECS em Fargate para vídeos",
        feedback: "O piloto pode ajustar a capacidade de cada fila. A miniatura deixa de esperar pelos vídeos e cada tarefa em Fargate pode processar um vídeo inteiro.",
      },
      {
        id: "B", label: "Separar as filas e usar uma única execução do Lambda para cada arquivo",
        feedback: "As filas isolam as esperas, mas 2 horas excedem o limite por execução da função de evento com SQS. São até 30 minutos sob demanda ou 90 minutos no Lambda Managed Instances.",
      },
      {
        id: "C", label: "Manter a fila única e ampliar a frota EC2 até o limite autorizado",
        feedback: "Mesmo no limite, o teste registrou 7 segundos. Os vídeos ocupam trabalhadores que poderiam atender às miniaturas, enquanto fora dos picos há risco de ociosidade.",
      },
    ],
    accepted: ["A"],
    primaryPillars: ["eficiencia-de-desempenho"],
    principles: ["PERF1", "PERF3", "PERF6", "OP7"],
    applications: {
      PERF1: "O piloto compara serviços gerenciados adequados a durações distintas.",
      PERF3: "Quando chegam mais fotos, só a etapa de miniaturas precisa crescer.",
      PERF6: "Filas distintas absorvem picos. Limitar as execuções simultâneas protege a etapa seguinte.",
      OP7: "A equipe pode comparar as horas de manutenção dos servidores antes e depois da mudança.",
    },
    secondaryEffects: "Eficiência de desempenho orienta a escolha pelos prazos. A escalabilidade permite acompanhar a demanda. Menos trabalho para manter servidores favorece Excelência operacional.",
    tradeoff: "Mais tarefas simultâneas podem elevar o gasto. Teste o tempo de inicialização, inclusive na primeira execução, e ajuste por quanto tempo a fila oculta cada mensagem em processamento.",
    afterArchitecture: flows.B02.after,
    relatedRefs: ["s:lambda", "s:fargate", "s:sqs", "c:computacao-elastica", "f:integracao-e-eventos", "f:well-architected"],
    sources: [
      { label: "Duração no Lambda", url: "https://docs.aws.amazon.com/lambda/latest/dg/configuration-timeout.html" },
      { label: "Lambda e SQS", url: "https://docs.aws.amazon.com/lambda/latest/dg/with-sqs.html" },
      { label: "ECS em Fargate", url: "https://docs.aws.amazon.com/AmazonECS/latest/developerguide/AWS_Fargate.html" },
    ],
  },
  {
    id: "B03", wave: "B", reviewedAt: "2026-12-29",
    title: "O laboratório de segunda a sexta",
    requirement: "A escola quer gastar o mínimo por semana com seu laboratório de testes. Ele precisa estar pronto das 8h às 18h nos cinco dias úteis e preservar os exercícios no volume EBS.",
    premises: [
      "No exemplo, 168 horas de computação custam 168 unidades. A melhor oferta para uso contínuo custa 125. O armazenamento custa mais 30 por semana em ambos os casos.",
      "As partidas diárias somam 2 horas extras por semana. Encerrar a instância exclui o volume raiz deste laboratório. Não há compromisso pré-pago nem IPv4 público.",
    ],
    beforeArchitecture: flows.B03.before,
    options: [
      {
        id: "A", label: "Encerrar a instância EC2 a cada noite e recriá-la pela manhã",
        feedback: "Encerrar (terminate) excluiria o volume raiz conforme a configuração do laboratório. Os exercícios seriam perdidos.",
      },
      {
        id: "B", label: "Agendar a parada da EC2 às 18h e iniciá-la antes das 8h",
        feedback: "A parada (stop) conserva o volume. Com 50 horas de uso e 2 de partida, a computação custa 52 unidades. O EBS continua custando 30. O total estimado cai de 198 para 82.",
      },
      {
        id: "C", label: "Manter a instância EC2 ligada com o desconto por uso contínuo",
        feedback: "Com o desconto, são 125 de computação e 30 de armazenamento. O total de 155 ainda inclui muitas horas sem alunos.",
      },
    ],
    accepted: ["B"],
    primaryPillars: ["otimizacao-de-custos"],
    principles: ["CUS2", "CUS4"],
    applications: {
      CUS2: "A escola paga pelas horas de computação necessárias para preparar e usar o laboratório.",
      CUS4: "O agendamento automatiza a rotina e reduz o risco de esquecer uma máquina ligada.",
    },
    secondaryEffects: "Otimização de custos compara a despesa semanal de opções que preservam os exercícios e atendem ao horário. Menos horas ligadas indicam menor uso de computação. Estimar emissões exige dados adicionais.",
    tradeoff: "Os valores são ilustrativos e cobrem EC2 e EBS. Antes de adotar o horário, inclua custos de automação, rede e eventuais compromissos na comparação.",
    afterArchitecture: flows.B03.after,
    relatedRefs: ["s:ec2", "s:ebs", "f:economia-da-nuvem", "f:well-architected"],
    sources: [
      { label: "Parada de recursos ociosos", url: "https://docs.aws.amazon.com/cost-management/latest/userguide/coh-stop-idle-resources.html" },
      { label: "Encerramento da EC2", url: "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/how-ec2-instance-termination-works.html" },
    ],
  },
  {
    id: "B04", wave: "B", reviewedAt: "2026-12-29",
    title: "Duas equipes e uma fatura",
    requirement: "Uma editora quer conferir o total da fatura e comparar, por equipe, o gasto a cada mil documentos validados no mês. Algumas validações exigem várias tentativas.",
    premises: [
      "Cada documento tem equipe e identificador conhecidos. A aplicação mede o tempo de processamento por equipe, inclusive nas repetições. Uma tag é uma etiqueta aplicada a um recurso.",
    ],
    beforeArchitecture: flows.B04.before,
    options: [
      {
        id: "A", label: "Usar tags nos recursos exclusivos e dividir o gasto comum pelo uso medido",
        feedback: "Ative as tags de alocação de custos. Atribua a cada equipe a fração do gasto comum correspondente à sua parcela do tempo de processamento, incluindo novas tentativas.",
      },
      {
        id: "B", label: "Marcar o cluster do ECS com a tag da equipe que opera o serviço",
        feedback: "A etiqueta identifica o responsável pelo conjunto de recursos. A tag do cluster não se propaga às tarefas nem distingue o consumo das equipes.",
      },
      {
        id: "C", label: "Dividir a fatura igualmente e contar cada chamada como uma entrega",
        feedback: "Equipes com usos distintos pagariam o mesmo. Repetir uma tentativa inflaria o número de entregas e poderia dar a impressão de que validar documentos ficou mais barato.",
      },
    ],
    accepted: ["A"],
    primaryPillars: ["otimizacao-de-custos"],
    principles: ["CUS1", "CUS3", "CUS5"],
    applications: {
      CUS1: "As equipes e o financeiro conferem os valores todo mês e investigam gastos sem atribuição.",
      CUS3: "Cada documento aprovado entra uma vez na contagem, mesmo quando exige várias tentativas.",
      CUS5: "Tags distinguem o uso exclusivo. O tempo medido permite ratear o processamento comum.",
    },
    secondaryEffects: "Otimização de custos relaciona o dinheiro gasto à entrega útil. Para investigar Sustentabilidade, a editora poderia acompanhar também os recursos consumidos por mil documentos.",
    tradeoff: "A editora usa o tempo como critério de rateio. Se as tarefas usarem quantidades muito diferentes de memória ou processamento, a equipe deve rever esse critério.",
    afterArchitecture: flows.B04.after,
    relatedRefs: ["s:ecs", "s:cost-and-usage-reports", "c:ferramentas-de-custos", "f:economia-da-nuvem", "f:well-architected"],
    sources: [
      { label: "Tags de alocação", url: "https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/cost-alloc-tags.html" },
      { label: "Tags no ECS", url: "https://docs.aws.amazon.com/AmazonECS/latest/developerguide/ecs-using-tags.html" },
      { label: "Custos compartilhados", url: "https://docs.aws.amazon.com/cur/latest/userguide/split-cost-allocation-data.html" },
    ],
  },
  {
    id: "B05", wave: "B", reviewedAt: "2026-12-29",
    title: "Comprovantes recém-publicados",
    requirement: "Uma gráfica precisa confirmar a existência, o tamanho e a versão de cada PDF assim que é publicado. A meta é reduzir em pelo menos 95% a média de bytes transferidos por consulta entre o Lambda e o S3.",
    premises: [
      "A tela mostra apenas os dados do arquivo. No piloto, o PDF ocupa em média 3 MiB. Seus metadados, como tamanho e versão, ocupam até 8 KiB, menos de 1% dessa média.",
      "Comprimir os PDFs reduziu a transferência em 12%. A comparação usa os mesmos arquivos e permissões.",
    ],
    beforeArchitecture: flows.B05.before,
    options: [
      {
        id: "A", label: "Comprimir o PDF antes de transferi-lo para a função",
        feedback: "O piloto ficou em 12%, abaixo da meta de 95%. A função ainda receberia o conteúdo completo sem precisar exibi-lo.",
      },
      {
        id: "B", label: "Consultar os arquivos registrados no inventário diário do S3",
        feedback: "O relatório evita buscas individuais, mas pode omitir um PDF publicado desde a última atualização.",
      },
      {
        id: "C", label: "Solicitar os metadados ao S3 pela chave e versão do PDF",
        feedback: "A consulta HeadObject devolve os metadados sem o corpo do PDF. Com os tamanhos do piloto, a resposta cabe na meta e pode refletir a publicação recente.",
      },
    ],
    accepted: ["C"],
    primaryPillars: ["sustentabilidade"],
    principles: ["SUS1", "SUS3", "SUS5"],
    applications: {
      SUS1: "Os bytes por consulta permitem comparar o mesmo trabalho antes e depois.",
      SUS3: "A função evita receber e descartar o conteúdo de cada PDF.",
      SUS5: "Ler os metadados basta para a pergunta da gráfica.",
    },
    secondaryEffects: "Sustentabilidade orienta a redução do tráfego desnecessário por verificação. A consulta pode ficar mais rápida. Tempo, gasto, processamento e emissões exigem medições próprias.",
    tradeoff: "Um erro 403 de acesso negado não prova que o arquivo está ausente. Se a gráfica precisar verificar o conteúdo do documento, os metadados serão insuficientes.",
    afterArchitecture: flows.B05.after,
    relatedRefs: ["s:s3", "s:lambda", "f:well-architected"],
    sources: [
      { label: "HeadObject no S3", url: "https://docs.aws.amazon.com/AmazonS3/latest/API/API_HeadObject.html" },
      { label: "Inventário do S3", url: "https://docs.aws.amazon.com/AmazonS3/latest/userguide/storage-inventory.html" },
    ],
  },
  {
    id: "B06", wave: "B", reviewedAt: "2026-12-29",
    title: "Arquivos de trabalho e resultados finais",
    requirement: "Um estúdio precisa eliminar arquivos intermediários após 30 dias e manter os resultados finais pelo prazo obrigatório. Quer reduzir o armazenamento em GB-dia e as cópias de intermediários sem perder o histórico de cada lote.",
    premises: [
      "Um GB-dia representa 1 GB armazenado por um dia. Um prefixo é o início do nome de um objeto no Amazon S3. Só os resultados finais exigem uma réplica.",
    ],
    beforeArchitecture: flows.B06.before,
    options: [
      {
        id: "A", label: "Separar os prefixos e expirar apenas intermediários elegíveis",
        feedback: "A regra de 30 dias pode atingir só os arquivos de trabalho. Restrinja as novas réplicas aos resultados finais e preserve o registro de cada lote.",
      },
      {
        id: "B", label: "Manter os arquivos indefinidamente em uma classe mais barata",
        feedback: "A tarifa pode cair e a recuperação pode demorar mais. Os intermediários continuam ocupando espaço tanto na origem quanto na réplica.",
      },
      {
        id: "C", label: "Aplicar a expiração de 30 dias a todo o conteúdo do bucket",
        feedback: "A regra alcançaria também as entregas finais e poderia torná-las indisponíveis durante a retenção obrigatória.",
      },
    ],
    accepted: ["A"],
    primaryPillars: ["sustentabilidade"],
    principles: ["SUS2", "SUS6"],
    applications: {
      SUS2: "Acompanhe o espaço e os bytes transferidos por resultado válido à medida que o estúdio cresce.",
      SUS6: "O estúdio limita as cópias e define prazos diferentes conforme a finalidade de cada arquivo.",
    },
    secondaryEffects: "Sustentabilidade orienta a redução de dados guardados e movimentados por entrega. A fatura também pode mudar. Uma tarifa menor, por si só, não demonstra redução de emissões.",
    tradeoff: "A expiração pode levar tempo e só marcar a exclusão em um bucket com versões. Defina regras também para versões anteriores e réplicas existentes. Confira antes as retenções protegidas.",
    afterArchitecture: flows.B06.after,
    relatedRefs: ["s:s3", "f:classes-do-s3", "f:well-architected"],
    sources: [
      { label: "Ciclo de vida no S3", url: "https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lifecycle-mgmt.html" },
      { label: "Expiração e versões", url: "https://docs.aws.amazon.com/AmazonS3/latest/userguide/lifecycle-expire-general-considerations.html" },
      { label: "Replicação no S3", url: "https://docs.aws.amazon.com/AmazonS3/latest/userguide/replication-what-is-isnot-replicated.html" },
    ],
  },
];
