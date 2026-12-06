import { diagram, group, link, resource, service } from "./graph.js";

const containers = diagram({
  title: "Da imagem à execução de uma API em contêiner",
  summary: "O ECR guarda a imagem da API. O ECS controla o número de tarefas, e o Fargate fornece a capacidade para executá-las.",
  groups: [group("region", "Região AWS", "region", ["registry", "task", "ecs"])],
  nodes: [
    resource("build", "app", "Pipeline de build", [104, 112], "Imagem da API", 168),
    service("registry", "ecr", "Amazon ECR", [384, 112], "Repositório privado", 168),
    service("task", "fargate", "AWS Fargate", [648, 112], "Tarefa ECS em execução", 168),
    service("ecs", "ecs", "Amazon ECS", [648, 352], "Serviço com duas tarefas", 168),
  ],
  edges: [
    link("build", "registry", "Publica imagem", { kind: "sync", step: 1 }),
    link("task", "registry", "Baixa imagem", { kind: "sync", step: 3 }),
    link("ecs", "task", "Inicia tarefas", { kind: "sync", labelAt: [648, 256], step: 2 }),
  ],
  focus: {
    ecr: "O repositório armazena a imagem versionada que as tarefas baixam ao iniciar.",
    ecs: "O serviço ECS mantém duas tarefas da API e inicia uma substituta se uma delas falhar.",
    fargate: "O Fargate executa as tarefas solicitadas pelo ECS com CPU e memória definidas pela equipe.",
  },
  lesson: {
    scenario: "Uma loja quer publicar versões de sua API de estoque e manter duas cópias em execução sem administrar um conjunto de máquinas virtuais.",
    steps: [
      "O pipeline constrói a imagem e publica uma versão identificável no repositório privado do ECR.",
      "A definição de tarefa ECS aponta para a imagem e descreve CPU, memória e permissões. O serviço ECS mantém a quantidade de tarefas desejada.",
      "Cada tarefa executada no Fargate baixa a imagem do ECR usando as permissões e a conectividade configuradas.",
    ],
    result: "A equipe publica a API a partir de uma imagem reutilizável e o ECS mantém as tarefas em execução sobre a capacidade do Fargate.",
    limits: [
      "O ECR armazena imagens. A equipe ainda precisa configurar acesso à imagem, rede e permissões para executar as tarefas.",
      "O fluxo omite o balanceador e o caminho das requisições para destacar a implantação.",
    ],
    sources: [
      { label: "Repositórios do Amazon ECR", url: "https://docs.aws.amazon.com/AmazonECR/latest/userguide/what-is-ecr.html" },
      { label: "Tarefas e serviços do Amazon ECS", url: "https://docs.aws.amazon.com/AmazonECS/latest/developerguide/ecs_services.html" },
      { label: "AWS Fargate para Amazon ECS", url: "https://docs.aws.amazon.com/AmazonECS/latest/developerguide/AWS_Fargate.html" },
    ],
  },
});

const eks = diagram({
  title: "Implantação de uma aplicação em Kubernetes",
  summary: "A equipe declara quantos Pods quer executar. O plano de controle Kubernetes no EKS agenda os Pods em nós de trabalho.",
  groups: [group("region", "Região AWS", "region", ["eks", "workers"])],
  nodes: [
    resource("team", "document", "Equipe Kubernetes", [104, 104], "Manifesto Deployment", 168),
    service("eks", "eks", "Amazon EKS", [384, 104], "Plano de controle", 168),
    resource("workers", "instance", "Nós de trabalho", [632, 104], "Pods em EC2", 168),
  ],
  edges: [
    link("team", "eks", "Aplica manifesto", { step: 1 }),
    link("eks", "workers", "Agenda Pods", { step: 2 }),
  ],
  lesson: {
    scenario: "Uma equipe já usa manifests Kubernetes e quer manter duas cópias da API de agendamento em um cluster gerenciado.",
    steps: [
      "A equipe aplica um manifesto Deployment que indica a imagem e o número desejado de réplicas.",
      "O Amazon EKS gerencia o plano de controle Kubernetes. Os controladores criam os Pods e o agendador escolhe um nó para cada um.",
      "Os nós de trabalho executam os contêineres dos Pods. Neste cenário, a equipe disponibiliza os nós por meio de um grupo de nós gerenciado em EC2.",
    ],
    result: "A aplicação roda em Kubernetes na AWS e a equipe reutiliza seus manifests.",
    limits: [
      "A modalidade de computação define o que a AWS gerencia nos nós. O desenho mostra um grupo gerenciado em EC2.",
      "Duas réplicas podem ser agendadas no mesmo nó se nenhuma regra de distribuição for definida.",
    ],
    sources: [
      { label: "Primeiros passos do Amazon EKS com grupo de nós gerenciado", url: "https://docs.aws.amazon.com/eks/latest/userguide/getting-started-console.html" },
      { label: "Grupos de nós gerenciados do Amazon EKS", url: "https://docs.aws.amazon.com/eks/latest/userguide/managed-node-groups.html" },
    ],
  },
});

