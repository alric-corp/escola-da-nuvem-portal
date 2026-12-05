import { boundary, link, resourceNode as resource, serviceNode as service } from "./graph.js";

const region = (box) => boundary("Região AWS", "region", box, "region");

const lake = {
  title: "Preparação e consulta de vendas no data lake",
  summary: "O Glue padroniza os arquivos e registra sua estrutura no Data Catalog. O Athena usa esse esquema para consultar os arquivos tratados no S3.",
  size: [772, 335],
  groups: [
    boundary("Preparação dos dados", "control", [12, 12, 747, 126]),
    boundary("Consulta dos dados", "control", [12, 157, 747, 166]),
  ],
  nodes: [
    resource("raw", "s3-bucket", "Dados brutos", 28, 53, "Amazon S3 · CSV", 158),
    service("etl", "glue", "Job do AWS Glue", 296, 53, "Padroniza vendas", 174),
    resource("curated", "s3-bucket", "Dados tratados", 562, 53, "Amazon S3 · Parquet", 181),
    resource("analyst", "users", "Equipe de estoque", 28, 194, "Consulta por período", 174),
    service("catalog", "glue", "Glue Data Catalog", 296, 194, "Metadados", 174),
    service("athena", "athena", "Amazon Athena", 562, 194, "SQL sobre arquivos", 181),
  ],
  edges: [
    link("raw", "etl", "Lê CSV"),
    link("etl", "curated", "Grava Parquet"),
    link("etl", "catalog", "Registra esquema", { fromSide: "bottom", toSide: "top", kind: "event", labelAt: [446, 151] }),
    link("athena", "catalog", "Esquema", { fromSide: "left", toSide: "right", kind: "event" }),
    link("curated", "athena", "Lê arquivos", { fromSide: "bottom", toSide: "top", labelAt: [702, 151] }),
    link("analyst", "athena", "Envia SQL", { fromSide: "bottom", toSide: "bottom", via: [[115, 297], [652.5, 297]], kind: "event" }),
  ],
  focus: {
    athena: "O Athena usa os metadados do Glue Data Catalog para ler as colunas dos arquivos tratados no S3 e calcular os totais pedidos pela equipe.",
    glue: "O job do AWS Glue transforma os CSV em Parquet e atualiza a definição da tabela no Data Catalog. O armazenamento dos arquivos continua no S3.",
  },
  lesson: {
    scenario: "As filiais enviam vendas em arquivos CSV com formatos de data diferentes. A equipe de estoque precisa consultar totais diários com uma estrutura comum.",
    steps: [
      "As filiais exportam os CSV para uma área de entrada no S3.",
      "O job do Glue padroniza as datas, grava o resultado em Parquet no S3 e atualiza os metadados da tabela no Data Catalog.",
      "A equipe envia SQL ao Athena, que consulta o catálogo e lê os arquivos tratados para calcular o total por loja.",
    ],
    result: "A equipe consulta os totais diretamente no data lake e reutiliza a estrutura preparada a cada nova carga.",
    limits: [
      "Ao adicionar arquivos, a equipe precisa manter a tabela do catálogo compatível com dados e partições.",
      "Nas consultas cobradas pelo volume lido, filtros de partição e seleção de colunas ajudam a reduzir a quantidade de dados examinada.",
    ],
    sources: [
      { label: "Integração e catálogo de dados no AWS Glue", url: "https://docs.aws.amazon.com/glue/latest/dg/what-is-glue.html" },
      { label: "Consultas com o Amazon Athena", url: "https://docs.aws.amazon.com/athena/latest/ug/what-is.html" },
    ],
  },
};

