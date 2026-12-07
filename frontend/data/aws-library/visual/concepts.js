// Ilustrações conceituais dos fundamentos. Os rótulos vêm das tabelas e das exibições editoriais de cada
// fundamento; os poucos rótulos de leitura (eixos, colunas e legendas) não acrescentam afirmações técnicas.
// Matrizes: c = cliente, a = AWS ou provedor, n = não se aplica.
export const conceptVisuals = {
  // As seis perspectivas do AWS CAF, agrupadas como no whitepaper: três de capacidades de negócio e três de
  // capacidades técnicas. Explicações e exemplos no nível Cloud Practitioner, sem as capacidades corporativas detalhadas.
  "aws-caf": {
    type: "perspectives",
    title: "As seis perspectivas do AWS CAF",
    description: "Três perspectivas tratam de capacidades de negócio e três de capacidades técnicas. Elas avançam juntas durante a adoção da nuvem.",
    groups: [
      {
        id: "negocio",
        title: "Perspectivas de negócio",
        focus: "Estratégia, pessoas e decisões",
        perspectives: [
          { id: "negocios", name: "Negócios", english: "Business", pictogram: "metric",
            purpose: "Garante que os investimentos em nuvem acelerem os objetivos do negócio.",
            examples: ["Definir os resultados esperados, como reduzir custos ou lançar produtos mais rápido.", "Priorizar quais iniciativas recebem investimento primeiro.", "Usar dados para apoiar decisões de negócio."] },
          { id: "pessoas", name: "Pessoas", english: "People", pictogram: "users",
            purpose: "Prepara a cultura, as equipes e as lideranças para a mudança.",
            examples: ["Planejar capacitação e certificações em nuvem.", "Ajustar papéis e a organização das equipes.", "Comunicar a mudança e apoiar as lideranças."] },
          { id: "governanca", name: "Governança", english: "Governance", pictogram: "rule",
            purpose: "Coordena as iniciativas para ampliar os benefícios e reduzir os riscos.",
            examples: ["Acompanhar custos e benefícios da nuvem.", "Gerenciar riscos, programas e projetos.", "Definir regras para o uso e a qualidade dos dados."] },
        ],
      },
      {
        id: "tecnica",
        title: "Perspectivas técnicas",
        focus: "Fundação, proteção e operação",
        perspectives: [
          { id: "plataforma", name: "Plataforma", english: "Platform", pictogram: "network",
            purpose: "Constrói uma base de nuvem escalável, com padrões para as cargas de trabalho.",
            examples: ["Padronizar a arquitetura e a organização das contas.", "Automatizar o provisionamento e as entregas (CI/CD).", "Modernizar aplicações para aproveitar a nuvem."] },
          { id: "seguranca", name: "Segurança", english: "Security", pictogram: "lock",
            purpose: "Protege dados e cargas de trabalho, preservando confidencialidade, integridade e disponibilidade.",
            examples: ["Gerenciar identidades e permissões de acesso.", "Proteger dados com criptografia.", "Detectar ameaças e responder a incidentes."] },
          { id: "operacoes", name: "Operações", english: "Operations", pictogram: "process",
            purpose: "Garante que os serviços em nuvem funcionem no nível que o negócio precisa.",
            examples: ["Monitorar desempenho e disponibilidade.", "Tratar incidentes, mudanças e atualizações.", "Planejar capacidade e continuidade."] },
        ],
      },
    ],
  },
  "responsabilidade-compartilhada": {
    type: "matrix",
    title: "Quem opera cada camada",
    description: "A divisão muda conforme o serviço. Nos quatro exemplos, dados, identidades, permissões e configurações ficam com o cliente, e a infraestrutura física e a virtualização ficam com a AWS. No EC2, o cliente também opera o sistema convidado.",
    columns: [["Amazon EC2", "services/ec2"], ["Amazon RDS padrão", "services/rds"], ["AWS Lambda", "services/lambda"], ["Amazon S3", "services/s3"]],
    parties: { c: "Cliente", a: "AWS" },
    rows: [
      ["Dados, identidades e permissões", "cccc"],
      // Revisão V4 (OP 3): o cliente responde pelo código da própria aplicação, não pelo código interno do serviço.
      ["Código da aplicação e configurações do cliente", "cccc"],
      ["Sistema operacional e plataforma", "caaa"],
      ["Infraestrutura física e virtualização", "aaaa"],
    ],
    // Revisão V4: as células que dependem da modalidade ganham nota, para a ilustração não simplificar a divisão
    // além do que diz a tabela detalhada. Texto técnico a validar na revisão editorial da OP 3.
    notes: {
      "2:1": "No RDS padrão, a AWS aplica a manutenção do sistema e do motor de banco de dados. O cliente escolhe a janela de manutenção e as opções de atualização.",
      "2:2": "No Lambda com runtime gerenciado, a AWS atualiza o sistema e o runtime conforme o modo de atualização escolhido. Em funções empacotadas como imagem de contêiner, o cliente mantém o sistema e o runtime da própria imagem.",
    },
    legend: [
      ["c", "Cliente", "Segurança na nuvem", "Dados, identidades, permissões e configurações sob seu controle."],
      ["a", "AWS", "Segurança da nuvem", "Infraestrutura física, rede e virtualização que sustentam os serviços."],
    ],
  },
  "modelos-de-nuvem": {
    type: "matrix",
    title: "Quanto da pilha cada modelo entrega",
    description: "Do IaaS ao SaaS, o provedor opera mais camadas. Em todos os modelos, a equipe cliente continua responsável pelos próprios dados e configurações.",
    columns: [["IaaS · EC2 como exemplo", "pictogram/server"], ["PaaS · plataforma de aplicação", "pictogram/process"], ["SaaS · aplicação pronta", "pictogram/app"]],
    parties: { c: "Equipe cliente", a: "Provedor" },
    rows: [
      ["Dados, usuários e configurações", "ccc"],
      ["Aplicação e código", "cca"],
      ["Runtime e ambiente de execução", "caa"],
      ["Sistema operacional", "caa"],
      ["Virtualização, hardware e instalações", "aaa"],
    ],
    legend: [
      ["c", "Equipe cliente", "Opera ou configura", "Sistema convidado, runtime, aplicação, código, configurações e dados, conforme o modelo."],
      ["a", "Provedor", "Opera", "Instalações, hardware, rede física e virtualização, e as camadas acima conforme o modelo."],
    ],
  },
  "infraestrutura-global": {
    type: "regions",
    title: "Região, zonas e borda",
    description: "Uma Região reúne Zonas de Disponibilidade isoladas, cada uma com data centers. A rede de borda aproxima a entrega de quem acessa o conteúdo.",
  },
  "elasticidade-e-resiliencia": {
    type: "scaling",
    title: "Duas formas de escalar e a capacidade acompanhando a demanda",
    description: "A escala vertical aumenta a capacidade de uma instância. A escala horizontal acrescenta instâncias. Com elasticidade, a capacidade aumenta quando a demanda sobe e diminui quando a demanda cai, dentro dos limites definidos.",
  },
  "multi-az-e-recuperacao": {
    type: "availability",
    title: "Multi-AZ diante da falha de uma zona",
    description: "Com componentes em duas zonas da mesma Região, a falha de uma zona é tratada pela capacidade saudável e pelo failover na outra zona.",
  },
  "tipos-de-armazenamento": {
    type: "storage",
    title: "Como cada forma guarda e entrega os dados",
    description: "Bloco persistente fica anexado a uma instância. Bloco temporário local pertence ao host. Arquivos ficam em um diretório compartilhado por protocolo. Objetos são gravados e lidos por chave e API.",
  },
  "modelos-de-compra": {
    type: "purchase",
    title: "Três famílias de opções",
    description: "On-Demand e Spot cobram pelo uso, e a capacidade Spot pode ser interrompida. RIs e Savings Plans trocam compromisso por desconto. Capacity Reservation e as opções dedicadas tratam capacidade garantida e isolamento.",
  },
  "economia-da-nuvem": {
    type: "consumption",
    title: "Capacidade definida antes ou ajustada ao uso",
    description: "Com capacidade fixa, o ambiente fica dimensionado para o pico e parte dela fica ociosa. Com capacidade ajustada ao uso, o provisionamento acompanha a demanda medida.",
  },
  "integracao-e-eventos": {
    type: "coupling",
    title: "Chamada síncrona e mensagem assíncrona",
    description: "Na chamada síncrona, quem chama espera a resposta. Com uma fila, o produtor entrega a mensagem e segue, enquanto o consumidor processa no próprio ritmo.",
  },
};