const elasticache = diagram({
  title: "Cache de leitura para um catálogo de produtos",
  summary: "A aplicação consulta o ElastiCache antes de ir ao banco de dados. Se a chave faltar ou expirar, a aplicação lê o valor do banco e preenche o cache.",
  groups: [group("region", "Região AWS", "region", ["app", "cache", "db"])],
  nodes: [
    resource("app", "app", "API da loja", [152, 104], "Consulta a ficha do item", 184),
    service("cache", "elasticache", "Amazon ElastiCache", [472, 104], "Cache em memória", 184),
    service("db", "rds", "Banco no Amazon RDS", [152, 352], "Fonte dos dados", 184),
  ],
  edges: [
    link("app", "cache", "Consulta ou preenche", { kind: "sync", both: true, step: 1 }),
    link("app", "db", "Se a chave faltar", { kind: "sync", both: true, labelAt: [152, 246], step: 2 }),
  ],
  lesson: {
    scenario: "Durante uma promoção, várias pessoas consultam os mesmos produtos. A loja quer reduzir o número de leituras repetidas no banco.",
    steps: [
      "A API consulta o cache usando o identificador do produto. Se achar a chave, usa o valor já carregado em memória.",
      "Se a chave faltar ou tiver expirado, a API busca o dado no Amazon RDS, responde à consulta e preenche o cache com um tempo de expiração.",
      "A próxima consulta à mesma chave pode ser atendida em memória enquanto a entrada estiver disponível.",
    ],
    result: "Consultas repetidas deixam de ocupar o banco com a mesma frequência.",
    limits: [
      "Neste padrão, a aplicação faz a leitura do banco e atualiza o cache. O ElastiCache não busca os registros do RDS sozinho.",
      "O tempo de expiração equilibra a atualidade dos dados e a taxa de acertos no cache. As entradas também podem ser removidas antes de expirar.",
    ],
    sources: [{ label: "Estratégias de cache e carregamento sob demanda", url: "https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/Strategies.html" }],
  },
});