const redshift = {
  title: "Histórico de vendas no data warehouse",
  summary: "O Redshift carrega dados preparados em tabelas analíticas. Os painéis consultam essas tabelas para acompanhar indicadores históricos.",
  size: [834, 183],
  groups: [region([12, 12, 810, 159])],
  nodes: [
    resource("source", "s3-bucket", "Lotes preparados", 28, 63, "Vendas e produtos", 176),
    service("warehouse", "redshift", "Amazon Redshift", 317, 63, "Tabelas analíticas", 187),
    service("dashboard", "quick", "Quick Sight", 631, 63, "Painel de margens", 174),
  ],
  edges: [
    link("source", "warehouse", "Carga COPY"),
    link("warehouse", "dashboard", "Indicadores"),
  ],
  lesson: {
    scenario: "O comercial cruza vendas de vários anos com preços e categorias de produtos para calcular margem por mês.",
    steps: [
      "O processo consolida lotes de vendas e produtos no S3.",
      "O Redshift lê os lotes com COPY e carrega os registros nas tabelas de destino.",
      "O painel consulta os indicadores calculados no data warehouse.",
    ],
    result: "As consultas analíticas usam o histórico consolidado e deixam os bancos transacionais disponíveis para registrar pedidos.",
    limits: ["A carga requer tabelas de destino e permissões para ler o S3.", "Defina a frequência de atualização do painel de acordo com a cadência das cargas."],
    sources: [
      { label: "Carregar arquivos do S3 com COPY", url: "https://docs.aws.amazon.com/redshift/latest/dg/t_loading-tables-from-s3.html" },
      { label: "Guia do Amazon Redshift", url: "https://docs.aws.amazon.com/redshift/latest/mgmt/welcome.html" },
    ],
  },
};

const emr = {
  title: "Agregação de vendas com Apache Spark",
  summary: "Um job Spark no EMR Serverless divide o processamento entre workers e grava os totais semanais no S3.",
  size: [818, 184],
  groups: [region([12, 12, 794, 160])],
  nodes: [
    resource("input", "s3-bucket", "Vendas por loja", 28, 63, "Arquivos de origem", 173),
    service("spark", "emr", "EMR Serverless", 316, 63, "Job Apache Spark", 183),
    resource("output", "s3-bucket", "Vendas agregadas", 610, 63, "Totais semanais", 173),
  ],
  edges: [link("input", "spark", "Lê em paralelo"), link("spark", "output", "Grava totais")],
  lesson: {
    scenario: "Uma rede varejista já tem código Spark e precisa consolidar milhões de transações de várias lojas durante a madrugada.",
    steps: [
      "A equipe envia o job Spark com uma função IAM que permite ler a entrada e gravar a saída.",
      "O EMR Serverless fornece capacidade ao job, que divide a leitura e agrupa as vendas por semana e loja.",
      "O código grava os arquivos agregados no S3, prontos para o relatório da manhã.",
    ],
    result: "A rede reaproveita seu processamento distribuído sem administrar um cluster nesse modo de execução.",
    limits: ["O job ainda precisa de código, permissões e configurações de execução adequadas.", "EMR também oferece outros modos, incluindo clusters em EC2, com escolhas operacionais diferentes."],
    sources: [
      { label: "Execução de jobs no EMR Serverless", url: "https://docs.aws.amazon.com/emr/latest/EMR-Serverless-UserGuide/emr-serverless.html" },
      { label: "Visão geral do Amazon EMR", url: "https://docs.aws.amazon.com/emr/latest/ManagementGuide/emr-what-is-emr.html" },
    ],
  },
};

const kinesis = {
  title: "Posições de veículos em processamento contínuo",
  summary: "A aplicação publica posições no Kinesis Data Streams. O Lambda lê lotes do fluxo e calcula alertas de desvio.",
  size: [1027, 183],
  groups: [region([225, 12, 790, 159])],
  nodes: [
    resource("producer", "app", "Sistema de frota", 15, 63, "Publica posições", 168),
    service("stream", "kinesis", "Kinesis Data Streams", 248, 63, "Registros em shards", 207),
    service("consumer", "lambda", "AWS Lambda", 537, 63, "Calcula desvios", 167),
    resource("alerts", "app", "Painel da operação", 775, 63, "Recebe alertas", 209),
  ],
  edges: [
    link("producer", "stream", "Registros"),
    link("stream", "consumer", "Lotes"),
    link("consumer", "alerts", "Desvios"),
  ],
  lesson: {
    scenario: "A expedição precisa agir quando um caminhão deixa a rota. Um arquivo consolidado no fim do dia chegaria tarde demais.",
    steps: [
      "O sistema publica cada posição no fluxo com uma chave de partição baseada no identificador do veículo.",
      "O mapeamento de origem do Lambda lê registros do stream em lotes e invoca a função.",
      "A função avalia cada trajeto e envia os desvios detectados ao painel da operação.",
    ],
    result: "A expedição acompanha os eventos com baixa latência, enquanto consumidores autorizados podem reler os registros dentro da retenção.",
    limits: ["O fluxo retém registros pelo período configurado. Para arquivo de longo prazo, use um destino persistente.", "A ordenação é por shard. O consumidor deve lidar com reprocessamento conforme sua política de falhas."],
    sources: [
      { label: "Amazon Kinesis Data Streams", url: "https://docs.aws.amazon.com/streams/latest/dev/introduction.html" },
      { label: "Ler registros do Kinesis com o Lambda", url: "https://docs.aws.amazon.com/lambda/latest/dg/with-kinesis.html" },
    ],
  },
};

