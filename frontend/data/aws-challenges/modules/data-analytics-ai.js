import { challengeSummary } from "../catalog.js";

export const dataAnalyticsAiSummary = {
  id: "clf-dados-analytics-ia",
  version: 1,
  title: "Dados, Analytics e inteligência artificial",
  task: "3.7",
  secondaryTasks: [],
  domainId: "tecnologia-servicos",
  domain: "Tecnologia e serviços da nuvem",
  description: "Escolha serviços de Analytics e IA para dez pedidos de uma loja virtual, em duas estações.",
  icon: ["categories", "analytics"],
  related: [
    "s:athena", "s:kinesis", "s:glue", "s:redshift", "s:quick",
    "s:sagemaker-ai", "s:rekognition", "s:comprehend", "s:lex", "s:polly",
    "f:analytics-e-ia", "f:machine-learning-e-ia", "c:analytics-aws",
  ],
};

const services = [
  { id: "glue", name: "AWS Glue", role: "O AWS Glue cataloga dados e executa tarefas de integração e preparação." },
  { id: "lex", name: "Amazon Lex", role: "O Amazon Lex reconhece intenções e conduz conversas por voz ou texto." },
  { id: "athena", name: "Amazon Athena", role: "O Amazon Athena executa consultas interativas sobre dados, inclusive arquivos no Amazon S3." },
  { id: "rekognition", name: "Amazon Rekognition", role: "O Amazon Rekognition oferece capacidades de análise de imagens e vídeos." },
  { id: "quick", name: "AWS Quick Sight", role: "O AWS Quick Sight cria análises e publica painéis interativos." },
  { id: "kinesis", name: "Amazon Kinesis Data Streams", role: "O Amazon Kinesis Data Streams recebe e retém eventos para leitura pelos consumidores." },
  { id: "polly", name: "Amazon Polly", role: "O Amazon Polly sintetiza fala a partir de texto." },
  { id: "redshift", name: "Amazon Redshift", role: "O Amazon Redshift oferece um data warehouse gerenciado para armazenamento e análise com SQL." },
  { id: "comprehend", name: "Amazon Comprehend", role: "O Amazon Comprehend extrai informações como sentimento e frases-chave de textos." },
  { id: "sagemaker-ai", name: "Amazon SageMaker AI", role: "O Amazon SageMaker AI oferece ferramentas para criar, treinar e implantar modelos de machine learning." },
];

