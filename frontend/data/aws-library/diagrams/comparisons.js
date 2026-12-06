import { diagram, group, link, node } from "./graph.js";

// Cada raia tem coordenadas locais. O Comparador posiciona as raias conforme a seleção.
// Conectividade (PrivateLink, Transit Gateway, peering, Direct Connect e VPN) encaminha tráfego de rede: "traffic".
const laneWidth = 248;
const laneGap = 8;
const rows = [88, 272, 456];
const center = laneWidth / 2;
const resource = (id, label, subtitle, row, dx = 0, width = 208) =>
  node(id, ["resources", id], label, [center + dx, rows[row]], subtitle, width);
const service = (id, label, subtitle, row, dx = 0, width = 208) =>
  node(id, ["services", id], label, [center + dx, rows[row]], subtitle, width);
const renamed = (item, id) => ({ ...item, id });
const vertical = (start, end, action, kind) => ({
  nodes: [start, end], edges: [link(start.id, end.id, action, { kind })],
});
const sequence = (start, middle, end, actions, kinds = []) => ({
  nodes: [start, middle, end],
  edges: [link(start.id, middle.id, actions[0], { kind: kinds[0] }), link(middle.id, end.id, actions[1], { kind: kinds[1] })],
});
const branch = (from, a, b, label, kind) => ({
  nodes: [from, a, b],
  edges: [a, b].map((target) => link(from.id, target.id, label, {
    kind, middle: 200, labelAt: [target.at[0], 226],
  })),
});