const speech = {
  type: "process",
  title: "De uma aula gravada a uma narração em outro idioma",
  summary: "Transcribe passa de áudio para texto. Translate muda o idioma do texto. Polly sintetiza a narração a partir do texto traduzido.",
  size: [814, 286],
  groups: [region([12, 12, 790, 262])],
  nodes: [
    resource("original", "s3-object", "Áudio original", 28, 60, "Aula no Amazon S3", 167),
    service("transcribe", "transcribe", "Amazon Transcribe", 307, 60, "Fala → texto", 183),
    service("translate", "translate", "Amazon Translate", 604, 60, "Texto → outro idioma", 179),
    service("polly", "polly", "Amazon Polly", 604, 190, "Texto → fala", 179),
    resource("audio", "s3-object", "Narração traduzida", 307, 190, "Áudio no Amazon S3", 183),
  ],
  edges: [
    link("original", "transcribe", "Áudio em PT"),
    link("transcribe", "translate", "Texto revisado"),
    link("translate", "polly", "Texto em inglês", { fromSide: "bottom", toSide: "top", labelAt: [726, 154] }),
    link("polly", "audio", "Áudio sintetizado", { fromSide: "left", toSide: "right" }),
  ],
  focus: {
    transcribe: "O Transcribe reconhece a fala na gravação e devolve texto em português. A equipe revisa termos técnicos antes de traduzir.",
    translate: "O Translate recebe a transcrição revisada como texto e devolve uma versão escrita em inglês.",
    polly: "O Polly lê a versão escrita em inglês com uma voz compatível selecionada pela aplicação.",
  },
  lesson: {
    scenario: "Uma escola quer oferecer a transcrição em português e uma versão narrada em inglês de uma aula gravada.",
    steps: [
      "Um trabalho do Amazon Transcribe lê a gravação no S3. A equipe revisa a transcrição no idioma original.",
      "A aplicação envia o texto revisado ao Amazon Translate e obtém a tradução escrita em inglês.",
      "Depois de conferir a tradução, a aplicação chama o Amazon Polly com uma voz compatível. O áudio sintetizado é armazenado no S3.",
    ],
    result: "Os alunos podem ler a transcrição original e ouvir a narração traduzida.",
    limits: ["As setas representam dados entregues pelo fluxo da aplicação. Cada etapa é acionada separadamente.", "A escola deve revisar transcrição, tradução e pronúncia antes de publicar."],
    sources: [
      { label: "Reconhecimento de fala com Amazon Transcribe", url: "https://docs.aws.amazon.com/transcribe/latest/dg/what-is.html" },
      { label: "Tradução de texto com Amazon Translate", url: "https://docs.aws.amazon.com/translate/latest/dg/what-is.html" },
      { label: "Síntese de fala com Amazon Polly", url: "https://docs.aws.amazon.com/polly/latest/dg/what-is.html" },
    ],
  },
};

const rekognition = {
  title: "Triagem de fotos enviadas a um site",
  summary: "O envio ao S3 aciona uma função Lambda. O Rekognition classifica a imagem e a função encaminha casos sinalizados à equipe de moderação.",
  size: [835, 295],
  groups: [
    region([12, 12, 811, 271]),
    boundary("Serviços de processamento", "control", [294, 52, 515, 109]),
  ],
  nodes: [
    resource("photos", "s3-bucket", "Fotos enviadas", 28, 91, "Bucket Amazon S3", 172),
    service("app", "lambda", "AWS Lambda", 316, 91, "Coordena a triagem", 168),
    service("vision", "rekognition", "Amazon Rekognition", 599, 91, "Rótulos de moderação", 192),
    resource("review", "users", "Revisão humana", 316, 198, "Fotos sinalizadas", 168),
  ],
  edges: [
    link("photos", "app", "Novo objeto", { kind: "event" }),
    link("app", "vision", "API e resultado", { both: true }),
    link("app", "review", "Encaminha", { fromSide: "bottom", toSide: "top", labelAt: [449, 180] }),
  ],
  lesson: {
    scenario: "Um site recebe fotos dos usuários e precisa encaminhar imagens potencialmente impróprias à equipe de moderação.",
    steps: [
      "Uma notificação de novo objeto no S3 aciona a função Lambda.",
      "A função chama a API de moderação do Rekognition com a referência da foto. O serviço devolve os rótulos detectados e seus níveis de confiança.",
      "A função aplica os critérios do site e envia os casos sinalizados à revisão humana.",
    ],
    result: "A equipe concentra a atenção nas fotos que exigem avaliação.",
    limits: ["O nível de confiança orienta a triagem. A aplicação define os critérios e a equipe valida casos de impacto.", "Esse fluxo classifica conteúdo visual. Para extrair os campos de um recibo, use uma API de análise de documentos, como a do Textract."],
    sources: [{ label: "Moderação de conteúdo com o Amazon Rekognition", url: "https://docs.aws.amazon.com/rekognition/latest/dg/moderation.html" }],
  },
};

