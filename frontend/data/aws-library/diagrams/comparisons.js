import { boundary, link, resourceNode, serviceNode } from "./graph.js";

const laneWidth = 248;
const width = 206;
const resource = (id, label, subtitle, y, x = 21, w = width) => resourceNode(id, id, label, x, y, subtitle, w);
const service = (id, label, subtitle, y, x = 21, w = width) => serviceNode(id, id, label, x, y, subtitle, w);
const down = (from, to, label, kind) => link(from, to, label, {
  fromSide: "bottom", toSide: "top", kind,
});
const vertical = (start, end, action, kind) => ({
  nodes: [start, end], edges: [down(start.id, end.id, action, kind)],
});
const sequence = (start, middle, end, actions) => ({
  nodes: [start, middle, end],
  edges: [down(start.id, middle.id, actions[0]), down(middle.id, end.id, actions[1])],
});
const branch = (from, a, b, label) => {
  const center = from.box[0] + from.box[2] / 2;
  const y = 200;
  return {
    nodes: [from, a, b],
    edges: [a, b].map((node) => {
      const x = node.box[0] + node.box[2] / 2;
      return link(from.id, node.id, label, {
        fromSide: "bottom", toSide: "top", via: [[center, y], [x, y]], labelAt: [x, y - 9],
      });
    }),
  };
};