export const comparisonBlueprints = {
  "computacao-elastica": {
    title: "Quem executa a aplicação?",
    summary: "A máquina virtual dá controle do sistema convidado. Lambda executa uma função por invocação, Fargate fornece computação para contêineres e Beanstalk gerencia o ambiente de uma aplicação.",
    lanes: {
      ec2: vertical(resource("client", "Usuário", "Acessa a aplicação", 0), service("ec2", "Amazon EC2", "Equipe administra o SO", 1), "HTTP"),
      lambda: vertical(resource("app", "Origem do evento", "Requisição ou evento", 0), service("lambda", "AWS Lambda", "Executa a função", 1), "Invoca", "event"),
      fargate: vertical(service("ecs", "Amazon ECS ou EKS", "Orquestra os contêineres", 0), service("fargate", "AWS Fargate", "Executa tarefa ou pod", 1), "Agenda"),
      "elastic-beanstalk": vertical(service("elastic-beanstalk", "Elastic Beanstalk", "Publica o pacote", 0), service("ec2", "Ambiente com EC2", "Executa a aplicação", 1), "Provisiona"),
    },
  },
  "armazenamento-aws": {
    title: "Objetos, blocos e arquivos no percurso do dado",
    summary: "O S3 recebe operações de objeto, o EBS expõe um volume para a instância e o EFS oferece arquivos compartilhados para clientes NFS. O armazenamento local pertence ao host da instância.",
    lanes: {
      s3: vertical(resource("app", "Aplicação", "Identifica a chave", 0), resource("s3-bucket", "Bucket Amazon S3", "Objeto e metadados", 1), "PUT / GET"),
      ebs: vertical(resource("instance", "Instância EC2", "Sistema operacional", 0), service("ebs", "Volume Amazon EBS", "Blocos na mesma AZ", 1), "Volume anexado"),
      efs: {
        nodes: [
          resource("instance", "EC2 A", "", 0, -60, 104),
          renamed(resource("instance", "EC2 B", "", 0, 60, 104), "instance-b"),
          service("efs", "Sistema Amazon EFS", "Arquivos compartilhados", 1),
        ],
        edges: [
          link("instance", "efs", "NFS", { middle: 184, toOffset: -10, labelAt: [64, 184] }),
          link("instance-b", "efs", "NFS", { middle: 184, toOffset: 10, labelAt: [184, 184] }),
        ],
      },
      "instance-store": vertical(resource("instance", "Instância EC2", "Aplicação temporária", 0),
        resource("instance-store", "Disco do host", "Dados efêmeros", 1), "Acesso local"),
    },
  },
  "mensageria-e-eventos": {
    title: "Distribuição, consumo e roteamento",
    summary: "O SNS envia a cada inscrição, o SQS mantém trabalho para consumo e o EventBridge usa regras sobre eventos. Step Functions coordena as etapas de um workflow.",
    lanes: {
      sns: branch(service("sns", "Tópico Amazon SNS", "Recebe a publicação", 0),
        resource("queue", "Fila A", "", 1, -60, 104),
        renamed(resource("queue", "Fila B", "", 1, 60, 104), "queue-b"), "Envia", "event"),
      // O consumidor consulta a fila (poll) e recebe as mensagens em lotes; a seta da consulta parte do consumidor.
      sqs: {
        nodes: [resource("queue", "Fila Amazon SQS", "Retém mensagens", 0), service("lambda", "Consumidor Lambda", "Consulta a fila", 1)],
        edges: [
          link("lambda", "queue", "Consulta", { kind: "poll", fromSide: "right", toSide: "right", via: [[208, 272], [208, 88]], labelAt: [208, 184] }),
          link("queue", "lambda", "Entrega do lote", { kind: "async", labelAt: [124, 222] }),
        ],
      },
      eventbridge: branch(service("eventbridge", "Amazon EventBridge", "Barramento e regras", 0),
        resource("queue", "Fila", "", 1, -60, 104),
        service("lambda", "Função", "", 1, 60, 104), "Filtra", "event"),
      "step-functions": vertical(service("step-functions", "Step Functions", "Mantém estado", 0),
        service("lambda", "Tarefa Lambda", "Retorna o resultado", 1), "Orquestra", "sync"),
    },
  },
  "cloudwatch-cloudtrail-config-x-ray": {
    title: "O que cada ferramenta observa",
    summary: "Métricas, chamadas de API, mudanças de configuração e rastros distribuídos respondem a perguntas diferentes sobre a mesma aplicação.",
    lanes: {
      cloudwatch: vertical(resource("app", "Aplicação e recursos", "Métricas e logs", 0),
        service("cloudwatch", "Amazon CloudWatch", "Painel e alarmes", 1), "Coleta"),
      cloudtrail: vertical(resource("users", "Usuário ou função", "Chamadas de API", 0),
        service("cloudtrail", "AWS CloudTrail", "Registra ações", 1), "Eventos", "event"),
      config: vertical(resource("instance", "Recurso AWS", "Configuração", 0),
        service("config", "AWS Config", "Histórico e regras", 1), "Avalia"),
      "x-ray": vertical(resource("app", "Requisição", "Passa por serviços", 0),
        service("x-ray", "AWS X-Ray", "Rastro distribuído", 1), "Segmentos"),
    },
  },
  "guardduty-inspector-macie-security-hub": {
    title: "De onde vem cada descoberta de segurança?",
    summary: "GuardDuty procura sinais de ameaças, Inspector encontra vulnerabilidades e Macie descobre dados sensíveis no S3. Security Hub reúne e prioriza sinais de diferentes origens.",
    lanes: {
      guardduty: vertical(resource("logs", "Sinais da conta", "Atividade e telemetria", 0),
        service("guardduty", "Amazon GuardDuty", "Achados de ameaças", 1), "Analisa"),
      inspector: vertical(resource("instance", "Cargas de trabalho", "EC2, ECR e Lambda", 0),
        service("inspector", "Amazon Inspector", "Vulnerabilidades", 1), "Avalia"),
      macie: vertical(resource("s3-bucket", "Buckets e objetos S3", "Dados armazenados", 0),
        service("macie", "Amazon Macie", "Dados sensíveis e risco", 1), "Inspeciona"),
      "security-hub": vertical(resource("logs", "Achados integrados", "Sinais de várias fontes", 0),
        service("security-hub", "AWS Security Hub", "Correlaciona exposições", 1), "Prioriza"),
    },
  },
  "containers-na-aws": {
    title: "Orquestrar, executar e distribuir imagens",
    summary: "ECS organiza tarefas, EKS organiza workloads Kubernetes, Fargate é computação para executar contêineres e ECR é o repositório das imagens.",
    lanes: {
      ecs: vertical(service("ecs", "Serviço Amazon ECS", "Configura as tarefas", 0),
        resource("app", "Tarefa ECS", "Contêiner em execução", 1), "Agenda"),
      eks: vertical(service("eks", "Cluster Amazon EKS", "Plano Kubernetes", 0),
        resource("app", "Pod", "Workload Kubernetes", 1), "Agenda"),
      fargate: vertical(service("ecs", "Amazon ECS ou EKS", "Orquestra a execução", 0),
        service("fargate", "AWS Fargate", "Fornece computação", 1), "Executa em"),
      ecr: vertical(service("ecr", "Repositório ECR", "Armazena a imagem", 0),
        resource("app", "Runtime", "Baixa a imagem", 1), "Entrega imagem"),
    },
  },
  "iam-cognito-identity-center": {
    title: "Quem entra e o que recebe?",
    lanes: {
      iam: sequence(resource("app", "Aplicação em EC2", "Identidade da carga", 0),
        resource("iam-role", "Função do IAM", "Permissões e confiança", 1),
        resource("document", "Sessão temporária", "Acesso à API autorizada", 2), ["Usa a função", "Recebe credenciais"]),
      cognito: sequence(resource("users", "Cliente do aplicativo", "Usuário final", 0),
        service("cognito", "Amazon Cognito", "User pool", 1),
        resource("document", "Tokens da aplicação", "Sessão do cliente", 2), ["Faz login", "Retorna tokens"]),
      "iam-identity-center": sequence(resource("users", "Equipe da empresa", "Força de trabalho", 0),
        service("iam-identity-center", "IAM Identity Center", "Acesso centralizado", 1),
        resource("app", "Conta AWS", "Acesso conforme a função", 2), ["Entra pelo portal", "Usa acesso atribuído"]),
    },
  },
  "privatelink-transit-gateway-peering": {
    title: "Qual alcance a conexão precisa ter?",
    lanes: {
      privatelink: sequence(resource("app", "VPC consumidora", "Aplicação cliente", 0),
        service("privatelink", "AWS PrivateLink", "Endpoint de interface", 1),
        resource("client", "Serviço exposto", "Destino específico", 2), ["Acessa IP privado", "Entrega a requisição"], ["traffic", "traffic"]),
      "transit-gateway": sequence(resource("app", "VPC da aplicação", "Origem", 0),
        service("transit-gateway", "AWS Transit Gateway", "Hub com tabelas de rotas", 1),
        resource("client", "VPC de serviços", "Conectada ao hub", 2), ["Rota ao hub", "Encaminha ao anexo"], ["traffic", "traffic"]),
      "vpc-peering": sequence(resource("app", "VPC A", "Faixa de IP própria", 0),
        resource("vpc-peering", "Conexão de peering", "Ligação direta", 1),
        resource("client", "VPC B", "Faixa de IP distinta", 2), ["Rota ao par", "Alcança a VPC B"], ["traffic", "traffic"]),
    },
  },
  "analytics-aws": {
    title: "Do dado bruto à resposta",
    lanes: {
      athena: sequence(resource("s3-bucket", "Dados no Amazon S3", "Tabela no catálogo", 0),
        service("athena", "Amazon Athena", "Executa a consulta SQL", 1),
        resource("document", "Resultado da consulta", "Análise sob demanda", 2), ["Lê arquivos", "Retorna resultado"]),
      redshift: sequence(resource("document", "Dados de vendas", "Fontes operacionais", 0),
        service("redshift", "Amazon Redshift", "Data warehouse", 1),
        resource("app", "Painel de BI", "Indicadores recorrentes", 2), ["Carrega tabelas", "Consulta dados"]),
      glue: sequence(resource("s3-bucket", "Dados brutos", "Arquivos no S3", 0),
        service("glue", "AWS Glue", "Job de transformação", 1),
        renamed(resource("s3-bucket", "Dados tratados", "Parquet no S3", 2), "curated"), ["Lê dados", "Grava resultado"]),
      emr: sequence(resource("s3-bucket", "Histórico no S3", "Volume para processar", 0),
        service("emr", "Amazon EMR", "Executa um job Spark", 1),
        resource("document", "Dados agregados", "Resultado em lote", 2), ["Lê entradas", "Grava resultado"]),
    },
  },
  "direct-connect-vpn": {
    title: "Do datacenter à VPC",
    lanes: {
      "direct-connect": sequence(resource("data-center", "Datacenter local", "Roteador corporativo", 0),
        service("direct-connect", "AWS Direct Connect", "Interface virtual privada", 1),
        resource("vpn-gateway", "Gateway virtual", "Entrada na VPC", 2), ["Conexão dedicada", "Roteamento BGP"], ["traffic", "traffic"]),
      "site-to-site-vpn": sequence(resource("data-center", "Datacenter local", "Dispositivo do cliente", 0),
        resource("vpn-connection", "Site-to-Site VPN", "Dois túneis IPsec", 1),
        resource("vpn-gateway", "Gateway virtual", "Entrada na VPC", 2), ["Via internet neste caso", "Túneis criptografados"], ["traffic", "traffic"]),
    },
  },
  "backup-e-recuperacao": {
    title: "Recuperar dados ou iniciar servidores de contingência",
    lanes: {
      backup: sequence(resource("instance", "Volume em uso", "Recurso protegido", 0),
        service("backup", "AWS Backup", "Plano e pontos de backup", 1),
        resource("document", "Volume restaurado", "A partir de um ponto", 2), ["Cria cópia agendada", "Executa restauração"], ["replication", "replication"]),
      "elastic-disaster-recovery": sequence(resource("instance", "Servidor de origem", "Aplicação em execução", 0),
        service("elastic-disaster-recovery", "Disaster Recovery", "Área de staging na AWS", 1),
        resource("app", "Instância recuperada", "Lançada em contingência", 2), ["Replica blocos", "Inicia recuperação"], ["replication"]),
    },
  },
  "texto-fala-e-traducao": {
    title: "O que entra e o que sai?",
    lanes: {
      polly: sequence(resource("document", "Texto em português", "Entrada escrita", 0),
        service("polly", "Amazon Polly", "Sintetiza a voz", 1),
        resource("app", "Áudio em português", "Narração", 2), ["Envia texto", "Gera fala"]),
      transcribe: sequence(resource("app", "Áudio em português", "Gravação", 0),
        service("transcribe", "Amazon Transcribe", "Reconhece a fala", 1),
        resource("document", "Texto em português", "Transcrição", 2), ["Envia áudio", "Extrai texto"]),
      translate: sequence(resource("document", "Texto em português", "Idioma de origem", 0),
        service("translate", "Amazon Translate", "Traduz o conteúdo", 1),
        renamed(resource("document", "Texto em espanhol", "Idioma de destino", 2), "translation"), ["Envia texto", "Retorna tradução"]),
    },
  },
};