const textract = {
  type: "process",
  title: "Extração e conferência de dados de recibos",
  summary: "O Textract devolve campos estruturados a partir do recibo digitalizado. O financeiro confere resultados de baixa confiança antes de registrar a despesa.",
  size: [825, 176],
  nodes: [
    resource("receipt", "s3-object", "Recibo digitalizado", 18, 55, "Objeto no Amazon S3", 181),
    service("extract", "textract", "Amazon Textract", 319, 55, "AnalyzeExpense", 174),
    resource("review", "users", "Conferência", 622, 55, "Equipe financeira", 183),
  ],
  edges: [link("receipt", "extract", "Lê documento"), link("extract", "review", "Campos extraídos")],
  lesson: {
    scenario: "O financeiro recebe recibos digitalizados e precisa registrar fornecedor, data e valor com menos digitação manual.",
    steps: [
      "O sistema guarda a imagem do recibo no S3 e chama AnalyzeExpense com a referência do objeto.",
      "O Textract retorna os campos extraídos e os níveis de confiança.",
      "A aplicação organiza os campos na tela de conferência para a equipe corrigir resultados incertos.",
    ],
    result: "O sistema financeiro recebe dados estruturados a partir de documentos digitalizados.",
    limits: ["A qualidade da imagem e o formato do documento afetam o reconhecimento.", "Documentos maiores ou de várias páginas podem exigir operações assíncronas compatíveis."],
    sources: [
      { label: "Análise de recibos com o Amazon Textract", url: "https://docs.aws.amazon.com/textract/latest/dg/analyzing-document-expense.html" },
      { label: "Operações síncronas e assíncronas do Amazon Textract", url: "https://docs.aws.amazon.com/textract/latest/dg/how-it-works.html" },
    ],
  },
};

const cloudformation = {
  type: "process",
  title: "Um modelo para provisionar a fila e a função",
  summary: "O CloudFormation lê o modelo declarativo e cria os recursos descritos na pilha de cada ambiente.",
  size: [833, 294],
  groups: [boundary("Recursos da pilha do ambiente", "control", [582, 12, 238, 270])],
  nodes: [
    resource("template", "document", "Modelo declarativo", 17, 117, "YAML ou JSON", 182),
    service("stack", "cloudformation", "AWS CloudFormation", 311, 117, "Pilha do ambiente", 202),
    service("queue", "sqs", "Fila Amazon SQS", 605, 55, "Pedidos do ambiente", 193),
    service("function", "lambda", "Função Lambda", 605, 179, "Processa pedidos", 193),
  ],
  edges: [
    link("template", "stack", "Declaração", { kind: "event" }),
    link("stack", "queue", "Cria fila", { kind: "event", via: [[557, 149.5], [557, 87.5]], labelAt: [556, 77] }),
    link("stack", "function", "Cria função", { kind: "event", via: [[557, 149.5], [557, 211.5]], labelAt: [550, 230] }),
  ],
  lesson: {
    scenario: "Uma equipe precisa reproduzir a infraestrutura de processamento de pedidos nos ambientes de desenvolvimento e produção.",
    steps: [
      "O modelo descreve a fila, a função, as permissões da função e o vínculo para consumir mensagens.",
      "A equipe fornece parâmetros próprios de desenvolvimento ao criar a primeira pilha.",
      "O CloudFormation provisiona os recursos do modelo. Para produção, a equipe cria outra pilha a partir do mesmo modelo.",
    ],
    result: "Os ambientes seguem a mesma definição e podem ser atualizados de forma repetível.",
    limits: ["Revise o conjunto de alterações antes de atualizar a pilha. Algumas alterações podem substituir recursos.", "O modelo precisa declarar as permissões e integrações que o cenário requer. O diagrama mostra os recursos principais da pilha."],
    sources: [{ label: "Modelos, pilhas e conjuntos de alterações do CloudFormation", url: "https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/cloudformation-overview.html" }],
  },
};