const aurora = diagram({
  title: "Escrita e leitura com o mesmo volume do Aurora",
  summary: "A API envia as gravações à instância primária e as consultas de relatório a uma réplica Aurora. Ambas acessam o volume do cluster.",
  groups: [
    group("region", "Região AWS", "region", ["zone-a", "zone-b", "volume"]),
    group("zone-a", "Zona de Disponibilidade A", "zone", ["writer"]),
    group("zone-b", "Zona de Disponibilidade B", "zone", ["reader"]),
  ],
  nodes: [
    resource("app", "app", "API da loja", [96, 272], "Pedidos e relatórios", 152),
    service("writer", "aurora", "Aurora primária", [416, 136], "Leituras e gravações", 200),
    service("reader", "aurora", "Réplica Aurora", [416, 408], "Somente leitura", 200),
    resource("volume", "instance-store", "Volume do cluster", [712, 272], "Dados em múltiplas AZs", 176),
  ],
  edges: [
    link("app", "writer", "Grava", { kind: "sync", route: "vh", step: 1 }),
    link("app", "reader", "Consulta", { kind: "sync", route: "vh", step: 2 }),
    link("writer", "volume", "Grava no volume", { kind: "sync", route: "hv", step: 3 }),
    link("reader", "volume", "Lê do volume", { kind: "sync", route: "hv", step: 3 }),
  ],
  lesson: {
    scenario: "Uma loja precisa registrar pedidos sem sobrecarregar a instância principal com os relatórios de vendas.",
    steps: [
      "A aplicação usa o endpoint do cluster para gravar os pedidos na instância primária.",
      "Os relatórios usam o endpoint de leitura para consultar a réplica Aurora em outra Zona de Disponibilidade.",
      "O volume do cluster distribui os dados em várias zonas. A instância primária e a réplica acessam esse mesmo volume.",
    ],
    result: "A réplica atende às leituras do relatório e pode ser promovida em caso de falha da instância primária.",
    limits: [
      "A réplica só aceita gravações depois de promovida. Trocas de instância podem interromper conexões brevemente.",
      "O armazenamento em múltiplas zonas continua presente mesmo em clusters Aurora com uma única instância. A troca para uma réplica exige uma réplica configurada.",
    ],
    sources: [
      { label: "Clusters e volume do Amazon Aurora", url: "https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/Aurora.Overview.html" },
      { label: "Endpoints de conexão do Aurora", url: "https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/Aurora.Overview.Endpoints.html" },
    ],
  },
});

const documentdb = diagram({
  title: "Catálogo com documentos de formatos diferentes",
  summary: "A API grava descrições em uma mesma coleção do DocumentDB. Cada tipo de produto mantém os atributos que fazem sentido para ele.",
  groups: [group("collection", "Coleção de produtos", "logical", ["coat", "book"])],
  nodes: [
    resource("app", "app", "API de catálogo", [104, 224], "Driver MongoDB", 168),
    service("catalog", "documentdb", "Amazon DocumentDB", [376, 224], "Coleção de produtos", 168),
    resource("coat", "document", "Documento de roupa", [704, 112], "Tecido e tamanho", 168),
    resource("book", "document", "Documento de livro", [704, 336], "Autor e ISBN", 168),
  ],
  edges: [
    link("app", "catalog", "Grava e consulta", { kind: "sync", both: true, step: 1 }),
    link("catalog", "coat", "Campos próprios", { kind: "assoc", middle: 520, labelAt: [520, 168], step: 2 }),
    link("catalog", "book", "", { kind: "assoc", middle: 520, step: 2 }),
  ],
  lesson: {
    scenario: "Um marketplace vende livros e roupas. A API do catálogo precisa registrar atributos diferentes para cada tipo de mercadoria.",
    steps: [
      "A API usa um driver MongoDB compatível para enviar os produtos ao DocumentDB.",
      "O banco guarda um documento por produto na coleção. Os livros têm autor e ISBN, enquanto as roupas têm tecido e tamanho.",
      "A API consulta a coleção usando os campos relevantes para a página ou o filtro desejado.",
    ],
    result: "A mesma coleção aceita produtos com atributos diferentes, mantendo os dados de cada item juntos.",
    limits: [
      "A compatibilidade com MongoDB varia conforme a versão de API e o comando. Antes de migrar, confira as operações e os índices utilizados.",
      "A aplicação ainda precisa definir regras para os campos de que depende, mesmo com documentos de formatos diferentes.",
    ],
    sources: [
      { label: "Amazon DocumentDB com compatibilidade com MongoDB", url: "https://docs.aws.amazon.com/documentdb/latest/devguide/what-is.html" },
      { label: "Operações e tipos de dados compatíveis", url: "https://docs.aws.amazon.com/documentdb/latest/devguide/mongo-apis.html" },
    ],
  },
});