const analytics = [
  {
    id: "consulta-pontual",
    title: "Consulta pontual",
    description: "A equipe recebeu uma pergunta pontual sobre as devoluções de novembro. O histórico está em arquivos no Amazon S3.",
    criterion: "Consultar os arquivos do S3 no editor SQL do serviço, sem criar um job, abrir um notebook ou configurar uma sessão Spark ou um data warehouse.",
    service: "athena",
    feedback: "O Athena executa a consulta SQL sobre os arquivos no S3. A equipe pode investigar o histórico sem carregar os arquivos em tabelas de um data warehouse.",
    contrasts: {
      redshift: "O Redshift Spectrum pode consultar arquivos no S3 sem carregá-los em tabelas internas, a partir de um ambiente Redshift. A equipe quer dispensar essa configuração.",
      glue: "Uma sessão interativa Spark do Glue pode executar SQL. O pedido é fazer a consulta em um editor SQL, sem preparar essa sessão.",
      quick: "O Quick Sight pode visualizar resultados vindos do Athena. O que a equipe precisa neste cartão é executar a consulta SQL diretamente sobre os arquivos.",
    },
  },
  {
    id: "eventos-em-fluxo",
    title: "Eventos em fluxo",
    description: "A loja recebe eventos de checkout continuamente. Estoque e pós-venda processam o mesmo fluxo em ritmos diferentes.",
    criterion: "Receber e reter eventos em fluxo para consumidores independentes, com releitura durante a retenção.",
    service: "kinesis",
    feedback: "O Kinesis Data Streams recebe e retém os eventos. Os consumidores leem o fluxo e executam seu próprio processamento. Podem reler os registros ainda retidos.",
    contrasts: {
      glue: "O Glue pode transformar dados em streaming. Aqui a loja precisa do fluxo que recebe e retém os eventos para leitura pelas duas equipes.",
      redshift: "O Redshift pode consumir dados em streaming para análise. O pedido é manter o fluxo de origem disponível para consumidores independentes.",
    },
  },
  {
    id: "preparacao-catalogo",
    title: "Preparação e catálogo",
    description: "Os fornecedores enviam arquivos com datas e campos de preço em formatos diferentes.",
    criterion: "Catalogar as fontes e padronizar os campos em tarefas recorrentes de extração, transformação e carga (ETL).",
    service: "glue",
    feedback: "O Glue Data Catalog mantém os metadados das fontes. Os jobs do Glue realizam a preparação recorrente e gravam uma versão padronizada para uso posterior.",
    contrasts: {
      athena: "O Athena pode consultar os dados catalogados e gerar tabelas por SQL. O pedido reúne catálogo compartilhado e tarefas recorrentes de preparação.",
      kinesis: "O Kinesis Data Streams mantém registros em fluxo para os consumidores. A tarefa deste cartão cataloga os arquivos e padroniza os campos antes da carga.",
      quick: "O Quick Sight pode preparar dados para análises próprias. A equipe precisa catalogar fontes para uso compartilhado e publicar dados padronizados por meio de ETL.",
    },
  },
  {
    id: "armazem-analitico",
    title: "Armazém analítico",
    description: "Várias equipes cruzam dados de pedidos, produtos e regiões toda semana.",
    criterion: "Manter as tabelas em um data warehouse gerenciado e cruzá-las em consultas SQL recorrentes.",
    service: "redshift",
    feedback: "O Redshift armazena as tabelas do data warehouse e executa as consultas analíticas em SQL. O requisito inclui manter as tabelas para uso recorrente.",
    contrasts: {
      athena: "O Athena pode consultar e combinar dados mantidos no S3. Neste cartão, a equipe quer guardar e consultar as tabelas em um data warehouse gerenciado.",
      glue: "O Glue pode preparar e carregar os dados no Redshift. A escolha deste cartão é o repositório analítico que mantém e consulta as tabelas.",
    },
  },
  {
    id: "painel-interativo",
    title: "Painel interativo",
    description: "Os dados de vendas já estão preparados. Os gerentes querem comparar as regiões por conta própria.",
    criterion: "Publicar um painel interativo em que os gerentes possam filtrar os resultados por região.",
    service: "quick",
    feedback: "O AWS Quick Sight, componente de BI do AWS Quick, publica painéis e permite que os gerentes filtrem as visualizações. O guia CLF-C02 lista a plataforma como Amazon Quick.",
    contrasts: {
      athena: "O Athena pode fornecer os resultados SQL usados pelo painel. Quem publica a visualização compartilhada com filtros é o Quick Sight.",
      redshift: "O Redshift pode fornecer os dados analíticos do painel. A necessidade aqui é publicar a visualização interativa para o time comercial.",
    },
  },
];