export const comparisonBlueprints = {
  "computacao-elastica": {
    title: "Quem executa a aplicação?",
    summary: "A máquina virtual dá controle do sistema convidado. Lambda executa uma função por invocação, Fargate fornece computação para contêineres e Beanstalk gerencia o ambiente de uma aplicação.",
    lanes: {
      ec2: vertical(resource("client", "Usuário", "Acessa a aplicação", 79), service("ec2", "Amazon EC2", "Equipe administra o SO", 227), "HTTP"),
      lambda: vertical(resource("app", "Origem do evento", "Requisição ou evento", 79), service("lambda", "AWS Lambda", "Executa a função", 227), "Invoca"),
      fargate: vertical(service("ecs", "Amazon ECS ou EKS", "Orquestra os contêineres", 79), service("fargate", "AWS Fargate", "Executa tarefa ou pod", 227), "Agenda"),
      "elastic-beanstalk": vertical(service("elastic-beanstalk", "Elastic Beanstalk", "Publica o pacote", 79), service("ec2", "Ambiente com EC2", "Executa a aplicação", 227), "Provisiona", "event"),
    },
  },
  "armazenamento-aws": {
    title: "Objetos, blocos e arquivos no percurso do dado",
    summary: "O S3 recebe operações de objeto, o EBS expõe um volume para a instância e o EFS oferece arquivos compartilhados para clientes NFS. O armazenamento local pertence ao host da instância.",
    lanes: {
      s3: vertical(resource("app", "Aplicação", "Identifica a chave", 79), resource("s3-bucket", "Bucket Amazon S3", "Objeto e metadados", 227), "PUT / GET"),
      ebs: vertical(resource("instance", "Instância EC2", "Sistema operacional", 79), service("ebs", "Volume Amazon EBS", "Blocos na mesma AZ", 227), "Volume anexado"),
      efs: {
        nodes: [
          resource("instance", "EC2 A", "", 79, 10, 108),
          { ...resource("instance", "EC2 B", "", 79, 130, 108), id: "instance-b" },
          service("efs", "Sistema Amazon EFS", "Arquivos compartilhados", 227),
        ],
        edges: [
          link("instance", "efs", "NFS", { fromSide: "bottom", toSide: "top", via: [[64, 197], [124, 197]], labelAt: [63, 188] }),
          link("instance-b", "efs", "NFS", { fromSide: "bottom", toSide: "top", via: [[184, 197], [124, 197]], labelAt: [185, 188] }),
        ],
      },
      "instance-store": vertical(resource("instance", "Instância EC2", "Aplicação temporária", 79),
        resource("instance-store", "Disco do host", "Dados efêmeros", 227), "Acesso local"),
    },
  },
  "mensageria-e-eventos": {
    title: "Distribuição, consumo e roteamento",
    summary: "O SNS envia a cada inscrição, o SQS mantém trabalho para consumo e o EventBridge usa regras sobre eventos. Step Functions coordena as etapas de um workflow.",
    lanes: {
      sns: branch(service("sns", "Tópico Amazon SNS", "Recebe a publicação", 79),
        resource("queue", "Fila A", "", 227, 10, 108),
        { ...resource("queue", "Fila B", "", 227, 130, 108), id: "queue-b" }, "Envia"),
      sqs: vertical(resource("queue", "Fila Amazon SQS", "Retém mensagens", 79),
        service("lambda", "Consumidor Lambda", "Consulta a fila", 227), "Entrega do lote"),
      eventbridge: branch(service("eventbridge", "Amazon EventBridge", "Barramento e regras", 79),
        resource("queue", "Fila", "", 227, 10, 108),
        service("lambda", "Função", "", 227, 130, 108), "Filtra"),
      "step-functions": vertical(service("step-functions", "Step Functions", "Mantém estado", 79),
        service("lambda", "Tarefa Lambda", "Retorna o resultado", 227), "Orquestra"),
    },
  },
  "cloudwatch-cloudtrail-config-x-ray": {
    title: "O que cada ferramenta observa",
    summary: "Métricas, chamadas de API, mudanças de configuração e rastros distribuídos respondem a perguntas diferentes sobre a mesma aplicação.",
    lanes: {
      cloudwatch: vertical(resource("app", "Aplicação e recursos", "Métricas e logs", 79),
        service("cloudwatch", "Amazon CloudWatch", "Painel e alarmes", 227), "Coleta"),
      cloudtrail: vertical(resource("users", "Usuário ou função", "Chamadas de API", 79),
        service("cloudtrail", "AWS CloudTrail", "Registra ações", 227), "Eventos"),
      config: vertical(resource("instance", "Recurso AWS", "Configuração", 79),
        service("config", "AWS Config", "Histórico e regras", 227), "Avalia", "event"),
      "x-ray": vertical(resource("app", "Requisição", "Passa por serviços", 79),
        service("x-ray", "AWS X-Ray", "Rastro distribuído", 227), "Segmentos"),
    },
  },
  "guardduty-inspector-macie-security-hub": {
    title: "De onde vem cada descoberta de segurança?",
    summary: "GuardDuty procura sinais de ameaças, Inspector encontra vulnerabilidades e Macie descobre dados sensíveis no S3. Security Hub reúne e prioriza sinais de diferentes origens.",
    lanes: {
      guardduty: vertical(resource("logs", "Sinais da conta", "Atividade e telemetria", 79),
        service("guardduty", "Amazon GuardDuty", "Achados de ameaças", 227), "Analisa"),
      inspector: vertical(resource("instance", "Cargas de trabalho", "EC2, ECR e Lambda", 79),
        service("inspector", "Amazon Inspector", "Vulnerabilidades", 227), "Avalia"),
      macie: vertical(resource("s3-bucket", "Buckets e objetos S3", "Dados armazenados", 79),
        service("macie", "Amazon Macie", "Dados sensíveis e risco", 227), "Inspeciona"),
      "security-hub": vertical(resource("logs", "Achados integrados", "Sinais de várias fontes", 79),
        service("security-hub", "AWS Security Hub", "Correlaciona exposições", 227), "Prioriza"),
    },
  },
  "containers-na-aws": {
    title: "Orquestrar, executar e distribuir imagens",
    summary: "ECS organiza tarefas, EKS organiza workloads Kubernetes, Fargate é computação para executar contêineres e ECR é o repositório das imagens.",
    lanes: {
      ecs: vertical(service("ecs", "Serviço Amazon ECS", "Configura as tarefas", 79),
        resource("app", "Tarefa ECS", "Contêiner em execução", 227), "Agenda"),
      eks: vertical(service("eks", "Cluster Amazon EKS", "Plano Kubernetes", 79),
        resource("app", "Pod", "Workload Kubernetes", 227), "Agenda"),
      fargate: vertical(service("ecs", "Amazon ECS ou EKS", "Orquestra a execução", 79),
        service("fargate", "AWS Fargate", "Fornece computação", 227), "Executa em"),
      ecr: vertical(service("ecr", "Repositório ECR", "Armazena a imagem", 79),
        resource("app", "Runtime", "Baixa a imagem", 227), "Entrega imagem"),
    },
  },
  "iam-cognito-identity-center": {
    title: "Quem entra e o que recebe?",
    lanes: {
      iam: sequence(resource("app", "Aplicação em EC2", "Identidade da carga", 59),
        resource("iam-role", "Função do IAM", "Permissões e confiança", 181),
        resource("document", "Sessão temporária", "Acesso à API autorizada", 303), ["Usa a função", "Recebe credenciais"]),
      cognito: sequence(resource("users", "Cliente do aplicativo", "Usuário final", 59),
        service("cognito", "Amazon Cognito", "User pool", 181),
        resource("document", "Tokens da aplicação", "Sessão do cliente", 303), ["Faz login", "Retorna tokens"]),
      "iam-identity-center": sequence(resource("users", "Equipe da empresa", "Força de trabalho", 59),
        service("iam-identity-center", "IAM Identity Center", "Acesso centralizado", 181),
        resource("app", "Conta AWS", "Acesso conforme a função", 303), ["Entra pelo portal", "Usa acesso atribuído"]),
    },
  },
  "privatelink-transit-gateway-peering": {
    title: "Qual alcance a conexão precisa ter?",
    lanes: {
      privatelink: sequence(resource("app", "VPC consumidora", "Aplicação cliente", 59),
        service("privatelink", "AWS PrivateLink", "Endpoint de interface", 181),
        resource("client", "Serviço exposto", "Destino específico", 303), ["Acessa IP privado", "Entrega a requisição"]),
      "transit-gateway": sequence(resource("app", "VPC da aplicação", "Origem", 59),
        service("transit-gateway", "AWS Transit Gateway", "Hub com tabelas de rotas", 181),
        resource("client", "VPC de serviços", "Conectada ao hub", 303), ["Rota ao hub", "Encaminha ao anexo"]),
      "vpc-peering": sequence(resource("app", "VPC A", "Faixa de IP própria", 59),
        resource("vpc-peering", "Conexão de peering", "Ligação direta", 181),
        resource("client", "VPC B", "Faixa de IP distinta", 303), ["Rota ao par", "Alcança a VPC B"]),
    },
  },
  "analytics-aws": {
    title: "Do dado bruto à resposta",
    lanes: {
      athena: sequence(resource("s3-bucket", "Dados no Amazon S3", "Tabela no catálogo", 59),
        service("athena", "Amazon Athena", "Executa a consulta SQL", 181),
        resource("document", "Resultado da consulta", "Análise sob demanda", 303), ["Lê arquivos", "Retorna resultado"]),
      redshift: sequence(resource("document", "Dados de vendas", "Fontes operacionais", 59),
        service("redshift", "Amazon Redshift", "Data warehouse", 181),
        resource("app", "Painel de BI", "Indicadores recorrentes", 303), ["Carrega tabelas", "Consulta dados"]),
      glue: sequence(resource("s3-bucket", "Dados brutos", "Arquivos no S3", 59),
        service("glue", "AWS Glue", "Job de transformação", 181),
        {...resource("s3-bucket", "Dados tratados", "Parquet no S3", 303), id: "curated"}, ["Lê dados", "Grava resultado"]),
      emr: sequence(resource("s3-bucket", "Histórico no S3", "Volume para processar", 59),
        service("emr", "Amazon EMR", "Executa um job Spark", 181),
        resource("document", "Dados agregados", "Resultado em lote", 303), ["Lê entradas", "Grava resultado"]),
    },
  },
  "direct-connect-vpn": {
    title: "Do datacenter à VPC",
    lanes: {
      "direct-connect": sequence(resource("data-center", "Datacenter local", "Roteador corporativo", 59),
        service("direct-connect", "AWS Direct Connect", "Interface virtual privada", 181),
        resource("vpn-gateway", "Gateway virtual", "Entrada na VPC", 303), ["Conexão dedicada", "Roteamento BGP"]),
      "site-to-site-vpn": sequence(resource("data-center", "Datacenter local", "Dispositivo do cliente", 59),
        resource("vpn-connection", "Site-to-Site VPN", "Dois túneis IPsec", 181),
        resource("vpn-gateway", "Gateway virtual", "Entrada na VPC", 303), ["Via internet neste caso", "Túneis criptografados"]),
    },
  },
  "backup-e-recuperacao": {
    title: "Recuperar dados ou iniciar servidores de contingência",
    lanes: {
      backup: sequence(resource("instance", "Volume em uso", "Recurso protegido", 59),
        service("backup", "AWS Backup", "Plano e pontos de backup", 181),
        resource("document", "Volume restaurado", "A partir de um ponto", 303), ["Cria cópia agendada", "Executa restauração"]),
      "elastic-disaster-recovery": sequence(resource("instance", "Servidor de origem", "Aplicação em execução", 59),
        service("elastic-disaster-recovery", "Disaster Recovery", "Área de staging na AWS", 181),
        resource("app", "Instância recuperada", "Lançada em contingência", 303), ["Replica blocos", "Inicia recuperação"]),
    },
  },
  "texto-fala-e-traducao": {
    title: "O que entra e o que sai?",
    lanes: {
      polly: sequence(resource("document", "Texto em português", "Entrada escrita", 59),
        service("polly", "Amazon Polly", "Sintetiza a voz", 181),
        resource("app", "Áudio em português", "Narração", 303), ["Envia texto", "Gera fala"]),
      transcribe: sequence(resource("app", "Áudio em português", "Gravação", 59),
        service("transcribe", "Amazon Transcribe", "Reconhece a fala", 181),
        resource("document", "Texto em português", "Transcrição", 303), ["Envia áudio", "Extrai texto"]),
      translate: sequence(resource("document", "Texto em português", "Idioma de origem", 59),
        service("translate", "Amazon Translate", "Traduz o conteúdo", 181),
        {...resource("document", "Texto em espanhol", "Idioma de destino", 303), id: "translation"}, ["Envia texto", "Retorna tradução"]),
    },
  },
};