const systemsManager = {
  type: "process",
  title: "Atualização de instâncias gerenciadas",
  summary: "O Patch Manager usa uma política com horários e critérios de atualização para verificar e instalar patches em instâncias compatíveis.",
  size: [846, 177],
  nodes: [
    resource("policy", "document", "Política de patches", 18, 55, "Horário e critérios", 185),
    service("patch", "systems-manager", "Patch Manager", 338, 55, "Systems Manager", 182),
    resource("fleet", "instance", "Instâncias EC2", 638, 55, "Nós gerenciados", 187),
  ],
  edges: [
    link("policy", "patch", "Configura", { kind: "event" }),
    link("patch", "fleet", "Verifica e instala", { kind: "event" }),
  ],
  lesson: {
    scenario: "A equipe de operações precisa aplicar patches de segurança às instâncias Linux em horários de menor uso.",
    steps: [
      "A equipe seleciona os nós gerenciados e configura a política de patches com o horário e os critérios de aprovação.",
      "O Patch Manager verifica os nós e instala atualizações elegíveis conforme a política.",
      "Operações consulta a conformidade de patches e investiga os nós com falhas ou pendências.",
    ],
    result: "A equipe aplica e acompanha as atualizações da frota de maneira coordenada.",
    limits: ["Os nós precisam atender aos pré-requisitos do Systems Manager e do Patch Manager.", "Alguns patches podem exigir reinicialização. Considere o impacto na aplicação ao definir o horário."],
    sources: [{ label: "AWS Systems Manager Patch Manager", url: "https://docs.aws.amazon.com/systems-manager/latest/userguide/patch-manager.html" }],
  },
};

const config = {
  type: "process",
  title: "Avaliação de acesso público aos buckets",
  summary: "O AWS Config registra a configuração do bucket. A regra avalia se a configuração analisada permite leitura pública.",
  size: [850, 178],
  nodes: [
    resource("bucket", "s3-bucket", "Bucket Amazon S3", 17, 55, "Configuração", 190),
    service("recorder", "config", "Gravador do Config", 332, 55, "Histórico de alterações", 190),
    service("rule", "config", "Regra do Config", 655, 55, "Avalia leitura pública", 177),
  ],
  edges: [
    link("bucket", "recorder", "Registra alterações", { kind: "event" }),
    link("recorder", "rule", "Avalia configuração", { kind: "event" }),
  ],
  lesson: {
    scenario: "O time de conformidade quer identificar buckets de produção com leitura pública e consultar como estavam configurados.",
    steps: [
      "O gravador do AWS Config registra a configuração dos buckets monitorados e alterações posteriores.",
      "A regra gerenciada S3_BUCKET_PUBLIC_READ_PROHIBITED avalia as configurações de Block Public Access, a política do bucket e a ACL.",
      "A equipe consulta os resultados e o histórico para investigar e tratar recursos sinalizados.",
    ],
    result: "A equipe identifica quais configurações exigem atenção e tem evidência para acompanhar mudanças.",
    limits: ["A regra avalia conformidade. Remediação automática é uma configuração separada.", "O histórico observado começa com a ativação do gravador para o tipo de recurso."],
    sources: [
      { label: "Como o AWS Config monitora configurações", url: "https://docs.aws.amazon.com/config/latest/developerguide/how-does-config-work.html" },
      { label: "Regra para leitura pública em buckets", url: "https://docs.aws.amazon.com/config/latest/developerguide/s3-bucket-public-read-prohibited.html" },
    ],
  },
};