const artificialIntelligence = [
  {
    id: "modelo-proprio",
    title: "Modelo próprio",
    description: "A loja tem um histórico de pedidos rotulados como devolvidos ou mantidos. A aplicação precisa prever novas devoluções.",
    criterion: "Treinar e avaliar um modelo próprio com dados tabulares rotulados e implantar a inferência.",
    service: "sagemaker-ai",
    feedback: "Os exemplos rotulados servem para treinar e avaliar o modelo. Com o SageMaker AI, a equipe pode implantar esse modelo para que a aplicação solicite previsões.",
    contrasts: {
      rekognition: "O Rekognition também pode treinar rótulos personalizados para imagens. A equipe quer prever devoluções usando os campos tabulares dos pedidos.",
      comprehend: "O Comprehend também permite modelos personalizados de classificação e entidades para documentos. O pedido é treinar um modelo de previsão com dados tabulares.",
    },
  },
  {
    id: "objetos-em-fotos",
    title: "Objetos em fotos",
    description: "A equipe quer etiquetar as fotos do catálogo por objetos comuns, como bicicletas.",
    criterion: "Detectar objetos pela API pronta, sem escolher ou treinar um modelo nem configurar um endpoint próprio de inferência.",
    service: "rekognition",
    feedback: "A detecção de rótulos do Rekognition reconhece objetos e cenas em imagens com modelos prontos. O cenário usa rótulos gerais do serviço.",
    contrasts: {
      "sagemaker-ai": "Com o SageMaker JumpStart, a equipe pode escolher um modelo pré-treinado e implantá-lo em um endpoint. Aqui basta chamar a operação pronta de detecção de rótulos.",
      comprehend: "O Comprehend extrai características de textos, como sentimento. Este pedido começa com as fotos e precisa detectar os objetos que elas retratam.",
    },
  },
  {
    id: "texto-das-avaliacoes",
    title: "Texto das avaliações",
    description: "A equipe quer entender o tom e os assuntos citados nas avaliações escritas.",
    criterion: "Extrair sentimento e frases-chave pela API pronta, sem escolher ou treinar um modelo nem configurar um endpoint próprio de inferência.",
    service: "comprehend",
    feedback: "O Comprehend oferece análise de sentimento e extração de frases-chave a partir do texto das avaliações, usando recursos já treinados.",
    contrasts: {
      "sagemaker-ai": "Com o SageMaker JumpStart, a equipe pode escolher um modelo pré-treinado e implantá-lo em um endpoint. O pedido é chamar as operações prontas de sentimento e frases-chave.",
      lex: "O Lex interpreta o que uma pessoa quer em uma conversa. Este pedido usa avaliações existentes para extrair o sentimento e as frases-chave.",
      rekognition: "O Rekognition pode detectar texto em imagens. Neste cartão, as avaliações já são texto e precisam de análise de linguagem.",
    },
  },
  {
    id: "dialogo-rastreamento",
    title: "Diálogo de rastreamento",
    description: "O cliente pede para rastrear uma entrega. A aplicação da loja consulta o status quando recebe o número do pedido.",
    criterion: "Reconhecer a intenção em voz ou texto e coletar o número do pedido em um diálogo.",
    service: "lex",
    feedback: "O Lex gerencia o diálogo, reconhece a intenção de rastrear e pode perguntar pelo número do pedido. A aplicação usa esse dado para consultar o status.",
    contrasts: {
      polly: "O Polly pode dar voz às mensagens do atendimento. O cartão exige também reconhecer a intenção e conduzir o diálogo.",
      comprehend: "O Comprehend pode extrair informações de texto. A tarefa exige gerenciar os turnos da conversa e coletar o número do pedido.",
    },
  },
  {
    id: "narracao-roteiro",
    title: "Narração de um roteiro",
    description: "A equipe de acessibilidade já escreveu um roteiro que explica como devolver um produto. A loja quer reproduzir sua narração na página.",
    criterion: "Converter o roteiro escrito em áudio de fala, sem configurar um diálogo.",
    service: "polly",
    feedback: "O Polly transforma o roteiro existente em fala para que a loja possa reproduzir o áudio.",
    contrasts: {
      lex: "O Lex pode usar fala em um bot quando há um diálogo. Aqui o roteiro já está pronto e a necessidade é converter o texto em áudio.",
      comprehend: "O Comprehend extrai informações de um texto. O cartão pede a síntese da narração que será reproduzida na página.",
    },
  },
];

const cards = [
  ...analytics.map((card) => ({ ...card, title: "Analytics · " + card.title })),
  ...artificialIntelligence.map((card) => ({ ...card, title: "IA e ML · " + card.title })),
];

const options = services.map(({ id, name }) => ({ id, name, icon: ["services", id] }));
const requirements = Object.fromEntries(cards.map(({ id, title, criterion }) => [id, { label: title, text: criterion }]));
const slots = cards.map(({ id, title, description, service, feedback, contrasts }) => ({
  id, title, description, requirements: [id],
  assessments: Object.fromEntries(services.map(({ id: optionId, role }) => [
    optionId,
    {
      fails: optionId === service ? [] : [id],
      explanation: optionId === service ? feedback : (contrasts[optionId] ?? role),
    },
  ])),
}));