export function comparisonGraph(id, participants) {
  const blueprint = comparisonBlueprints[id];
  if (!blueprint) return null;
  const activeLanes = participants.map((participant) => blueprint.lanes[participant.id]);
  const height = Math.max(...activeLanes.flatMap(({ nodes }) => nodes.map(({ box: [, y, , h] }) => y + h))) + 29;
  const offset = (index) => index * (laneWidth + 8) + 12;
  const nodeId = (participant, node) => participant.id + "-" + node;
  return {
    title: blueprint.title,
    summary: participants.length === Object.keys(blueprint.lanes).length && blueprint.summary
      ? blueprint.summary : "Acompanhe o caminho de cada opção selecionada, da origem até o destino.",
    type: "comparison",
    size: [participants.length * (laneWidth + 8) + 16, height],
    groups: participants.map((participant, index) =>
      boundary(participant.label, "lane", [offset(index), 12, laneWidth, height - 24])),
    nodes: participants.flatMap((participant, index) => blueprint.lanes[participant.id].nodes.map((node) => {
      const [x, y, w, h] = node.box;
      return { ...node, id: nodeId(participant, node.id), box: [x + offset(index), y, w, h] };
    })),
    edges: participants.flatMap((participant, index) => blueprint.lanes[participant.id].edges.map((edge) => {
      const shift = ([x, y]) => [x + offset(index), y];
      return {
        ...edge, from: nodeId(participant, edge.from), to: nodeId(participant, edge.to),
        via: edge.via?.map(shift), labelAt: edge.labelAt && shift(edge.labelAt),
      };
    })),
  };
}


// Os fundamentos reutilizam os mesmos percursos do Comparador para explicar duas decisões concretas.
export const foundationDiagramTopics = {
  "conectividade-e-dns": ["direct-connect-vpn", [
    { id: "direct-connect", label: "AWS Direct Connect" },
    { id: "site-to-site-vpn", label: "AWS Site-to-Site VPN" },
  ]],
  "analytics-e-ia": ["analytics-aws", [
    { id: "athena", label: "Amazon Athena" },
    { id: "redshift", label: "Amazon Redshift" },
    { id: "glue", label: "AWS Glue" },
  ]],
};

export function foundationGraph(id) {
  return Object.hasOwn(foundationDiagramTopics, id) ? comparisonGraph(...foundationDiagramTopics[id]) : null;
}