const dms = {
  title: "Migração de pedidos de MySQL para Amazon RDS",
  summary: "Uma tarefa do AWS DMS copia os dados existentes e replica alterações até a equipe validar a virada para o RDS.",
  size: [907, 212],
  groups: [
    boundary("Datacenter local", "zone", [12, 12, 231, 188]),
    region([302, 12, 593, 188]),
  ],
  nodes: [
    resource("source", "data-center", "MySQL de origem", 30, 73, "Pedidos da loja", 192),
    service("task", "dms", "AWS DMS", 367, 73, "Tarefa de migração", 175),
    service("target", "rds", "RDS para MySQL", 694, 73, "Banco de destino", 178),
  ],
  edges: [
    link("source", "task", "Linhas e alterações", { kind: "replication" }),
    link("task", "target", "Carga e CDC", { kind: "replication" }),
  ],
  lesson: {
    scenario: "Uma loja quer migrar seu banco MySQL para o RDS enquanto continua registrando pedidos no banco de origem.",
    steps: [
      "A equipe configura a tarefa do DMS com acesso aos dois bancos e prepara a origem para captura de alterações (CDC).",
      "A tarefa faz a carga inicial e aplica as alterações capturadas após o início da carga das tabelas.",
      "Após validar o destino, a equipe pausa gravações na origem, aguarda as últimas transações e muda a conexão da aplicação para o RDS.",
    ],
    result: "A aplicação passa a registrar pedidos no banco gerenciado depois de uma janela de virada planejada.",
    limits: ["A captura de alterações exige configurações e permissões compatíveis na origem.", "A replicação pode ter atraso. A equipe valida os dados e determina a janela de interrupção antes da virada."],
    sources: [
      { label: "Carga inicial e CDC no AWS DMS", url: "https://docs.aws.amazon.com/dms/latest/userguide/CHAP_Introduction.HighLevelView.html" },
      { label: "Requisitos de uma origem MySQL no AWS DMS", url: "https://docs.aws.amazon.com/dms/latest/userguide/CHAP_Source.MySQL.html" },
    ],
  },
};

const mgn = {
  title: "Migração de um servidor com teste e virada",
  summary: "O AWS Transform MGN replica os discos para uma área de preparação. A equipe lança instâncias distintas para validar e para assumir o tráfego.",
  size: [949, 331],
  groups: [
    boundary("Datacenter local", "zone", [12, 12, 226, 305]),
    region([294, 12, 643, 305]),
    boundary("Replicação gerenciada", "control", [317, 73, 240, 195]),
    boundary("Instâncias de destino", "control", [692, 55, 225, 247]),
  ],
  nodes: [
    resource("source", "data-center", "Servidor do ERP", 30, 137, "Origem ainda ativa", 179),
    service("staging", "transform-mgn", "AWS Transform MGN", 335, 137, "Prepara cópia do disco", 204),
    resource("test", "instance", "EC2 de teste", 711, 95, "Validação da equipe", 181),
    resource("cutover", "instance", "EC2 de destino", 711, 211, "Virada de produção", 181),
  ],
  edges: [
    link("source", "staging", "Blocos dos discos", { kind: "replication" }),
    link("staging", "test", "Lança teste", { kind: "event", via: [[629, 169.5], [629, 127.5]], labelAt: [632, 117] }),
    link("staging", "cutover", "Lança na virada", { kind: "event", via: [[629, 169.5], [629, 243.5]], labelAt: [626, 232] }),
  ],
  lesson: {
    scenario: "Uma empresa precisa mover o servidor do ERP para o EC2 e quer validar a aplicação no destino antes da janela de migração.",
    steps: [
      "O MGN replica continuamente os discos do servidor de origem para a área de preparação na AWS.",
      "A equipe lança uma instância de teste a partir da cópia e verifica aplicação, dependências e conectividade.",
      "Na janela planejada, a equipe lança uma instância de virada atualizada a partir da replicação, valida o destino e muda o acesso do ERP.",
    ],
    result: "O ERP passa a executar na AWS após validação em uma instância separada.",
    limits: ["As alterações da origem continuam a ser replicadas para a área de preparação. A instância de teste é uma cópia para validação.", "A equipe precisa planejar dependências, tempo de indisponibilidade e a troca do acesso à aplicação."],
    sources: [
      { label: "Replicação e migração com AWS Transform MGN", url: "https://docs.aws.amazon.com/mgn/latest/ug/what-is-mgn.html" },
      { label: "Instâncias de teste e de virada", url: "https://docs.aws.amazon.com/mgn/latest/ug/launching-target-servers.html" },
    ],
  },
};

export const dataDiagrams = {
  athena: lake,
  glue: lake,
  redshift,
  emr,
  kinesis,
  transcribe: speech,
  translate: speech,
  polly: speech,
  rekognition,
  textract,
  cloudformation,
  "systems-manager": systemsManager,
  config,
  dms,
  "transform-mgn": mgn,
};