const neptune = diagram({
  title: "Relações entre contas e dispositivos em um grafo",
  summary: "No Neptune, contas e dispositivos são vértices, e as relações de uso são arestas. A equipe consulta o grafo para localizar contas ligadas ao mesmo dispositivo.",
  groups: [group("graph", "Trecho do grafo", "logical", ["a", "device", "b"])],
  nodes: [
    resource("analyst", "users", "Equipe antifraude", [104, 272], "Investiga novas contas", 168),
    service("db", "neptune", "Amazon Neptune", [384, 272], "Banco de grafos", 168),
    resource("a", "client", "Conta A", [688, 96], "Vértice"),
    resource("device", "app", "Dispositivo X", [688, 272], "Vértice"),
    resource("b", "client", "Conta B", [688, 448], "Vértice"),
  ],
  edges: [
    link("analyst", "db", "Consulta o grafo", { step: 2 }),
    link("db", "device", "Encontra o vínculo", { step: 2 }),
    link("a", "device", "Usa", { kind: "assoc", step: 1 }),
    link("b", "device", "Usa", { kind: "assoc", step: 1 }),
  ],
  lesson: {
    scenario: "Uma fintech investiga contas recém-criadas que podem compartilhar o mesmo dispositivo de acesso.",
    steps: [
      "A aplicação registra contas e dispositivos como vértices, ligados por arestas que indicam o uso de um dispositivo por uma conta.",
      "Ao receber um alerta sobre uma conta, a equipe consulta o Neptune para seguir as conexões pelo dispositivo e encontrar outras contas relacionadas.",
      "A equipe cruza os vínculos encontrados com outros sinais para decidir se o caso precisa de investigação.",
    ],
    result: "A equipe consegue descobrir relações indiretas a partir dos dados registrados no grafo.",
    limits: [
      "Um dispositivo compartilhado é um sinal que precisa de contexto. Ele também pode pertencer a uma família ou a um local público.",
      "O grafo reflete os vínculos que a aplicação coletou e conseguiu registrar.",
    ],
    sources: [{ label: "Banco de grafos Amazon Neptune", url: "https://docs.aws.amazon.com/neptune/latest/userguide/intro.html" }],
  },
});

const backup = diagram({
  type: "process",
  title: "Do plano de backup à restauração de uma cópia",
  summary: "O plano do AWS Backup protege recursos selecionados. Um ponto de recuperação no cofre permite restaurar uma cópia quando necessário.",
  groups: [group("account", "Conta AWS", "account", ["source", "backup", "vault", "restore"])],
  nodes: [
    resource("source", "efs-file-system", "Sistema de arquivos EFS", [120, 112], "Recurso protegido", 184),
    service("backup", "backup", "AWS Backup", [376, 112], "Agenda e retenção", 168),
    resource("vault", "document", "Cofre de backup", [632, 112], "Pontos de recuperação", 184),
    resource("restore", "efs-file-system", "Cópia restaurada", [632, 352], "Novo sistema de arquivos", 184),
  ],
  edges: [
    link("source", "backup", "Dados do EFS", { kind: "replication", step: 1 }),
    link("backup", "vault", "Registra ponto", { kind: "replication", step: 2 }),
    link("vault", "restore", "Restaura sob demanda", { kind: "replication", labelAt: [632, 248], step: 3 }),
  ],
  lesson: {
    scenario: "Uma empresa quer recuperar os arquivos de uma pasta no Amazon EFS caso ela seja apagada por engano.",
    steps: [
      "A equipe vincula o sistema de arquivos a um plano do AWS Backup com frequência e retenção definidas.",
      "O plano executa os trabalhos e salva os pontos de recuperação no cofre.",
      "Após a exclusão, a equipe seleciona um ponto anterior ao incidente e restaura para um novo sistema de arquivos EFS. Depois, confere os dados na pasta de recuperação antes de copiá-los para o ambiente de trabalho.",
    ],
    result: "A equipe recupera a versão dos arquivos registrada no ponto selecionado.",
    limits: [
      "O ponto escolhido contém os dados protegidos na data em que foi criado. Alterações posteriores podem precisar ser refeitas.",
      "Os recursos e as modalidades de restauração variam. Testes periódicos ajudam a confirmar tempo, permissões e dados recuperáveis.",
    ],
    sources: [
      { label: "Planos, cofres e recursos do AWS Backup", url: "https://docs.aws.amazon.com/aws-backup/latest/devguide/whatisbackup.html" },
      { label: "Restauração de sistemas de arquivos Amazon EFS", url: "https://docs.aws.amazon.com/aws-backup/latest/devguide/restoring-efs.html" },
    ],
  },
});