const moveNode = (item, dx, id) => ({
  ...item, id, at: [item.at[0] + dx, item.at[1]], box: [item.box[0] + dx, ...item.box.slice(1)],
});

export function comparisonGraph(id, participants) {
  const blueprint = comparisonBlueprints[id];
  if (!blueprint) return null;
  const lanes = participants.map((participant) => blueprint.lanes[participant.id]);
  const height = Math.max(...lanes.flatMap(({ nodes }) => nodes.map(({ box: [, y, , h] }) => y + h))) + 16;
  const offset = (index) => index * (laneWidth + laneGap);
  const nodeId = (participant, item) => participant.id + "-" + item;
  return diagram({
    title: blueprint.title,
    summary: participants.length === Object.keys(blueprint.lanes).length && blueprint.summary
      ? blueprint.summary : "Acompanhe o caminho de cada opção selecionada, da origem até o destino.",
    type: "comparison",
    groups: participants.map((participant, index) =>
      group(`lane-${participant.id}`, participant.label, "lane", [], { box: [offset(index), 0, laneWidth, height] })),
    nodes: participants.flatMap((participant, index) => lanes[index].nodes.map((item) =>
      moveNode(item, offset(index), nodeId(participant, item.id)))),
    edges: participants.flatMap((participant, index) => lanes[index].edges.map((edge) => {
      const shift = ([x, y]) => [x + offset(index), y];
      return {
        ...edge, from: nodeId(participant, edge.from), to: nodeId(participant, edge.to),
        via: edge.via?.map(shift), labelAt: edge.labelAt && shift(edge.labelAt),
      };
    })),
  });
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