export const dataAnalyticsAi = {
  ...(challengeSummary(dataAnalyticsAiSummary.id) ?? dataAnalyticsAiSummary),
  factsCheckedAt: "2026-12-14",
  taskDescription: "Identificar serviços de Analytics, machine learning e inteligência artificial na AWS.",
  scenario: "A Loja Travessia recebeu pedidos das equipes de dados e atendimento. Na estação Analytics, escolha como consultar, processar eventos, preparar e apresentar os dados da loja. Na estação IA e ML, escolha entre treinar um modelo próprio e usar capacidades especializadas.",
  assumptions: [
    ["Estações independentes", "Os cartões descrevem pedidos separados da mesma loja fictícia. Você pode responder na ordem que preferir."],
    ["Entradas disponíveis", "Os arquivos de pedidos, os eventos de checkout, as fotos e os textos existem no cenário. Cada cartão descreve o resultado que a equipe precisa obter."],
  ],
  layout: {
    kind: "cards", pieceUse: "reusable",
    title: "Escolha um serviço por cartão",
    paletteTitle: "Serviços da AWS",
    choiceLabel: "Escolher serviço",
    reuseNote: "Um serviço pode ser escolhido em mais de um cartão.",
  },
  options, slots, requirements,
  hints: [
    "Em Analytics, identifique quem executa a consulta, quem recebe o fluxo, quem prepara os dados, quem mantém as tabelas e quem publica o painel.",
    "Em IA e ML, identifique a entrada, o resultado esperado e se a equipe precisa treinar um modelo próprio.",
  ],
  explanations: [
    ["Analytics", "Uma arquitetura pode usar vários serviços ao mesmo tempo. Os cartões atribuem cada responsabilidade à capacidade que atende ao requisito decisivo."],
    ["IA e ML", "Distinguir as entradas ajuda a escolher: foto para objetos, avaliação escrita para sentimento, fala ou texto para diálogo e roteiro para gerar áudio. O pedido de prever devoluções exige um modelo treinado com dados da loja."],
  ],
  references: [
    ["Guia CLF-C02 · tarefa 3.7", "https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain3.html#cloud-practitioner-02-task3.7"],
    ["Serviços no escopo CLF-C02", "https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/clf-02-in-scope-services.html"],
    ["Amazon Athena", "https://docs.aws.amazon.com/athena/latest/ug/what-is.html"],
    ["Amazon Kinesis Data Streams", "https://docs.aws.amazon.com/streams/latest/dev/introduction.html"],
    ["AWS Glue", "https://docs.aws.amazon.com/glue/latest/dg/what-is-glue.html"],
    ["AWS Glue · SQL em sessões interativas", "https://docs.aws.amazon.com/glue/latest/dg/interactive-sessions-magics.html"],
    ["Amazon Redshift", "https://docs.aws.amazon.com/redshift/latest/mgmt/welcome.html"],
    ["Amazon Redshift Spectrum", "https://docs.aws.amazon.com/redshift/latest/dg/c-using-spectrum.html"],
    ["AWS Quick Sight", "https://docs.aws.amazon.com/quick/latest/userguide/quick-bi.html"],
    ["Amazon SageMaker AI", "https://docs.aws.amazon.com/sagemaker/latest/dg/whatis.html"],
    ["SageMaker JumpStart · implantação de modelos", "https://docs.aws.amazon.com/sagemaker/latest/dg/jumpstart-deploy.html"],
    ["Amazon Rekognition", "https://docs.aws.amazon.com/rekognition/latest/dg/what-is.html"],
    ["Amazon Comprehend", "https://docs.aws.amazon.com/comprehend/latest/dg/what-is.html"],
    ["Amazon Lex", "https://docs.aws.amazon.com/lexv2/latest/dg/what-is.html"],
    ["Amazon Polly", "https://docs.aws.amazon.com/polly/latest/dg/what-is.html"],
  ],
};