const storageGateway = diagram({
  title: "Arquivos de um escritório armazenados como objetos no S3",
  summary: "Uma aplicação local usa um compartilhamento NFS. O S3 File Gateway mantém cache local e transfere os arquivos ao bucket como objetos.",
  groups: [
    group("office", "Escritório", "onprem", ["app", "gateway"]),
    group("region", "Região AWS", "region", ["bucket"]),
  ],
  nodes: [
    resource("app", "app", "Aplicação local", [120, 104], "Gera arquivos de projeto", 184),
    service("gateway", "storage-gateway", "S3 File Gateway", [376, 104], "Compartilhamento e cache", 184),
    resource("bucket", "s3-bucket", "Bucket Amazon S3", [680, 104], "Objetos do projeto", 168),
  ],
  edges: [
    link("app", "gateway", "Arquivos via NFS", { kind: "sync", both: true, step: 1 }),
    link("gateway", "bucket", "Objetos", { kind: "sync", both: true, step: 2 }),
  ],
  lesson: {
    scenario: "Um escritório de engenharia quer guardar projetos no S3 sem reescrever a aplicação que usa um compartilhamento de arquivos NFS.",
    steps: [
      "A aplicação monta o compartilhamento NFS exposto pelo S3 File Gateway na rede do escritório.",
      "O gateway usa o cache local e envia o conteúdo ao bucket como objetos.",
      "Ao abrir um arquivo, o gateway pode atendê-lo pelo cache local ou recuperar seu conteúdo do S3.",
    ],
    result: "A aplicação continua trabalhando com arquivos, enquanto o bucket passa a armazenar os dados como objetos.",
    limits: [
      "A gravação no S3 é assíncrona. Para um processo que dependa do objeto recém-gravado, aguarde a confirmação do envio.",
      "Este exemplo usa S3 File Gateway com NFS. A modalidade também oferece SMB e tem características diferentes dos gateways de fita ou volume.",
    ],
    sources: [{ label: "S3 File Gateway, compartilhamentos e cache", url: "https://docs.aws.amazon.com/filegateway/latest/files3/what-is-file-s3.html" }],
  },
});

const fsx = diagram({
  title: "Compartilhamento de arquivos gerenciado para aplicações Windows",
  summary: "Dois servidores Windows usam o mesmo compartilhamento SMB no FSx for Windows File Server. O sistema de arquivos faz parte do domínio Microsoft Active Directory.",
  groups: [group("vpc", "VPC da empresa", "vpc", ["app", "report", "fsx", "ad"])],
  nodes: [
    resource("app", "instance", "Servidor da folha", [120, 104], "Aplicação Windows", 168),
    resource("report", "instance", "Servidor de relatórios", [120, 392], "Aplicação Windows", 184),
    service("fsx", "fsx", "Amazon FSx for Windows", [416, 248], "Compartilhamento SMB", 184),
    service("ad", "directory-service", "Microsoft AD", [704, 248], "Domínio gerenciado", 168),
  ],
  edges: [
    link("app", "fsx", "SMB", { kind: "sync", both: true, route: "hv", labelAt: [272, 104], step: 2 }),
    link("report", "fsx", "SMB", { kind: "sync", both: true, route: "hv", labelAt: [272, 392], step: 2 }),
    link("fsx", "ad", "Ingressa no domínio", { kind: "assoc", step: 1 }),
  ],
  lesson: {
    scenario: "Uma empresa migra duas aplicações Windows para a AWS e quer que ambas continuem lendo e gravando arquivos da folha de pagamento com permissões do domínio.",
    steps: [
      "A empresa cria um FSx for Windows File Server e integra o sistema de arquivos ao domínio Microsoft Active Directory.",
      "As instâncias Windows com acesso à rede montam o mesmo compartilhamento via SMB.",
      "As permissões do compartilhamento e as ACLs dos arquivos controlam quais identidades do domínio podem ler e gravar.",
    ],
    result: "As aplicações compartilham os arquivos no armazenamento gerenciado com as permissões do ambiente Windows.",
    limits: [
      "O cenário usa FSx for Windows File Server. O protocolo e a integração de identidade podem ser diferentes em outras opções do Amazon FSx.",
      "As aplicações dependem de conectividade ao compartilhamento e ao domínio, além das permissões corretas.",
    ],
    sources: [
      { label: "FSx for Windows File Server e acesso SMB", url: "https://docs.aws.amazon.com/fsx/latest/WindowsGuide/what-is.html" },
      { label: "Integração do FSx com Active Directory", url: "https://docs.aws.amazon.com/fsx/latest/WindowsGuide/fsx-aws-managed-ad.html" },
    ],
  },
});

