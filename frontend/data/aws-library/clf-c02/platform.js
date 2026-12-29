export const platformServices = {
  analytics: [
    {
      slug: "athena",
      name: "Amazon Athena",
      aliases: ["SQL sobre S3", "consulta serverless"],
      examRelevance: "essencial",
      summary: "Executa consultas SQL sobre dados armazenados no S3.",
      whatIs: "É um serviço de consultas sem servidores para administrar. Você descreve a estrutura dos dados e executa SQL diretamente sobre os arquivos do S3.",
      useCases: ["Investigar logs de acesso de um site.", "Explorar dados de vendas antes de criar um painel."],
      analogy: "É como fazer uma busca no arquivo da empresa com um catálogo, sem precisar mudar as pastas de lugar.",
      concreteExample: "Uma equipe consulta arquivos de log no S3 para descobrir quais rotas devolveram mais erros na última hora.",
      architectureExample: {
        scenario: "Encontrar os erros mais frequentes de uma API nos logs do dia.",
        components: ["S3 com arquivos de log separados por data", "AWS Glue Data Catalog com o esquema", "Athena para a consulta SQL"],
        flow: ["A aplicação entrega os logs ao bucket de dados.", "Athena usa o esquema para ler as partições de hoje e grava o resultado em um bucket configurado."],
        result: "A equipe identifica as rotas com problemas sem provisionar um banco de dados."
      },
      commonPitfalls: ["Athena consulta os arquivos no S3. Redshift é um data warehouse gerenciado para análise.", "Em consultas cobradas por dados lidos, Parquet, partições e seleção de colunas ajudam a evitar leituras desnecessárias."],
      relatedServices: ["s3", "glue", "redshift"],
      officialLinks: [{ label: "Guia do Amazon Athena", url: "https://docs.aws.amazon.com/athena/latest/ug/what-is.html" }]
    },
    {
      slug: "emr",
      name: "Amazon EMR",
      aliases: ["Elastic MapReduce", "Apache Spark", "Apache Hadoop"],
      examRelevance: "importante",
      summary: "Processa grandes volumes de dados com ferramentas como Apache Spark.",
      whatIs: "Executa aplicações distribuídas que dividem o processamento de dados entre vários recursos. Há opções de execução em EC2, em EKS e no EMR Serverless.",
      useCases: ["Transformar um grande volume de dados em paralelo.", "Executar pipelines Spark já usados pela equipe."],
      analogy: "É uma equipe de conferentes que divide uma pilha de caixas e junta as contagens ao final.",
      concreteExample: "Uma rede varejista roda um job Spark para consolidar milhões de vendas em arquivos menores de totais semanais.",
      architectureExample: {
        scenario: "Unificar transações de várias lojas durante a madrugada.",
        components: ["S3 com os arquivos originais", "Amazon EMR com um job Spark", "S3 para os dados processados"],
        flow: ["O job divide os arquivos de entrada em tarefas paralelas.", "Spark limpa e agrega as vendas e salva os totais no S3."],
        result: "O relatório da manhã lê dados consolidados e prontos para análise."
      },
      commonPitfalls: ["Athena serve para consultas SQL pontuais. EMR executa aplicações distribuídas com frameworks como Spark.", "EMR Serverless evita administrar clusters. Em EMR sobre EC2, a equipe tem mais controle sobre a infraestrutura do cluster."],
      relatedServices: ["s3", "athena", "glue"],
      officialLinks: [{ label: "Guia do Amazon EMR", url: "https://docs.aws.amazon.com/emr/latest/ManagementGuide/emr-what-is-emr.html" }]
    },
    {
      slug: "glue",
      name: "AWS Glue",
      aliases: ["ETL", "Glue Data Catalog", "crawler"],
      examRelevance: "importante",
      summary: "Descobre, cataloga e prepara dados para análise.",
      whatIs: "É um serviço de integração de dados sem servidores para administrar. Você pode descobrir o esquema de fontes, registrar metadados no Data Catalog e executar trabalhos de extração, transformação e carga.",
      useCases: ["Limpar e converter arquivos CSV em Parquet.", "Registrar o esquema de arquivos para consultas de outras ferramentas."],
      analogy: "É a preparação de uma receita: separar ingredientes, padronizar medidas e rotular os recipientes.",
      concreteExample: "Uma empresa transforma exportações de pedidos de filiais em tabelas com os mesmos nomes de campos e formatos de data.",
      architectureExample: {
        scenario: "Preparar vendas brutas para relatórios de estoque.",
        components: ["S3 com arquivos CSV", "Glue com um job e o Data Catalog", "Athena para consultar os arquivos preparados"],
        flow: ["Glue lê os CSVs, padroniza as colunas e grava Parquet no S3.", "O esquema no Data Catalog permite que Athena consulte os arquivos tratados."],
        result: "Os relatórios reutilizam um conjunto de dados com estrutura consistente."
      },
      commonPitfalls: ["O Data Catalog armazena metadados, como esquema e localização. Neste exemplo, os dados continuam no S3.", "Glue prepara e organiza dados. Athena é a ferramenta usada para executar o SQL de análise nesse cenário."],
      relatedServices: ["s3", "athena", "emr"],
      officialLinks: [{ label: "Guia do AWS Glue", url: "https://docs.aws.amazon.com/glue/latest/dg/what-is-glue.html" }]
    },
    {
      slug: "kinesis",
      name: "Amazon Kinesis",
      aliases: ["Kinesis Data Streams", "KDS", "streaming de eventos"],
      examRelevance: "importante",
      summary: "Recebe fluxos contínuos de eventos para processamento em tempo real.",
      whatIs: "O Kinesis Data Streams recebe registros de várias aplicações e os mantém por um período configurável. Um ou mais consumidores podem ler esse fluxo de forma independente.",
      useCases: ["Processar o fluxo de cliques de um site em tempo real.", "Distribuir telemetria de dispositivos para vários sistemas de análise."],
      analogy: "Pense em uma esteira contínua que passa por várias estações, onde cada equipe lê os dados no seu próprio ritmo.",
      concreteExample: "Uma transportadora recebe milhares de posições de veículos e calcula atrasos sem esperar um arquivo de fim de dia.",
      architectureExample: {
        scenario: "Atualizar indicadores de logística a partir de eventos contínuos.",
        components: ["Serviço que publica a localização dos veículos", "Kinesis Data Streams", "Lambda para processar lotes de registros"],
        flow: ["O produtor envia eventos ao fluxo usando o veículo como chave de partição.", "Lambda lê os registros e calcula alertas de desvio de rota."],
        result: "A operação acompanha o comportamento da frota com baixa latência."
      },
      commonPitfalls: ["O fluxo permite releitura durante a retenção. Uma fila de trabalho costuma remover a mensagem quando o processamento é confirmado.", "Ordenação é relevante dentro de cada shard, não no fluxo completo."],
      relatedServices: ["lambda", "sqs", "s3"],
      officialLinks: [{ label: "Guia do Kinesis Data Streams", url: "https://docs.aws.amazon.com/streams/latest/dev/introduction.html" }]
    },
    {
      slug: "opensearch",
      name: "Amazon OpenSearch Service",
      aliases: ["OpenSearch", "Amazon Elasticsearch Service", "busca de texto"],
      examRelevance: "importante",
      summary: "Indexa documentos para buscas rápidas e análise interativa.",
      whatIs: "É um serviço gerenciado de busca e análise. Um índice organiza os campos dos documentos para localizar termos, filtrar registros e gerar agregações.",
      useCases: ["Buscar produtos por termos e filtros em um catálogo.", "Investigar logs e métricas em painéis interativos."],
      analogy: "É como um índice remissivo de livro que aponta rapidamente para as páginas que contêm o termo.",
      concreteExample: "Uma livraria oferece busca por título e autor com filtros de gênero e faixa de preço.",
      architectureExample: {
        scenario: "Criar busca rápida no catálogo de uma loja.",
        components: ["Banco com os registros oficiais dos produtos", "Processo que sincroniza documentos", "Índice no OpenSearch Service"],
        flow: ["O processo transforma produtos em documentos e atualiza o índice.", "O site pesquisa o índice e exibe os resultados por relevância."],
        result: "A loja recebe consultas rápidas sem sobrecarregar seu banco transacional."
      },
      commonPitfalls: ["O índice pode ficar atrás da fonte durante a sincronização. Use um banco adequado como fonte oficial de pedidos e pagamentos.", "OpenSearch pesquisa dados indexados. Athena normalmente lê arquivos no S3 a cada consulta."],
      relatedServices: ["athena", "kinesis", "s3"],
      officialLinks: [{ label: "Guia do Amazon OpenSearch Service", url: "https://docs.aws.amazon.com/opensearch-service/latest/developerguide/what-is.html" }]
    },
    {
      slug: "quick",
      name: "AWS Quick",
      aliases: ["Amazon Quick", "AWS Quick Sight", "Amazon QuickSight", "QuickSight", "Amazon Quick Sight", "Amazon Quick Suite"],
      examRelevance: "importante",
      summary: "Cria painéis e visualizações para analisar dados de negócio.",
      whatIs: "AWS Quick reúne ferramentas de análise e IA. Seu componente de inteligência de negócios, AWS Quick Sight, é a evolução do Amazon QuickSight e reúne conjuntos de dados, análises e painéis.",
      useCases: ["Compartilhar painéis de indicadores com equipes de negócio.", "Incorporar visualizações de dados em uma aplicação."],
      analogy: "É um painel de controle que transforma muitas planilhas em gráficos que a equipe filtra e interpreta.",
      concreteExample: "Uma gerente filtra um painel por loja e mês para comparar a receita e a quantidade de pedidos.",
      architectureExample: {
        scenario: "Entregar um painel de vendas com filtros a usuários autorizados.",
        components: ["S3 com dados de vendas", "Athena para consultar os dados", "AWS Quick Sight para o painel"],
        flow: ["A equipe conecta o Quick Sight ao Athena e define um conjunto de dados.", "O painel apresenta os totais com filtros que os usuários podem ajustar."],
        result: "A equipe usa os indicadores sem precisar escrever SQL para cada pergunta."
      },
      commonPitfalls: ["O guia lista Amazon Quick. AWS Quick é a plataforma atual e AWS Quick Sight é seu componente de BI. Amazon Quick Suite e Amazon QuickSight aparecem em materiais anteriores.", "Quick Sight apresenta dados em painéis. Athena consulta arquivos em SQL e Redshift executa análises no data warehouse."],
      relatedServices: ["athena", "redshift", "s3"],
      officialLinks: [
        { label: "Guia do AWS Quick", url: "https://docs.aws.amazon.com/quick/latest/userguide/what-is.html" },
        { label: "Anúncio de mudança de nome", url: "https://aws.amazon.com/about-aws/whats-new/2026/11/amazon-quick-aws-quick/" }
      ]
    },
    {
      slug: "redshift",
      name: "Amazon Redshift",
      aliases: ["warehouse", "OLAP", "Redshift Serverless"],
      examRelevance: "essencial",
      summary: "Centraliza grandes volumes de dados para análises SQL.",
      whatIs: "É um data warehouse gerenciado. É projetado para cruzar e agregar muita informação em consultas analíticas, usando armazenamento por colunas e processamento em paralelo.",
      useCases: ["Cruzar dados de vendas, produtos e clientes.", "Alimentar relatórios e painéis com indicadores consolidados."],
      analogy: "É o arquivo organizado para o contador cruzar anos de lançamentos, com categorias que facilitam somas e comparações.",
      concreteExample: "Uma empresa cruza bilhões de pedidos com o catálogo de produtos para analisar a margem por categoria em cada mês.",
      architectureExample: {
        scenario: "Analisar vendas históricas de vários sistemas.",
        components: ["S3 com dados preparados", "Redshift com tabelas analíticas", "AWS Quick Sight com painéis"],
        flow: ["A carga copia lotes do S3 para as tabelas do Redshift.", "Consultas SQL agregam o histórico e alimentam os painéis."],
        result: "O time consegue comparar tendências sem sobrecarregar os bancos de produção."
      },
      commonPitfalls: ["Redshift atende cargas analíticas. RDS atende bancos relacionais que registram transações do dia a dia.", "Redshift é um ambiente de data warehouse. Athena é uma opção para consultar diretamente arquivos no S3."],
      relatedServices: ["athena", "glue", "quick", "s3"],
      officialLinks: [{ label: "Guia do Amazon Redshift", url: "https://docs.aws.amazon.com/redshift/latest/mgmt/welcome.html" }]
    }
  ],
  compute: [
    {
      slug: "batch",
      name: "AWS Batch",
      aliases: ["fila de jobs", "computação em lote"],
      examRelevance: "importante",
      summary: "Organiza e executa trabalhos de computação em lote.",
      whatIs: "Você define o que cada trabalho deve executar e o envia a uma fila. AWS Batch agenda a execução de acordo com prioridades e recursos disponíveis no ambiente de computação.",
      useCases: ["Renderizar muitos arquivos de vídeo em paralelo.", "Executar simulações longas que podem esperar na fila."],
      analogy: "É uma gráfica que recebe pedidos, prioriza a fila e distribui cada lote entre as máquinas disponíveis.",
      concreteExample: "Um estúdio envia centenas de cenas para renderização e grava a saída de cada trabalho no S3.",
      architectureExample: {
        scenario: "Renderizar quadros de uma animação com tarefas independentes.",
        components: ["Fila de trabalhos do AWS Batch", "Ambiente de computação do Amazon ECS com EC2", "S3 para entrada e saída"],
        flow: ["O estúdio envia um trabalho por intervalo de quadros.", "Batch aloca capacidade e agenda os trabalhos, que leem os arquivos e gravam o resultado."],
        result: "Os trabalhos avançam em paralelo sem uma equipe distribuindo cada tarefa manualmente."
      },
      commonPitfalls: ["Batch gerencia a fila e o agendamento. Fargate é uma das opções de computação para executar contêineres.", "Lote costuma aceitar espera e duração variável. Para reagir a um evento breve, uma função Lambda pode ser suficiente."],
      relatedServices: ["ec2", "fargate", "lambda", "s3"],
      officialLinks: [{ label: "Guia do AWS Batch", url: "https://docs.aws.amazon.com/batch/latest/userguide/what-is-batch.html" }]
    },
    {
      slug: "ec2",
      name: "Amazon EC2", fullName: "Amazon Elastic Compute Cloud",
      aliases: ["Elastic Compute Cloud", "instância", "máquina virtual", "AMI", "Spot", "On-Demand", "Reserved Instances", "Savings Plans", "Instance Store"],
      examRelevance: "essencial",
      summary: "Fornece servidores virtuais configuráveis na nuvem.",
      whatIs: "Uma instância EC2 é uma máquina virtual. Você escolhe recursos como CPU e memória, parte de uma imagem de sistema e administra o sistema operacional e as aplicações.",
      useCases: ["Hospedar uma aplicação que precisa de acesso ao sistema operacional.", "Executar um processamento que requer um tipo específico de CPU, memória ou GPU."],
      analogy: "É alugar um computador já na rede do provedor e decidir quais programas instalar e como operá-lo.",
      concreteExample: "Uma empresa coloca o backend de catálogo em instâncias EC2 e guarda os dados da aplicação no RDS.",
      architectureExample: {
        title: "Exemplo da ficha — Backend de catálogo em duas zonas",
        scenario: "Manter um backend disponível mesmo com falha de uma zona.",
        components: ["Application Load Balancer", "Grupo de Auto Scaling com instâncias EC2 em duas zonas", "RDS Multi-AZ para os dados persistentes"],
        nodes: ["Usuários", "Application Load Balancer", "EC2 em duas zonas", "Amazon RDS"],
        flow: ["O ALB público recebe HTTPS em duas sub-redes públicas e encaminha HTTP às instâncias saudáveis nas sub-redes privadas neste exemplo.", "O backend roda em EC2 e consulta o endpoint primário do RDS. O grupo de Auto Scaling repõe instâncias indisponíveis."],
        result: "A aplicação pode continuar atendendo pela zona saudável. Durante um failover do RDS, o backend pode precisar restabelecer conexões."
      },
      commonPitfalls: [
        "Em EC2, você configura e atualiza o sistema convidado. Lambda executa funções em resposta a invocações e Fargate fornece capacidade gerenciada para contêineres.",
        "Sob demanda evita compromisso de longo prazo. Spot usa capacidade ociosa e pode ser interrompida.",
        "Reserved Instances e Savings Plans oferecem descontos com compromisso de um ou três anos. Uma RI zonal reserva capacidade na zona escolhida. RI regional e Savings Plans dão desconto sem reservar capacidade.",
        "Savings Plans exigem um compromisso de valor por hora. O Compute Savings Plans também pode cobrir uso elegível de Fargate e Lambda."
      ],
      relatedServices: ["vpc", "ebs", "auto-scaling", "lambda", "fargate", "elastic-beanstalk", "batch"],
      officialLinks: [
        { label: "Guia do Amazon EC2", url: "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/concepts.html" },
        { label: "Reserved Instances e reserva de capacidade", url: "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-capacity-reservations.html" },
        { label: "Compromissos do AWS Savings Plans", url: "https://docs.aws.amazon.com/savingsplans/latest/userguide/what-is-savings-plans.html" }
      ]
    },
    {
      slug: "elastic-beanstalk",
      name: "AWS Elastic Beanstalk",
      aliases: ["Beanstalk", "PaaS", "publicação de aplicação web"],
      examRelevance: "importante",
      summary: "Publica aplicações web e coordena os recursos do ambiente.",
      whatIs: "Você entrega o código e escolhe uma plataforma compatível. Elastic Beanstalk provisiona e gerencia recursos como instâncias, balanceamento e escalabilidade do ambiente, conforme a configuração.",
      useCases: ["Colocar uma API web no ar sem montar todos os recursos manualmente.", "Criar ambientes separados de teste e produção para o mesmo código."],
      analogy: "É pedir um kit de cozinha montado para abrir um restaurante e levar apenas a receita e os ingredientes.",
      concreteExample: "Uma equipe publica uma API Python em um ambiente Beanstalk e acompanha a saúde da implantação.",
      architectureExample: {
        scenario: "Implantar uma aplicação de reservas que recebe tráfego variável.",
        components: ["Pacote Python da aplicação", "Ambiente Elastic Beanstalk", "EC2 e balanceador configurados pelo ambiente"],
        flow: ["A equipe envia o pacote a uma plataforma Python do Beanstalk.", "O ambiente distribui a versão nas instâncias e acompanha sua saúde."],
        result: "Os desenvolvedores publicam novas versões com menos trabalho de configuração de infraestrutura."
      },
      commonPitfalls: ["Elastic Beanstalk gerencia o ambiente de uma aplicação. CodePipeline encadeia etapas de entrega de software.", "Os recursos de infraestrutura usados pelo ambiente continuam sob sua conta e podem gerar cobrança."],
      relatedServices: ["ec2", "lightsail", "codepipeline"],
      officialLinks: [{ label: "Guia do AWS Elastic Beanstalk", url: "https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/Welcome.html" }]
    },
    {
      slug: "lightsail",
      name: "Amazon Lightsail",
      aliases: ["VPS", "WordPress pronto"],
      examRelevance: "importante",
      summary: "Oferece pacotes de infraestrutura simples para sites e aplicações.",
      whatIs: "É um serviço simplificado de computação em nuvem. Você consegue criar uma instância com um plano previsível e, se desejar, usar uma imagem com uma aplicação como WordPress já instalada.",
      useCases: ["Publicar um site WordPress pequeno.", "Criar um servidor de teste com um plano simples."],
      analogy: "É escolher um pacote completo de internet para casa em vez de comprar e configurar cada equipamento por conta própria.",
      concreteExample: "Uma organização publica um blog com a imagem WordPress do Lightsail e associa um endereço IP estático ao site.",
      architectureExample: {
        scenario: "Colocar no ar o blog de uma pequena escola.",
        components: ["Instância Lightsail com WordPress", "IP estático", "Registros DNS do domínio"],
        flow: ["A escola escolhe a imagem WordPress e configura o site.", "Os registros DNS apontam o domínio para o IP estático associado."],
        result: "O blog fica disponível com poucos recursos para configurar."
      },
      commonPitfalls: ["Lightsail simplifica a escolha de infraestrutura. EC2 oferece mais opções de tipos de instância e configurações de rede.", "A imagem pré-configurada reduz a instalação inicial. Atualizar e proteger o CMS continua a cargo do cliente."],
      relatedServices: ["ec2", "elastic-beanstalk", "route-53"],
      officialLinks: [{ label: "Guia do Amazon Lightsail", url: "https://docs.aws.amazon.com/lightsail/latest/userguide/what-is-amazon-lightsail.html" }]
    },
    {
      slug: "outposts",
      name: "AWS Outposts",
      aliases: ["nuvem híbrida", "AWS no datacenter"],
      examRelevance: "importante",
      summary: "Leva infraestrutura e serviços selecionados da AWS às instalações do cliente.",
      whatIs: "Usa hardware gerenciado pela AWS instalado no local do cliente. Você usa ferramentas da AWS com uma seleção de serviços, mantendo a integração com a Região AWS à qual o Outpost está associado.",
      useCases: ["Executar uma aplicação industrial perto das máquinas.", "Processar localmente dados que precisam permanecer nas instalações do cliente."],
      analogy: "É instalar uma oficina da mesma rede dentro da fábrica, com as ferramentas que a equipe já conhece.",
      concreteExample: "Uma fábrica mantém a aplicação sensível à latência em instâncias EC2 instaladas no próprio prédio.",
      architectureExample: {
        scenario: "Avaliar medidas de produção perto da linha de montagem.",
        components: ["Coletores na rede local da fábrica", "AWS Outposts com instâncias EC2", "Conexão do Outpost com sua Região AWS"],
        flow: ["A rede local entrega medições ao aplicativo no Outpost.", "O aplicativo calcula alertas no local enquanto o ambiente se integra à Região AWS."],
        result: "A equipe reage rapidamente sem precisar enviar cada medição para processamento remoto."
      },
      commonPitfalls: ["Outposts instala capacidade no local do cliente. Uma Local Zone é capacidade da AWS em uma área metropolitana perto dos usuários.", "O Outpost usa capacidade física provisionada e depende de conectividade para recursos como seu plano de controle."],
      relatedServices: ["ec2", "storage-gateway", "direct-connect"],
      officialLinks: [{ label: "Guia do AWS Outposts", url: "https://docs.aws.amazon.com/outposts/latest/userguide/what-is-outposts.html" }]
    }
  ],
  serverless: [
    {
      slug: "fargate",
      name: "AWS Fargate",
      aliases: ["contêiner serverless", "ECS Fargate", "EKS Fargate"],
      examRelevance: "essencial",
      summary: "Executa contêineres sem administrar servidores de cluster.",
      whatIs: "É uma opção de computação para contêineres orquestrados por ECS ou EKS. Você informa recursos como CPU e memória, e a AWS gerencia a infraestrutura de execução.",
      useCases: ["Executar uma API empacotada em Docker sem administrar hosts.", "Rodar tarefas em contêineres com dependências específicas."],
      analogy: "É levar uma mala pronta para embarcar. O operador do aeroporto cuida do avião e você escolhe o que transportar.",
      concreteExample: "Um serviço de geração de arquivos roda como tarefa ECS em Fargate e salva seus resultados no S3.",
      architectureExample: {
        scenario: "Publicar uma API em contêineres sem manter instâncias EC2.",
        components: ["ECR com a imagem", "Serviço Amazon ECS", "Tarefas em AWS Fargate"],
        flow: ["ECS inicia tarefas com a imagem do ECR e os limites de recursos.", "Fargate fornece capacidade, e o ECS mantém as tarefas do serviço em execução."],
        result: "A equipe entrega o contêiner e opera a aplicação sem administrar servidores de cluster."
      },
      commonPitfalls: ["ECS e EKS orquestram contêineres. Fargate fornece capacidade para as tarefas ou os pods, com os tamanhos de CPU e memória compatíveis.", "Uma imagem também pode empacotar uma função Lambda, que ainda segue o modelo de invocação. Fargate executa o processo do contêiner. Em EC2 você controla o host."],
      relatedServices: ["ecs", "eks", "ecr", "lambda", "ec2"],
      officialLinks: [{ label: "AWS Fargate com Amazon ECS", url: "https://docs.aws.amazon.com/AmazonECS/latest/developerguide/AWS_Fargate.html" }]
    },
    {
      slug: "lambda",
      name: "AWS Lambda",
      aliases: ["função serverless", "FaaS", "computação por evento"],
      examRelevance: "essencial",
      summary: "Executa funções sob demanda em resposta a eventos.",
      whatIs: "Você envia a função e configura suas permissões e acionadores. No modo sob demanda, a AWS administra os servidores e adapta a capacidade às invocações, respeitando as cotas e a configuração.",
      useCases: ["Criar miniaturas quando imagens chegam ao S3.", "Atender uma API de tráfego variável com API Gateway."],
      analogy: "É chamar um técnico para executar uma tarefa específica sempre que chega um pedido.",
      concreteExample: "Ao receber uma imagem, o Lambda gera uma versão pequena para o catálogo de uma loja.",
      architectureExample: {
        title: "Exemplo da ficha — Miniaturas a partir de eventos do S3",
        scenario: "Gerar miniaturas automaticamente para cada imagem nova.",
        components: ["S3 para imagens originais", "Lambda com o código de redimensionamento", "S3 de destino para miniaturas"],
        nodes: ["Evento de objeto no S3", "Função Lambda", "Miniatura no S3"],
        flow: ["Um evento do bucket de origem aciona a função.", "Lambda lê a imagem e grava o resultado no bucket de destino."],
        result: "O site pode apresentar imagens leves sem manter um servidor dedicado a esse processo."
      },
      commonPitfalls: [
        "Event Functions sob demanda têm limite configurável de até 30 minutos por invocação. Em Lambda Managed Instances, certas invocações assíncronas e de mapeamentos de origem de eventos podem chegar a 90 minutos.",
        "Funções duráveis podem retomar fluxos após pausas, preservando o progresso entre invocações. Para um processo que precisa permanecer ativo continuamente, avalie Fargate ou EC2.",
        "A função usa um papel IAM para acessar recursos. Dados guardados apenas na memória da execução podem desaparecer entre invocações."
      ],
      relatedServices: ["s3", "api-gateway", "ec2", "fargate", "iam"],
      officialLinks: [
        { label: "Guia do AWS Lambda", url: "https://docs.aws.amazon.com/lambda/latest/dg/welcome.html" },
        { label: "Limites de duração por invocação", url: "https://docs.aws.amazon.com/lambda/latest/dg/configuration-timeout.html" },
        { label: "Modelos de programação do Lambda", url: "https://docs.aws.amazon.com/lambda/latest/dg/foundation-progmodel.html" }
      ]
    }
  ],
  storage: [
    {
      slug: "backup",
      name: "AWS Backup",
      aliases: ["plano de backup", "cofre de backup", "recuperação de dados"],
      examRelevance: "importante",
      summary: "Centraliza políticas de backup e restauração de recursos compatíveis.",
      whatIs: "Você define um plano com frequência, retenção e recursos a proteger. AWS Backup executa as cópias e reúne pontos de recuperação em cofres.",
      useCases: ["Aplicar um plano comum de backup a volumes EBS e bancos RDS.", "Manter cópias em outra conta ou Região quando o recurso oferece suporte."],
      analogy: "É um calendário central que organiza quando cada departamento deve guardar suas cópias e por quanto tempo.",
      concreteExample: "Uma empresa seleciona recursos marcados como produção para aplicar uma política diária de backup.",
      architectureExample: {
        scenario: "Recuperar um volume cujo conteúdo foi alterado por engano.",
        components: ["Volumes EBS identificados por tag", "Plano do AWS Backup e cofre", "Volume restaurado em EC2"],
        flow: ["O plano cria pontos de recuperação diários dos volumes selecionados.", "A equipe restaura um ponto escolhido em um novo volume e valida os dados."],
        result: "Os dados do momento escolhido ficam disponíveis para recuperação."
      },
      commonPitfalls: ["Um backup periódico representa um ponto no tempo. Elastic Disaster Recovery replica continuamente dados de servidores para acelerar uma recuperação de ambiente.", "Ter uma política de backup é só parte do processo. Restaurações testadas ajudam a confirmar que as cópias atendem ao tempo esperado."],
      relatedServices: ["ebs", "efs", "elastic-disaster-recovery"],
      officialLinks: [{ label: "Guia do AWS Backup", url: "https://docs.aws.amazon.com/aws-backup/latest/devguide/whatisbackup.html" }]
    },
    {
      slug: "ebs",
      name: "Amazon EBS", fullName: "Amazon Elastic Block Store",
      aliases: ["EBS", "volume em bloco", "disco para EC2", "snapshot EBS", "EBS Multi-AZ", "Multi-Attach", "Instance Store"],
      examRelevance: "essencial",
      summary: "Fornece volumes persistentes em blocos para instâncias EC2.",
      whatIs: "O sistema operacional usa o volume EBS como um disco que mantém os dados quando a instância é parada. Em um volume de zona única, os dados são replicados na própria zona. Volumes gp3 e io2 compatíveis podem ser configurados como Multi-AZ, com replicação síncrona em duas zonas da mesma Região.",
      useCases: ["Guardar o sistema operacional de uma instância.", "Hospedar dados de um banco autogerenciado em EC2."],
      analogy: "É como o disco de um computador, com a possibilidade de criar uma cópia do conteúdo para recuperar os dados depois.",
      concreteExample: "Uma equipe para sua máquina de homologação durante a noite e reencontra nela o banco de testes no dia seguinte.",
      architectureExample: {
        scenario: "Manter os dados de um banco autogerenciado após reinícios da instância.",
        components: ["Instância EC2", "Volume EBS de dados na mesma zona", "Snapshots do volume"],
        flow: ["O sistema operacional monta o volume e o banco grava nele.", "A equipe cria snapshots para poder restaurar um volume se necessário."],
        result: "Os dados persistem independentemente de reinicializações e podem ser recuperados de uma cópia."
      },
      commonPitfalls: [
        "EBS fornece blocos persistentes. EFS oferece arquivos compartilhados e S3 guarda objetos em buckets. O Instance Store é armazenamento local temporário. Os dados persistem em um reboot, mas não persistem ao parar, hibernar ou terminar a instância.",
        "Multi-Attach permite o acesso de instâncias compatíveis a certos volumes na mesma zona e exige coordenação de gravações. Com Multi-AZ, apenas a réplica ativa atende leituras e gravações até que o failover seja acionado.",
        "Um snapshot pode restaurar um volume em outra zona da Região. Para outra Região, copie primeiro o snapshot. Na terminação da instância, a opção de exclusão determina se o volume é apagado."
      ],
      relatedServices: ["ec2", "efs", "s3", "backup"],
      officialLinks: [
        { label: "Guia do Amazon EBS", url: "https://docs.aws.amazon.com/ebs/latest/userguide/what-is-ebs.html" },
        { label: "Volumes EBS Multi-AZ", url: "https://docs.aws.amazon.com/ebs/latest/userguide/ebs-multi-az-volumes.html" },
        { label: "Requisitos do EBS Multi-Attach", url: "https://docs.aws.amazon.com/ebs/latest/userguide/ebs-volumes-multi.html" },
        { label: "Persistência no Instance Store", url: "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/instance-store-lifetime.html" }
      ]
    },
    {
      slug: "efs",
      name: "Amazon EFS", fullName: "Amazon Elastic File System",
      aliases: ["EFS", "NFS", "arquivos compartilhados"],
      examRelevance: "essencial",
      summary: "Oferece um sistema de arquivos NFS compartilhado e elástico.",
      whatIs: "Vários clientes compatíveis podem montar o mesmo sistema de arquivos pela rede. A capacidade varia conforme os arquivos são gravados ou removidos.",
      useCases: ["Compartilhar arquivos entre instâncias Linux.", "Montar um diretório persistente em tarefas de contêiner ou funções compatíveis."],
      analogy: "É uma pasta de rede que toda a equipe abre ao mesmo tempo, com espaço que cresce conforme o uso.",
      concreteExample: "Instâncias Linux de um site leem as mesmas imagens enviadas pelos usuários, mesmo quando a frota muda.",
      architectureExample: {
        scenario: "Compartilhar uploads entre servidores de uma aplicação Linux.",
        components: ["EFS Regional com destinos de montagem por zona", "Instâncias EC2 em mais de uma zona", "Controles de rede para NFS"],
        flow: ["Cada instância monta o EFS por um destino de montagem acessível.", "A primeira instância grava o arquivo, e as outras leem o mesmo caminho."],
        result: "O arquivo está disponível a toda a frota, independentemente da instância que recebeu o upload."
      },
      commonPitfalls: ["EFS é NFS. Para compartilhamentos nativos de Windows via SMB, veja FSx for Windows File Server.", "EBS é armazenamento em blocos. S3 é armazenamento de objetos com API própria. EFS fornece arquivos e diretórios montados pela rede."],
      relatedServices: ["ebs", "fsx", "s3"],
      officialLinks: [{ label: "Guia do Amazon EFS", url: "https://docs.aws.amazon.com/efs/latest/ug/whatisefs.html" }]
    },
    {
      slug: "elastic-disaster-recovery",
      name: "AWS Elastic Disaster Recovery",
      aliases: ["AWS DRS", "recuperação de desastres", "recuperação de servidores"],
      examRelevance: "importante",
      summary: "Replica servidores para retomá-los na AWS após uma interrupção.",
      whatIs: "Replica os discos das máquinas protegidas em uma área de preparação na AWS. Em teste ou durante um desastre, você inicia instâncias de recuperação a partir de um ponto disponível.",
      useCases: ["Preparar a recuperação de servidores locais na AWS.", "Executar testes de recuperação antes de um incidente."],
      analogy: "É manter os materiais atualizados de uma loja reserva, que pode abrir quando a unidade principal ficar indisponível.",
      concreteExample: "Uma distribuidora inicia na AWS seus servidores de pedidos após uma pane prolongada no datacenter.",
      architectureExample: {
        scenario: "Retomar o sistema de pedidos após a perda do ambiente primário.",
        components: ["Servidores de origem com agente de replicação", "Área de preparação na AWS", "Instâncias EC2 de recuperação"],
        flow: ["DRS replica mudanças dos discos para a área de preparação.", "Na recuperação, a equipe inicia instâncias usando um ponto disponível e redireciona o tráfego após validação."],
        result: "A empresa retoma o sistema sem manter o ambiente inteiro de recuperação ativo o tempo todo."
      },
      commonPitfalls: ["DRS atende recuperação de desastres. AWS Transform MGN, antes AWS Application Migration Service, é voltado à migração de servidores para a AWS.", "AWS Backup centraliza cópias e retenção. DRS replica discos continuamente para permitir retomada de servidores."],
      relatedServices: ["backup", "transform-mgn", "ec2", "ebs"],
      officialLinks: [{ label: "Guia do AWS Elastic Disaster Recovery", url: "https://docs.aws.amazon.com/drs/latest/userguide/what-is-drs.html" }]
    },
    {
      slug: "fsx",
      name: "Amazon FSx",
      aliases: ["FSx for Windows File Server", "FSx for NetApp ONTAP", "FSx for OpenZFS", "SMB"],
      examRelevance: "importante",
      summary: "Executa sistemas de arquivos gerenciados para diferentes cargas.",
      whatIs: "É uma família de sistemas de arquivos gerenciados. Uma opção é FSx for Windows File Server, que oferece compartilhamentos pelo protocolo SMB e integração com o Active Directory.",
      useCases: ["Hospedar pastas compartilhadas de uma equipe Windows.", "Migrar uma aplicação que depende de compartilhamentos SMB e de permissões de domínio."],
      analogy: "É um balcão que oferece diferentes tipos de armário. Você escolhe o modelo compatível com o que precisa guardar e como vai acessar.",
      concreteExample: "Uma empresa usa FSx for Windows File Server para oferecer aos funcionários os mesmos compartilhamentos SMB usados no escritório.",
      architectureExample: {
        scenario: "Compartilhar arquivos entre servidores Windows e manter permissões da equipe.",
        components: ["FSx for Windows File Server", "Microsoft Active Directory", "Aplicações Windows que acessam o compartilhamento SMB"],
        flow: ["O sistema de arquivos é associado ao domínio.", "As aplicações montam o compartilhamento, e as permissões de domínio controlam o acesso."],
        result: "A equipe mantém seu modelo de permissões em um sistema de arquivos gerenciado."
      },
      commonPitfalls: ["FSx é uma família. O guia lista Amazon FSx em escopo e exclui explicitamente a variante FSx for Lustre.", "FSx for Windows File Server atende compartilhamentos SMB. EFS fornece NFS compartilhado e S3 armazena objetos em buckets."],
      relatedServices: ["efs", "s3", "directory-service"],
      officialLinks: [{ label: "Família Amazon FSx", url: "https://aws.amazon.com/fsx/" }]
    },
    {
      slug: "s3",
      name: "Amazon S3", fullName: "Amazon Simple Storage Service",
      aliases: ["Simple Storage Service", "bucket", "objetos", "armazenamento de objetos", "S3 Standard", "S3 Intelligent-Tiering", "S3 Lifecycle"],
      examRelevance: "essencial",
      summary: "Armazena objetos em buckets com acesso pela API do S3.",
      whatIs: "Um objeto reúne os dados, uma chave para identificá-lo e metadados. Buckets organizam os objetos e permitem controlar acesso, ciclo de vida e proteção dos dados.",
      useCases: ["Guardar imagens, documentos e backups.", "Servir arquivos estáticos ou manter dados para análise."],
      analogy: "É um depósito no qual cada caixa tem uma etiqueta única e as prateleiras servem para organizar as caixas.",
      concreteExample: "Uma loja guarda fotos dos produtos em um bucket privado e usa CloudFront para distribuir as imagens aos visitantes.",
      architectureExample: {
        title: "Exemplo da ficha — Publicação de imagens com CloudFront",
        scenario: "Publicar imagens de produtos sem abrir o bucket ao público.",
        components: ["S3 com acesso público bloqueado", "CloudFront com controle de acesso à origem", "Navegador do cliente"],
        nodes: ["Navegador", "Amazon CloudFront", "Bucket S3 privado"],
        flow: ["O navegador solicita a imagem à distribuição do CloudFront.", "Quando precisa buscar na origem, CloudFront autentica a requisição ao bucket."],
        result: "O conteúdo é entregue pela distribuição, enquanto o bucket permanece privado."
      },
      commonPitfalls: [
        "S3 armazena objetos. EBS oferece um volume em blocos e EFS oferece um sistema de arquivos compartilhado.",
        "Durabilidade mede a proteção contra perda de dados. Disponibilidade mede a capacidade de responder a pedidos de acesso.",
        "Standard atende acesso frequente. Standard-IA cobra por recuperação. One Zone-IA mantém dados em uma única zona, adequada para cópias que podem ser recriadas.",
        "Intelligent-Tiering adapta os níveis de acesso ao uso real e cobra pelo monitoramento de objetos elegíveis. Objetos menores que 128 KB ficam no nível de acesso frequente. Os níveis opcionais Archive Access e Deep Archive Access exigem restauração."
      ],
      relatedServices: ["s3-glacier", "cloudfront", "ebs", "efs"],
      officialLinks: [
        { label: "Guia do Amazon S3", url: "https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html" },
        { label: "Comparativo de classes do S3", url: "https://docs.aws.amazon.com/AmazonS3/latest/userguide/storage-class-intro.html" },
        { label: "Níveis e regras do S3 Intelligent-Tiering", url: "https://docs.aws.amazon.com/AmazonS3/latest/userguide/intelligent-tiering-overview.html" }
      ]
    },
    {
      slug: "s3-glacier",
      name: "Amazon S3 Glacier",
      aliases: ["Glacier", "Glacier Instant Retrieval", "Glacier Flexible Retrieval", "Glacier Deep Archive"],
      examRelevance: "essencial",
      summary: "Reúne classes do S3 para armazenar dados acessados raramente.",
      whatIs: "As classes S3 Glacier reduzem o custo de guardar dados por muito tempo. Elas diferem no tempo de acesso, nos prazos mínimos de armazenamento e nos custos para recuperar objetos.",
      useCases: ["Guardar registros de conformidade acessados raramente.", "Arquivar materiais de projetos concluídos mantendo uma forma de recuperação."],
      analogy: "É escolher entre um arquivo perto da mesa, um depósito consultado sob pedido ou um arquivo remoto de longo prazo.",
      concreteExample: "Uma emissora guarda anos de gravações em Deep Archive porque quase nunca precisa recuperá-las no mesmo dia.",
      architectureExample: {
        scenario: "Arquivar logs que raramente são consultados depois de alguns meses.",
        components: ["Bucket S3 para os logs", "Regra de ciclo de vida", "Classe S3 Glacier Deep Archive"],
        flow: ["A aplicação escreve os logs na classe inicial do bucket.", "A regra de ciclo de vida move os objetos elegíveis para Deep Archive. Uma auditoria pode solicitar a restauração."],
        result: "A organização preserva o histórico por um custo menor de armazenamento e planeja o tempo de recuperação."
      },
      commonPitfalls: [
        "Instant Retrieval oferece acesso em milissegundos. Flexible Retrieval e Deep Archive exigem solicitar restauração e aguardar uma cópia temporária disponível para leitura.",
        "Custos variam conforme a classe e a opção de recuperação. Flexible Retrieval tem recuperação Bulk gratuita, e a cópia temporária pode gerar cobrança de armazenamento no S3 Standard.",
        "As classes S3 Glacier usam buckets S3. O serviço legado Amazon Glacier usa cofres e deixou de aceitar novos clientes."
      ],
      relatedServices: ["s3", "backup", "storage-gateway"],
      officialLinks: [
        { label: "Classes S3 Glacier", url: "https://docs.aws.amazon.com/AmazonS3/latest/userguide/glacier-storage-classes.html" },
        { label: "Recuperação de objetos arquivados", url: "https://docs.aws.amazon.com/AmazonS3/latest/userguide/restoring-objects-retrieval-options.html" },
        { label: "Serviço legado Amazon Glacier", url: "https://docs.aws.amazon.com/amazonglacier/latest/dev/introduction.html" }
      ]
    },
    {
      slug: "storage-gateway",
      name: "AWS Storage Gateway",
      aliases: ["armazenamento híbrido", "S3 File Gateway", "Volume Gateway", "Tape Gateway"],
      examRelevance: "importante",
      summary: "Integra aplicativos locais ao armazenamento na AWS.",
      whatIs: "Os gateways disponibilizam interfaces conhecidas, como compartilhamentos de arquivos, volumes ou fitas virtuais. Eles conectam o ambiente local a serviços de armazenamento na AWS.",
      useCases: ["Oferecer um compartilhamento local com dados armazenados no S3.", "Substituir fitas físicas por fitas virtuais para ferramentas de backup existentes."],
      analogy: "É um balcão local de entregas que aceita o mesmo formato de pacote de sempre e o encaminha ao depósito na nuvem.",
      concreteExample: "Uma empresa grava arquivos em um compartilhamento SMB local e o S3 File Gateway armazena esses dados como objetos no S3.",
      architectureExample: {
        scenario: "Manter a interface de arquivos de um aplicativo local e guardar os dados na AWS.",
        components: ["Servidor de arquivos do aplicativo", "S3 File Gateway com cache local", "Bucket S3"],
        flow: ["O aplicativo grava no compartilhamento exposto pelo gateway.", "O gateway envia os dados ao S3 e usa cache para manter arquivos usados com frequência por perto."],
        result: "O aplicativo continua usando o protocolo de arquivos enquanto os dados são armazenados na nuvem."
      },
      commonPitfalls: ["Storage Gateway mantém uma interface para o uso cotidiano. DataSync é voltado a movimentar conjuntos de dados entre locais.", "S3 File Gateway oferece compartilhamentos de arquivos. Volume Gateway oferece discos iSCSI e Tape Gateway emula uma biblioteca de fitas."],
      relatedServices: ["s3", "s3-glacier", "backup", "outposts"],
      officialLinks: [{ label: "Opções do AWS Storage Gateway", url: "https://docs.aws.amazon.com/prescriptive-guidance/latest/optimize-costs-microsoft-workloads/storage-main-storage-gateway.html" }]
    }
  ],
  security: [
    {
      slug: "artifact",
      name: "AWS Artifact",
      aliases: ["relatório SOC", "ISO", "relatório de conformidade", "acordo"],
      examRelevance: "essencial",
      summary: "Dá acesso a relatórios de conformidade e a determinados acordos da AWS.",
      whatIs: "É um portal de autoatendimento para consultar documentos de segurança e conformidade da AWS. Ele também permite gerenciar os acordos disponíveis para a conta ou a organização.",
      useCases: ["Consultar um relatório SOC da AWS para uma auditoria.", "Acompanhar a situação de um acordo disponível para as contas da organização."],
      analogy: "É a sala de documentos do fornecedor, onde o auditor encontra certificados e contratos que pode consultar.",
      concreteExample: "A equipe de governança obtém um relatório de auditoria da infraestrutura AWS para preparar evidências do fornecedor.",
      architectureExample: {
        scenario: "Reunir documentação para uma revisão de conformidade.",
        components: ["AWS Artifact", "Papel IAM com acesso aos relatórios", "Repositório interno de evidências"],
        flow: ["O auditor assume um papel autorizado e localiza a documentação aplicável.", "A equipe guarda a evidência de acordo com os termos de uso e valida separadamente os controles da aplicação."],
        result: "A auditoria tem acesso aos documentos da AWS e sabe quais controles do cliente ainda precisa verificar."
      },
      commonPitfalls: ["Artifact fornece documentação da AWS. AWS Config avalia a configuração de recursos do cliente.", "Uma certificação da AWS não certifica automaticamente a aplicação do cliente. O modelo de responsabilidade compartilhada continua aplicável."],
      relatedServices: ["iam", "security-hub", "config"],
      officialLinks: [{ label: "Guia do AWS Artifact", url: "https://docs.aws.amazon.com/artifact/latest/ug/what-is-aws-artifact.html" }]
    },
    {
      slug: "acm",
      name: "ACM", fullName: "AWS Certificate Manager",
      aliases: ["ACM", "certificado TLS", "SSL", "HTTPS"],
      examRelevance: "essencial",
      summary: "Emite, importa e gerencia certificados usados pelo HTTPS.",
      whatIs: "O nome oficial é AWS Certificate Manager (ACM). O título desta ficha segue o padrão da Biblioteca e aparece como AWS ACM (Certificate Manager). ACM gerencia o ciclo de vida de certificados TLS. Você pode associá-los a serviços integrados, como CloudFront e Elastic Load Balancing, ou usar opções exportáveis quando aplicáveis.",
      useCases: ["Configurar HTTPS no domínio de uma aplicação.", "Administrar a renovação de certificados emitidos pelo ACM e elegíveis ao processo."],
      analogy: "É uma central que emite e acompanha a validade das credenciais usadas para provar a identidade de um site.",
      concreteExample: "Uma loja solicita um certificado para seu domínio e o associa à distribuição CloudFront.",
      architectureExample: {
        scenario: "Servir um site com HTTPS em um domínio próprio.",
        components: ["Certificado ACM na região exigida pelo CloudFront", "DNS para provar o domínio", "Distribuição CloudFront"],
        flow: ["A equipe solicita o certificado e publica o registro de validação no DNS.", "Depois da emissão, associa o certificado à distribuição que atende o domínio."],
        result: "O navegador estabelece HTTPS e valida a identidade do site."
      },
      commonPitfalls: ["ACM administra certificados TLS. KMS controla chaves criptográficas para operações como proteger dados em repouso.", "Certificados importados exigem renovação por outro processo. Para certificados públicos ACM exportáveis, a AWS pode renovar, mas você gerencia a implantação nos seus servidores."],
      relatedServices: ["cloudfront", "route-53", "kms"],
      officialLinks: [
        { label: "Guia do AWS Certificate Manager", url: "https://docs.aws.amazon.com/acm/latest/userguide/acm-overview.html" },
        { label: "Certificados públicos exportáveis", url: "https://docs.aws.amazon.com/acm/latest/userguide/acm-exportable-certificates.html" }
      ]
    },
    {
      slug: "cloudhsm",
      name: "AWS CloudHSM",
      aliases: ["HSM", "hardware security module", "módulo criptográfico dedicado"],
      examRelevance: "importante",
      summary: "Fornece módulos de hardware dedicados para chaves e operações criptográficas.",
      whatIs: "A AWS opera a infraestrutura física do cluster. A equipe do cliente administra usuários, chaves e operações dentro dos módulos de segurança de hardware.",
      useCases: ["Assinar documentos com uma chave protegida por hardware dedicado.", "Atender requisitos que pedem controle do cliente sobre usuários e chaves de um HSM."],
      analogy: "É um cofre que, além de guardar o carimbo, pode autenticar um documento sem retirar o carimbo de lá.",
      concreteExample: "Uma empresa autentica documentos digitais usando uma chave de assinatura protegida no cluster CloudHSM.",
      architectureExample: {
        scenario: "Assinar documentos com controle próprio de usuários criptográficos.",
        components: ["Serviço de assinatura no Amazon EC2", "Cluster AWS CloudHSM", "Usuário do HSM com permissão de assinatura"],
        flow: ["O serviço se autentica no cluster com a identidade configurada para assinatura.", "O HSM assina o resumo do documento e retorna a assinatura à aplicação."],
        result: "A empresa usa a chave em hardware dedicado e controla quem pode executar a assinatura."
      },
      commonPitfalls: ["KMS simplifica o gerenciamento de chaves e integra-se amplamente aos serviços AWS. CloudHSM atende necessidades de controle e acessos diretos ao HSM dedicado.", "Permissões IAM para administrar recursos do CloudHSM são distintas dos usuários criptográficos dentro do módulo."],
      relatedServices: ["kms", "acm", "iam"],
      officialLinks: [{ label: "Guia do AWS CloudHSM", url: "https://docs.aws.amazon.com/cloudhsm/latest/userguide/introduction.html" }]
    },
    {
      slug: "cognito",
      name: "Amazon Cognito",
      aliases: ["user pools", "identity pools", "login de usuário", "login social"],
      examRelevance: "essencial",
      summary: "Gerencia o cadastro e o login de usuários em aplicações web e mobile.",
      whatIs: "Grupos de usuários, ou user pools, autenticam pessoas e emitem tokens para a aplicação. Grupos de identidades, ou identity pools, podem associar identidades a papéis IAM e fornecer credenciais temporárias para acessar recursos AWS.",
      useCases: ["Adicionar autenticação e recuperação de conta a um aplicativo.", "Permitir login com um provedor externo e conceder acesso temporário a recursos autorizados."],
      analogy: "É a portaria de um clube que confirma quem é o visitante e lhe dá um crachá com as áreas a que pode entrar.",
      concreteExample: "Clientes acessam um aplicativo de entrega com um provedor de identidade próprio ou com uma conta social.",
      architectureExample: {
        scenario: "Proteger a API de um aplicativo de reservas.",
        components: ["Aplicativo web", "User pool do Cognito", "API Gateway com autorização por token"],
        flow: ["O cliente faz login e recebe um token emitido pelo user pool.", "O aplicativo envia o token à API, que verifica a identidade antes de continuar."],
        result: "A API restringe as operações a clientes autenticados e autorizados."
      },
      commonPitfalls: ["Cognito atende os usuários da aplicação. IAM Identity Center centraliza o acesso da equipe a contas e aplicações. Papéis e políticas IAM controlam as ações permitidas sobre recursos AWS.", "User pool gerencia login e tokens. Identity pool fornece credenciais temporárias para ações AWS permitidas pelo papel IAM."],
      relatedServices: ["iam-identity-center", "iam", "api-gateway"],
      officialLinks: [{ label: "Guia do Amazon Cognito", url: "https://docs.aws.amazon.com/cognito/latest/developerguide/what-is-amazon-cognito.html" }]
    },
    {
      slug: "detective",
      name: "Amazon Detective",
      aliases: ["investigação de incidentes", "análise de causa", "grafo de comportamento"],
      examRelevance: "importante",
      summary: "Ajuda a investigar eventos de segurança e relações entre recursos.",
      whatIs: "Organiza registros e achados em um grafo de comportamento. Ele dá contexto para entender quando uma atividade começou, quais identidades aparecem e quais recursos se relacionam.",
      useCases: ["Investigar um achado do GuardDuty.", "Correlacionar atividades de uma identidade com recursos afetados durante um incidente."],
      analogy: "É o quadro de uma investigação que reúne horários, pessoas e locais para orientar a próxima verificação.",
      concreteExample: "Um analista recebe um achado e consulta o histórico da instância e das identidades envolvidas.",
      architectureExample: {
        scenario: "Entender o que aconteceu antes de um alerta de segurança.",
        components: ["GuardDuty para gerar achados", "Dados de atividade da AWS", "Grafo do Amazon Detective"],
        flow: ["A equipe abre no Detective a investigação de um achado compatível.", "Ela compara a atividade observada com o histórico e identifica os recursos envolvidos."],
        result: "O analista ganha contexto para priorizar a resposta e verificar o alcance do incidente."
      },
      commonPitfalls: ["GuardDuty detecta ameaças. Detective ajuda a investigá-las.", "Detective apoia a análise dos achados. A contenção e a correção fazem parte do processo de resposta da equipe."],
      relatedServices: ["guardduty", "security-hub", "cloudtrail"],
      officialLinks: [{ label: "Guia do Amazon Detective", url: "https://docs.aws.amazon.com/detective/latest/userguide/what-is-detective.html" }]
    },
    {
      slug: "directory-service",
      name: "AWS Directory Service",
      aliases: ["AWS Managed Microsoft AD", "AD Connector", "Active Directory"],
      examRelevance: "importante",
      summary: "Oferece opções para usar Active Directory com recursos na AWS.",
      whatIs: "Pode criar um Microsoft Active Directory gerenciado na AWS ou conectar certas aplicações ao diretório existente por meio do AD Connector. A escolha depende de onde o diretório deve funcionar.",
      useCases: ["Associar instâncias Windows a um domínio gerenciado.", "Usar credenciais de um diretório corporativo com aplicações AWS compatíveis."],
      analogy: "É o registro central de funcionários usado para reconhecer as mesmas pessoas em várias salas da empresa.",
      concreteExample: "Uma empresa associa seus servidores Windows em EC2 ao domínio e aplica as políticas de computadores da organização.",
      architectureExample: {
        scenario: "Gerenciar identidades de servidores Windows com um domínio na AWS.",
        components: ["AWS Managed Microsoft AD", "Instâncias Windows na VPC", "Usuários e políticas de domínio"],
        flow: ["A equipe cria o diretório e associa as instâncias ao domínio.", "Os funcionários acessam os recursos usando as contas e permissões do diretório."],
        result: "Contas e políticas do domínio podem ser administradas de forma central."
      },
      commonPitfalls: ["AWS Managed Microsoft AD fornece um diretório Microsoft AD gerenciado. AD Connector encaminha solicitações ao diretório existente.", "Directory Service atende cargas que usam um diretório. IAM governa acesso às APIs e aos recursos da AWS."],
      relatedServices: ["iam", "iam-identity-center", "fsx"],
      officialLinks: [{ label: "Guia do AWS Directory Service", url: "https://docs.aws.amazon.com/directoryservice/latest/admin-guide/what_is.html" }]
    },
    {
      slug: "firewall-manager",
      name: "AWS Firewall Manager",
      aliases: ["política de firewall multi-conta", "governança de firewall"],
      examRelevance: "importante",
      summary: "Aplica políticas de firewall de forma central em múltiplas contas.",
      whatIs: "Usa uma conta administradora para aplicar políticas a contas e recursos selecionados em AWS Organizations. Pode coordenar proteções como regras WAF, Shield Advanced e políticas de segurança de rede compatíveis.",
      useCases: ["Aplicar uma política WAF comum a aplicações de várias contas.", "Acompanhar a conformidade das proteções dos recursos vinculados à organização."],
      analogy: "É a administração de um prédio que define uma política de entrada para todas as portarias.",
      concreteExample: "Cada equipe cria seu próprio balanceador, e Firewall Manager verifica e aplica a proteção WAF exigida na organização.",
      architectureExample: {
        scenario: "Adicionar proteção uniforme às APIs de várias contas.",
        components: ["AWS Organizations com contas de aplicações", "Administrador do AWS Firewall Manager", "Política com regras do AWS WAF"],
        flow: ["A conta administradora define a política e seu escopo.", "Firewall Manager aplica ou sinaliza a proteção dos recursos que passam a fazer parte do escopo."],
        result: "A organização consegue aplicar uma mesma política sem configurar cada recurso manualmente."
      },
      commonPitfalls: ["Firewall Manager coordena políticas entre contas. WAF avalia requisições web conforme suas regras.", "A política tem escopo e pré-requisitos. Ela não protege por si só todo recurso de uma conta."],
      relatedServices: ["waf", "shield", "organizations"],
      officialLinks: [{ label: "Guia do AWS Firewall Manager", url: "https://docs.aws.amazon.com/waf/latest/developerguide/fms-chapter.html" }]
    },
    {
      slug: "guardduty",
      name: "Amazon GuardDuty",
      aliases: ["detecção de ameaças", "achados de segurança", "atividade suspeita"],
      examRelevance: "essencial",
      summary: "Analisa sinais de atividade AWS para detectar ameaças.",
      whatIs: "Processa fontes de dados de atividade e gera achados quando identifica comportamentos suspeitos. Proteções adicionais ampliam a cobertura conforme as cargas de trabalho.",
      useCases: ["Detectar indícios de credenciais usadas de forma incomum.", "Sinalizar tráfego suspeito associado a uma carga de trabalho."],
      analogy: "É uma central de vigilância que compara sinais de várias câmeras e avisa quando há um padrão preocupante.",
      concreteExample: "O time recebe um achado associado a uma máquina que aparenta comunicar-se com uma infraestrutura suspeita.",
      architectureExample: {
        scenario: "Identificar eventos que precisam de investigação em uma conta.",
        components: ["Conta AWS com cargas protegidas", "Amazon GuardDuty", "Amazon Detective para dar contexto aos achados"],
        flow: ["GuardDuty analisa fontes de atividade e registra um achado.", "A equipe investiga o alerta, correlaciona o histórico e decide a contenção apropriada."],
        result: "O time recebe um sinal acionável e pode investigar a origem do evento."
      },
      commonPitfalls: ["GuardDuty detecta ameaças a partir de atividade suspeita. Inspector procura vulnerabilidades em cargas compatíveis e Macie identifica exposição de dados sensíveis no S3.", "O achado do GuardDuty indica o que investigar. Security Hub correlaciona esse sinal com outros e ajuda a priorizar a resposta."],
      relatedServices: ["detective", "inspector", "security-hub", "waf"],
      officialLinks: [{ label: "Guia do Amazon GuardDuty", url: "https://docs.aws.amazon.com/guardduty/latest/ug/what-is-guardduty.html" }]
    },
    {
      slug: "iam",
      name: "IAM", fullName: "AWS Identity and Access Management",
      aliases: ["IAM", "papel", "política", "role", "permissão", "MFA", "AWS STS", "AssumeRole", "credencial temporária", "privilégio mínimo"],
      examRelevance: "essencial",
      summary: "Define quem pode realizar quais ações em recursos da AWS.",
      whatIs: "Usa identidades e políticas para controlar o acesso à AWS. Em um papel IAM, a política de confiança define quem pode assumi-lo e as políticas de permissões definem o que a sessão pode acessar. O AWS STS fornece credenciais temporárias para a sessão.",
      useCases: ["Dar a uma função Lambda acesso somente a um bucket necessário.", "Delegar acesso temporário a uma equipe ou serviço de outra conta."],
      analogy: "É o sistema de chaves de um prédio, com autorizações que especificam as portas e quem está autorizado a abri-las.",
      concreteExample: "A função que gera comprovantes pode gravar em um bucket de resultados. Seu papel IAM limita a gravação ao local previsto.",
      architectureExample: {
        scenario: "Dar a uma função acesso ao armazenamento com privilégio mínimo.",
        components: ["Função Lambda", "Papel de execução IAM", "Bucket S3 de comprovantes"],
        nodes: ["Função Lambda", "Sessão do papel IAM", "Bucket S3 autorizado"],
        flow: ["Lambda assume o papel de execução configurado.", "A função grava arquivos no local autorizado pela política do papel e pelas regras aplicáveis do bucket."],
        result: "A função usa acesso temporário e limitado, sem guardar uma chave permanente no código."
      },
      commonPitfalls: [
        "Uma negação explícita prevalece sobre permissões concedidas. Por padrão, a ausência de permissão também bloqueia o acesso.",
        "Credenciais de um papel expiram. Para uma carga que roda na AWS, use o papel de execução com privilégio mínimo em vez de gravar chaves permanentes no código.",
        "IAM controla ações em recursos AWS. IAM Identity Center organiza o acesso da equipe a contas e aplicações, e Cognito gerencia a identidade de usuários de aplicações."
      ],
      relatedServices: ["iam-identity-center", "cognito", "kms", "ram"],
      officialLinks: [
        { label: "Guia do AWS IAM", url: "https://docs.aws.amazon.com/IAM/latest/UserGuide/introduction.html" },
        { label: "Papéis IAM e políticas de confiança", url: "https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles.html" },
        { label: "Credenciais temporárias do AWS STS", url: "https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_temp.html" }
      ]
    },
    {
      slug: "iam-identity-center",
      name: "AWS IAM Identity Center",
      aliases: ["AWS Single Sign-On", "AWS SSO", "acesso da força de trabalho", "permission set"],
      examRelevance: "essencial",
      summary: "Centraliza a entrada e a atribuição de acesso da equipe a contas AWS.",
      whatIs: "Conecta um diretório de identidades ou usa o diretório do próprio serviço. Permite atribuir a usuários e grupos o acesso a contas AWS e aplicações, com uma entrada central.",
      useCases: ["Dar acesso a várias contas AWS pelo mesmo portal.", "Vincular um provedor corporativo e atribuir permissões por grupo."],
      analogy: "É a recepção de uma empresa com várias filiais, que emite credenciais temporárias para os locais autorizados.",
      concreteExample: "Desenvolvedores entram com a credencial corporativa e acessam as contas de teste com o conjunto de permissões da equipe.",
      architectureExample: {
        scenario: "Oferecer entrada centralizada para uma equipe que usa desenvolvimento e produção.",
        components: ["Provedor corporativo", "IAM Identity Center com dois conjuntos de permissões", "Contas do AWS Organizations"],
        flow: ["A pessoa se autentica no provedor de identidade.", "Ela escolhe a conta autorizada no portal do Identity Center e recebe uma sessão com as permissões atribuídas."],
        result: "O acesso por conta segue a função do colaborador sem credenciais AWS permanentes para cada conta."
      },
      commonPitfalls: ["Identity Center atende à força de trabalho. Cognito gerencia clientes e outros usuários de uma aplicação. Em cada conta, as permissões de recursos continuam sendo aplicadas pelo IAM.", "AWS Organizations organiza contas e políticas. O Identity Center usa conjuntos de permissões para as sessões da equipe nas contas autorizadas."],
      relatedServices: ["iam", "cognito", "organizations", "directory-service"],
      officialLinks: [{ label: "Guia do IAM Identity Center", url: "https://docs.aws.amazon.com/singlesignon/latest/userguide/what-is.html" }]
    },
    {
      slug: "inspector",
      name: "Amazon Inspector",
      aliases: ["CVE", "scanner de vulnerabilidades", "avaliação de vulnerabilidades"],
      examRelevance: "essencial",
      summary: "Identifica vulnerabilidades conhecidas em cargas de trabalho compatíveis.",
      whatIs: "É um serviço de gerenciamento de vulnerabilidades que descobre e analisa recursos como instâncias EC2, imagens no ECR e funções Lambda compatíveis. Os achados ajudam a priorizar correções.",
      useCases: ["Encontrar bibliotecas com vulnerabilidades conhecidas em imagens de contêiner.", "Avaliar pacotes de instâncias EC2 e funções Lambda compatíveis."],
      analogy: "É uma vistoria que compara as peças de uma máquina com uma lista de defeitos já conhecidos.",
      concreteExample: "Uma equipe recebe um achado sobre uma biblioteca de uma imagem de contêiner e publica uma imagem com a dependência atualizada.",
      architectureExample: {
        scenario: "Verificar vulnerabilidades de imagens antes de promover uma versão.",
        components: ["Amazon ECR com imagens de contêiner", "Amazon Inspector com a cobertura configurada", "Equipe que mantém as dependências"],
        flow: ["A equipe envia uma imagem para um repositório com verificação aprimorada.", "Inspector avalia pacotes compatíveis e registra achados que a equipe usa para corrigir a imagem."],
        result: "Falhas conhecidas podem ser priorizadas pela equipe antes de usar a imagem em produção."
      },
      commonPitfalls: ["Inspector identifica vulnerabilidades nos recursos compatíveis. GuardDuty detecta atividade suspeita, e Macie procura dados sensíveis no S3.", "Security Hub pode correlacionar os achados do Inspector com outros sinais. A equipe ainda precisa corrigir as dependências e implantar novas versões."],
      relatedServices: ["guardduty", "macie", "security-hub", "ecr", "ec2"],
      officialLinks: [{ label: "Guia do Amazon Inspector", url: "https://docs.aws.amazon.com/inspector/latest/user/what-is-inspector.html" }]
    },
    {
      slug: "kms",
      name: "AWS KMS", fullName: "AWS Key Management Service",
      aliases: ["KMS", "criptografia", "SSE-KMS", "chave criptográfica"],
      examRelevance: "essencial",
      summary: "Gerencia chaves criptográficas e governa seu uso em serviços e aplicações.",
      whatIs: "Permite criar chaves para operações como criptografia, descriptografia ou assinatura, conforme o tipo de chave. Você define quem pode usá-las por meio de políticas e permissões.",
      useCases: ["Controlar a criptografia de volumes EBS ou objetos S3.", "Separar permissões de administração e uso de chaves."],
      analogy: "É o balcão que administra as chaves de vários cofres e confere quem está autorizado a usar cada uma.",
      concreteExample: "Uma empresa usa uma chave KMS para controlar quais aplicações podem ler documentos protegidos no S3.",
      architectureExample: {
        scenario: "Criptografar arquivos privados ao armazená-los.",
        components: ["Bucket S3 com SSE-KMS configurado", "Chave gerenciada pelo cliente no KMS", "Papel IAM dos leitores autorizados"],
        flow: ["O bucket usa a chave KMS para proteger as chaves de dados que criptografam os objetos.", "A leitura de um objeto exige permissões no S3 e autorização para usar a chave conforme a política aplicável."],
        result: "A equipe controla o acesso aos objetos e o uso da chave que protege os dados."
      },
      commonPitfalls: ["Rotacionar uma chave de criptografia é diferente de trocar a senha de um banco. O Secrets Manager atende à gestão de credenciais e segredos.", "KMS simplifica o uso de chaves. Se a pergunta pedir operação direta em um HSM dedicado e administração própria do módulo criptográfico, procure CloudHSM."],
      relatedServices: ["cloudhsm", "secrets-manager", "s3", "ebs"],
      officialLinks: [{ label: "Guia do AWS KMS", url: "https://docs.aws.amazon.com/kms/latest/developerguide/overview.html" }]
    },
    {
      slug: "macie",
      name: "Amazon Macie",
      aliases: ["PII", "classificação de dados", "dados sensíveis no S3"],
      examRelevance: "essencial",
      summary: "Ajuda a identificar dados sensíveis e riscos de configuração no S3.",
      whatIs: "Analisa metadados e conteúdo de objetos compatíveis para ajudar a localizar dados sensíveis, como informações pessoais. Os achados também ajudam a avaliar determinadas configurações de buckets.",
      useCases: ["Localizar números de documentos ou dados financeiros em objetos S3.", "Identificar buckets com condições que exigem revisão, como acesso público configurado."],
      analogy: "É uma conferência de arquivos que sinaliza pastas que contêm informações confidenciais.",
      concreteExample: "Uma equipe descobre arquivos com dados pessoais em um bucket de testes e revisa sua retenção e acesso.",
      architectureExample: {
        scenario: "Localizar dados pessoais em um bucket de recebimento.",
        components: ["Bucket S3 com arquivos de clientes", "Tarefa de descoberta do Amazon Macie", "Equipe de privacidade"],
        flow: ["Macie analisa os objetos compatíveis selecionados para a tarefa.", "A equipe revisa os achados e decide como aplicar os controles de retenção e acesso."],
        result: "A organização sabe onde há dados que merecem proteção ou tratamento adicional."
      },
      commonPitfalls: ["Macie identifica dados sensíveis no S3. GuardDuty detecta atividade suspeita, e Inspector avalia vulnerabilidades nas cargas compatíveis.", "Security Hub pode combinar sinais do Macie com outros achados. A equipe ainda precisa configurar os controles de acesso e retenção."],
      relatedServices: ["s3", "guardduty", "inspector", "security-hub"],
      officialLinks: [{ label: "Guia do Amazon Macie", url: "https://docs.aws.amazon.com/macie/latest/user/what-is-macie.html" }]
    },
    {
      slug: "ram",
      name: "AWS RAM", fullName: "AWS Resource Access Manager",
      aliases: ["RAM", "compartilhar recursos", "resource share", "acesso entre contas"],
      examRelevance: "importante",
      summary: "Compartilha recursos AWS compatíveis com outras contas e equipes.",
      whatIs: "O proprietário cria um compartilhamento que identifica recursos, participantes e permissões compatíveis. As outras contas usam o recurso compartilhado e a propriedade fica com a conta de origem.",
      useCases: ["Compartilhar sub-redes de uma VPC com contas de aplicações da organização.", "Disponibilizar recursos de rede gerenciados por uma equipe central."],
      analogy: "É reservar uma sala da empresa para que outra equipe a use, enquanto a administração da sala fica no departamento original.",
      concreteExample: "A equipe de rede compartilha sub-redes com contas de aplicações mantendo a administração da VPC centralizada.",
      architectureExample: {
        scenario: "Usar uma rede central sem duplicar sub-redes para cada time.",
        components: ["Conta de rede com VPC e sub-redes", "Compartilhamento AWS RAM", "Contas de aplicações dentro do AWS Organizations"],
        flow: ["A conta proprietária seleciona sub-redes compatíveis e participantes.", "As contas participantes criam seus recursos permitidos nas sub-redes compartilhadas."],
        result: "As equipes usam uma base de rede comum e a conta de rede continua responsável por ela."
      },
      commonPitfalls: ["RAM compartilha recursos compatíveis. IAM controla as ações que as identidades podem realizar.", "O compartilhamento não transfere a propriedade do recurso para as contas participantes."],
      relatedServices: ["iam", "organizations", "vpc"],
      officialLinks: [{ label: "Guia do AWS Resource Access Manager", url: "https://docs.aws.amazon.com/ram/latest/userguide/what-is.html" }]
    },
    {
      slug: "secrets-manager",
      name: "AWS Secrets Manager",
      aliases: ["rotação de senhas", "segredo", "credenciais de banco", "API key"],
      examRelevance: "essencial",
      summary: "Armazena credenciais e facilita a rotação de segredos.",
      whatIs: "Permite guardar, recuperar e gerenciar segredos como senhas e chaves de API. A rotação pode atualizar periodicamente as credenciais do sistema e o valor entregue às aplicações.",
      useCases: ["Evitar senhas de banco fixas no código.", "Rotacionar uma credencial do RDS ou do Redshift de maneira agendada."],
      analogy: "É um cofre que entrega a senha atual para quem tem autorização e permite trocar a senha sem recadastrar a aplicação.",
      concreteExample: "Uma API lê a senha atual do banco RDS e consegue usar a próxima depois da rotação configurada.",
      architectureExample: {
        scenario: "Trocar periodicamente a senha de acesso ao banco de pedidos.",
        components: ["Aplicação com papel IAM", "Segredo no AWS Secrets Manager", "Banco Amazon RDS"],
        flow: ["A aplicação obtém a credencial atual do segredo autorizado.", "A rotação configurada atualiza o segredo e a credencial no banco, e as novas conexões podem usar o valor atualizado."],
        result: "A senha fica fora do código e a equipe pode gerenciar o ciclo de vida dessa credencial."
      },
      commonPitfalls: ["KMS controla chaves para operações criptográficas. Secrets Manager gerencia o valor da senha ou da chave de API.", "Armazenar um segredo é diferente de configurar rotação. Além disso, a aplicação precisa lidar com o valor atualizado quando houver cache."],
      relatedServices: ["kms", "iam", "rds", "redshift"],
      officialLinks: [{ label: "Guia do AWS Secrets Manager", url: "https://docs.aws.amazon.com/secretsmanager/latest/userguide/intro.html" }]
    },
    {
      slug: "security-hub",
      name: "AWS Security Hub",
      aliases: ["Security Hub CSPM", "postura de segurança", "achados de segurança"],
      examRelevance: "essencial",
      summary: "Reúne e correlaciona sinais de segurança para ajudar a priorizar ações.",
      whatIs: "Security Hub correlaciona sinais de segurança para identificar e priorizar exposições. Security Hub CSPM verifica controles de configuração e aparece em materiais antigos com o nome AWS Security Hub.",
      useCases: ["Reunir resultados de vários serviços em uma visão central.", "Priorizar correções quando vulnerabilidades e configurações indicam uma exposição relevante."],
      analogy: "É uma mesa de triagem que junta avisos de vários especialistas e ajuda a decidir quais problemas cuidar primeiro.",
      concreteExample: "A equipe prioriza uma aplicação com vulnerabilidades e configurações que aumentam sua exposição.",
      architectureExample: {
        scenario: "Priorizar as exposições mais relevantes de várias aplicações.",
        components: ["Inspector, GuardDuty e Macie como fontes de achados", "AWS Security Hub CSPM", "AWS Security Hub"],
        flow: ["Os serviços de origem geram achados em seus respectivos escopos.", "Security Hub correlaciona os sinais disponíveis e ajuda a equipe a identificar os riscos prioritários."],
        result: "O time começa pelas exposições com maior impacto potencial e acompanha a cobertura."
      },
      commonPitfalls: ["Inspector avalia vulnerabilidades, GuardDuty detecta ameaças e Macie identifica exposição de dados sensíveis no S3. Security Hub cruza esses sinais e ajuda a decidir o que corrigir primeiro.", "Security Hub CSPM verifica padrões e controles de postura. A cobertura de sinais no Security Hub depende das contas integradas e dos serviços habilitados."],
      relatedServices: ["guardduty", "inspector", "macie", "artifact"],
      officialLinks: [
        { label: "Exposições e fontes de achados no Security Hub", url: "https://docs.aws.amazon.com/securityhub/latest/userguide/exposure-findings.html" },
        { label: "Distinção entre Security Hub e Security Hub CSPM", url: "https://docs.aws.amazon.com/prescriptive-guidance/latest/security-reference-architecture/security-tooling.html" }
      ]
    },
    {
      slug: "shield",
      name: "AWS Shield",
      aliases: ["AWS Shield Standard", "AWS Shield Advanced", "DDoS"],
      examRelevance: "essencial",
      summary: "Ajuda a proteger os recursos compatíveis contra ataques de negação de serviço distribuída.",
      whatIs: "Shield Standard oferece proteção básica automática sem cobrança adicional. Shield Advanced é uma opção paga com proteção e recursos adicionais para recursos elegíveis.",
      useCases: ["Reduzir o impacto de inundações de tráfego distribuídas.", "Usar proteção ampliada em serviços expostos que são críticos para a empresa."],
      analogy: "É um sistema que reduz uma multidão entrando de uma vez para manter o acesso das pessoas que realmente precisam passar.",
      concreteExample: "Uma empresa usa CloudFront e Shield para proteger a disponibilidade de uma loja durante campanhas de venda.",
      architectureExample: {
        scenario: "Manter o acesso ao site durante picos de tráfego malicioso.",
        components: ["Distribuição CloudFront", "Proteção do AWS Shield", "Origem do site"],
        flow: ["O tráfego chega às bordas da rede da AWS por meio do CloudFront.", "Shield ajuda a identificar e mitigar ataques de DDoS compatíveis."],
        result: "O site tem proteção adicional contra tentativas de interromper o atendimento."
      },
      commonPitfalls: ["Shield se destaca pela mitigação de DDoS. WAF aplica regras a requisições HTTP e também pode mitigar inundações de requisições com um grupo gerenciado anti-DDoS.", "Shield Standard oferece proteção básica automática. Shield Advanced requer assinatura e pode complementar a proteção na camada de aplicação com AWS WAF."],
      relatedServices: ["waf", "cloudfront", "firewall-manager"],
      officialLinks: [
        { label: "Como funcionam o AWS Shield e o Shield Advanced", url: "https://docs.aws.amazon.com/waf/latest/developerguide/ddos-overview.html" },
        { label: "Escolher e combinar AWS WAF e AWS Shield", url: "https://docs.aws.amazon.com/decision-guides/latest/decision-guides/waf-or-shield.html" }
      ]
    },
    {
      slug: "waf",
      name: "AWS WAF",
      aliases: ["Web Application Firewall", "web ACL", "filtro HTTP", "limite de requisições"],
      examRelevance: "essencial",
      summary: "Filtra requisições web segundo regras da aplicação.",
      whatIs: "Avalia o tráfego HTTP e HTTPS que chega a recursos integrados. Uma ACL web reúne regras para ações como permitir, bloquear, contar ou limitar a taxa de requisições.",
      useCases: ["Aplicar regras gerenciadas contra padrões comuns de abuso em APIs.", "Limitar o volume de requisições em uma rota pública."],
      analogy: "É a triagem na entrada que verifica o conteúdo e o tipo de cada pedido antes de encaminhá-lo ao atendimento.",
      concreteExample: "Uma loja reduz o tráfego abusivo ao aplicar um limite de requisições na página de login.",
      architectureExample: {
        scenario: "Aplicar políticas HTTP antes de as requisições chegarem ao site.",
        components: ["Distribuição CloudFront", "ACL web do AWS WAF", "Aplicação na origem"],
        flow: ["CloudFront recebe a requisição e ela é avaliada pelas regras da ACL web.", "Requisições permitidas seguem para atendimento pela distribuição ou pela origem."],
        result: "Requisições que correspondem às regras de bloqueio são filtradas antes de alcançar a aplicação."
      },
      commonPitfalls: ["WAF inspeciona requisições web. Grupos de segurança e ACLs de rede filtram tráfego com critérios de rede, como portas e endereços.", "Para filtrar caminhos e cabeçalhos, use WAF. Shield foca mitigação de DDoS e pode usar proteções do WAF ao atuar na camada de aplicação."],
      relatedServices: ["shield", "firewall-manager", "cloudfront", "vpc"],
      officialLinks: [{ label: "Guia do AWS WAF", url: "https://docs.aws.amazon.com/waf/latest/developerguide/waf-chapter.html" }]
    }
  ]
};