const disasterRecovery = diagram({
  title: "Replicação de um servidor e retomada na AWS",
  summary: "O Elastic Disaster Recovery mantém os discos do servidor replicados na AWS. A equipe inicia uma instância de recuperação durante um teste ou incidente.",
  groups: [
    group("on-premises", "Ambiente local", "onprem", ["source"]),
    group("region", "Região AWS de recuperação", "region", ["replication-subnet", "recovery-network", "drs"]),
    group("replication-subnet", "Sub-rede de replicação", "logical", ["staging"]),
    group("recovery-network", "Rede de recuperação", "logical", ["recovery"]),
  ],
  nodes: [
    resource("source", "instance", "Servidor de pedidos", [112, 168], "Agente de replicação", 168),
    service("staging", "ebs", "Área de preparação", [416, 168], "Discos replicados no EBS", 184),
    resource("recovery", "instance", "Instância EC2", [720, 168], "Servidor recuperado", 168),
    service("drs", "elastic-disaster-recovery", "AWS DRS", [416, 424], "Teste ou recuperação", 184),
  ],
  edges: [
    link("source", "staging", "Replica blocos", { kind: "replication", step: 1 }),
    link("staging", "recovery", "Ponto de recuperação", { kind: "replication", step: 3 }),
    link("drs", "recovery", "Lança sob demanda", { route: "hv", labelAt: [592, 424], step: 3 }),
  ],
  lesson: {
    scenario: "Uma distribuidora precisa retomar seu servidor local de pedidos na AWS se o escritório ficar indisponível.",
    steps: [
      "O agente no servidor de origem replica continuamente os blocos dos discos para a área de preparação na região escolhida.",
      "A equipe monitora a replicação e testa lançamentos em uma rede separada para verificar se a aplicação consegue voltar a funcionar.",
      "Em um incidente, a equipe usa o Elastic Disaster Recovery para lançar uma instância EC2 com o estado mais recente disponível ou com um ponto anterior. Após as verificações, direciona o tráfego para o ambiente recuperado.",
    ],
    result: "A aplicação pode voltar a operar na AWS usando a imagem recuperada do servidor de origem.",
    limits: [
      "A replicação contínua reduz a perda potencial de dados. Conectividade, atraso de replicação e testes influenciam os tempos reais de retomada.",
      "A equipe ainda precisa validar dependências, credenciais e rotas. O desenho omite a troca de tráfego e o retorno ao ambiente original.",
    ],
    sources: [
      { label: "Replicação, simulações e recuperação com AWS DRS", url: "https://docs.aws.amazon.com/drs/latest/userguide/what-is-drs.html" },
      { label: "Lançamento de instâncias de recuperação", url: "https://docs.aws.amazon.com/drs/latest/userguide/failback-preparing-failover.html" },
    ],
  },
});

export const platformDiagrams = {
  ecr: containers,
  ecs: containers,
  eks,
  fargate: containers,
  elasticache,
  aurora,
  documentdb,
  neptune,
  backup,
  "storage-gateway": storageGateway,
  fsx,
  "elastic-disaster-recovery": disasterRecovery,
};
