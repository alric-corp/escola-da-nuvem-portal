// Ilustrações conceituais dos fundamentos. Os rótulos vêm das tabelas e das exibições editoriais de cada
// fundamento; os poucos rótulos de leitura (eixos, colunas e legendas) não acrescentam afirmações técnicas.
// Matrizes: c = cliente, a = AWS ou provedor, n = não se aplica.
export const conceptVisuals = {
  // 7 Rs: três grupos de decisão, não etapas. Cada carga recebe a sua estratégia (AWS Prescriptive Guidance).
  "estrategias-de-migracao": {
    type: "strategies",
    title: "Os 7 Rs de migração em três tipos de decisão",
    description: "Cada carga recebe a sua estratégia. Os grupos não são etapas: um mesmo portfólio pode usar vários Rs ao mesmo tempo.",
    groups: [
      {
        id: "manter",
        title: "Manter ou desativar",
        focus: "A carga não vai para a AWS agora",
        strategies: [
          { id: "retire", name: "Retire", gloss: "Desativar", pictogram: "folder",
            purpose: "Desativa ou arquiva uma aplicação que deixou de ser necessária.",
            example: "Um relatório antigo não tem mais usuários. A equipe arquiva os dados exigidos e desliga o servidor.",
            changes: "A aplicação deixa de rodar.",
            preserves: "Os dados que precisam ser guardados, conforme a política de retenção." },
          { id: "retain", name: "Retain", gloss: "Manter por enquanto", pictogram: "building",
            purpose: "Mantém a aplicação no ambiente de origem por enquanto. A decisão pode ser revista depois.",
            example: "Um sistema da fábrica exige baixa latência com as máquinas locais e continua no data center nesta fase.",
            changes: "Nada por enquanto. A carga é reavaliada mais tarde.",
            preserves: "O ambiente, a arquitetura e a operação atuais." },
        ],
      },
      {
        id: "mover",
        title: "Mover",
        focus: "A carga vai para a AWS quase sem mudanças",
        strategies: [
          { id: "rehost", name: "Rehost", gloss: "Lift and shift", pictogram: "server",
            purpose: "Move a aplicação para a nuvem sem alterar o seu desenho, com mudanças mínimas para rodar no destino.",
            example: "Um portal em servidores locais passa a rodar em instâncias Amazon EC2, replicadas com AWS Transform MGN.",
            changes: "Onde os servidores rodam: passam a ser instâncias na AWS.",
            preserves: "O código, a arquitetura e a maior parte da pilha de software." },
          { id: "relocate", name: "Relocate", gloss: "Lift and shift no nível do hipervisor", pictogram: "sync",
            purpose: "Transfere a carga para outro ambiente equivalente na nuvem sem comprar hardware, reescrever aplicações nem mudar a forma de operar. Também vale, por exemplo, para levar uma instância Amazon RDS a outra VPC ou conta.",
            example: "Um conjunto de máquinas virtuais muda para a mesma plataforma de virtualização hospedada na AWS, com as mesmas ferramentas de operação.",
            changes: "Onde a carga roda, como a infraestrutura por baixo da plataforma de virtualização.",
            preserves: "A carga como está e a forma de operar. No exemplo, as máquinas virtuais e a plataforma." },
        ],
      },
      {
        id: "transformar",
        title: "Transformar",
        focus: "A carga muda de produto, de plataforma ou de desenho",
        strategies: [
          { id: "repurchase", name: "Repurchase", gloss: "Trocar de produto", pictogram: "package",
            purpose: "Substitui a aplicação por outro produto, geralmente um software como serviço (SaaS).",
            example: "Um CRM desenvolvido e mantido pela equipe é substituído por um CRM oferecido como SaaS.",
            changes: "O produto: a equipe passa a usar e configurar outro software.",
            preserves: "A necessidade de negócio e os dados que forem migrados." },
          { id: "replatform", name: "Replatform", gloss: "Lift, tinker and shift", pictogram: "data",
            purpose: "Move a aplicação e troca uma parte da plataforma, muitas vezes por um serviço gerenciado, sem redesenhar a aplicação.",
            example: "Um banco de dados instalado em servidor próprio passa para o Amazon RDS, e a aplicação continua com o mesmo código.",
            changes: "Uma parte da plataforma, como o banco ou o sistema operacional.",
            preserves: "A arquitetura e a lógica de negócio da aplicação." },
          { id: "refactor", name: "Refactor", gloss: "Re-architect", pictogram: "split",
            purpose: "Redesenha a arquitetura e o código para usar recursos nativos da nuvem e atender a novos requisitos.",
            example: "Um sistema monolítico é dividido em partes independentes que se comunicam por filas e escalam separadamente.",
            changes: "O desenho da aplicação e boa parte do código.",
            preserves: "O objetivo do produto e os requisitos que continuam válidos." },
        ],
      },
    ],
    pairs: [
      ["Rehost × Relocate", "No caso ilustrado, com máquinas virtuais em uma plataforma de virtualização, Rehost preserva a aplicação e a leva para instâncias Amazon EC2. Relocate transfere a carga para a mesma plataforma na AWS e preserva também a forma de operar. Relocate não exige mover uma plataforma inteira: levar uma instância Amazon RDS a outra VPC ou conta também é Relocate."],
      ["Rehost × Replatform", "Rehost preserva a aplicação e muda onde ela roda, com ajustes mínimos. Replatform adapta uma parte da plataforma, como passar o banco para um serviço gerenciado."],
      ["Repurchase × Refactor", "Repurchase troca a aplicação por outro produto pronto. Refactor mantém um produto próprio e redesenha a sua arquitetura."],
      ["Retain × Retire", "Retain mantém a carga funcionando onde está, para decidir depois. Retire desliga a carga porque ela não é mais necessária."],
    ],
  },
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
  // Os seis pilares do AWS Well-Architected Framework. As perguntas da revisão vêm da tabela do fundamento e um teste confere
  // que continuam iguais; os propósitos resumem a descrição de cada pilar na documentação oficial. Os pilares não são serviços,
  // por isso o diagrama usa só pictogramas conceituais, sem ícones de serviços.
  "well-architected": {
    type: "pillars",
    title: "Os seis pilares do AWS Well-Architected",
    description: "Cada pilar faz uma pergunta diferente sobre a mesma carga de trabalho. Uma mesma ação pode ajudar mais de um pilar, por isso vale observar a finalidade imediata da decisão.",
    pillars: [
      { id: "excelencia-operacional", name: "Excelência operacional", english: "Operational excellence", pictogram: "process",
        question: "A equipe consegue operar, observar e melhorar a carga?",
        purpose: "Operar e evoluir a carga, entender como ela se comporta e melhorar continuamente os processos que a sustentam.",
        examples: ["Publicar por um processo automatizado, em mudanças pequenas e reversíveis.", "Revisar cada incidente e atualizar os procedimentos."] },
      { id: "seguranca", name: "Segurança", english: "Security", pictogram: "lock",
        question: "Como protegemos dados, sistemas e identidades?",
        purpose: "Proteger dados, sistemas e ativos, controlar quem acessa o quê e detectar e responder a eventos de segurança.",
        examples: ["Dar a cada pessoa só as permissões de que precisa.", "Criptografar os dados e registrar quem os acessou."] },
      { id: "confiabilidade", name: "Confiabilidade", english: "Reliability", pictogram: "restore",
        question: "A carga continua correta ou se recupera quando algo falha?",
        purpose: "Fazer a carga cumprir a função de forma correta e consistente e se recuperar de falhas com o mínimo de impacto.",
        examples: ["Distribuir a carga entre zonas de disponibilidade.", "Testar a restauração dos dados e a recuperação de falhas."] },
      { id: "eficiencia-de-desempenho", name: "Eficiência de desempenho", english: "Performance efficiency", pictogram: "resize",
        alias: "A documentação em português também diz eficiência de performance.",
        question: "A combinação de recursos atende à carga à medida que ela muda?",
        purpose: "Usar os recursos de computação com eficiência para atender aos requisitos e manter essa eficiência quando a demanda e as tecnologias mudam.",
        examples: ["Medir a latência e escolher o tipo de recurso com melhor desempenho para o caso.", "Servir o conteúdo de locais próximos de quem o acessa."] },
      { id: "otimizacao-de-custos", name: "Otimização de custos", english: "Cost optimization", pictogram: "billing",
        question: "O gasto atende aos resultados esperados com pouco desperdício?",
        purpose: "Entregar valor de negócio pelo menor preço adequado e evitar ou remover custos que deixaram de se justificar.",
        examples: ["Dimensionar os recursos pelo uso real.", "Acompanhar o custo por resultado, como o custo por matrícula."] },
      { id: "sustentabilidade", name: "Sustentabilidade", english: "Sustainability", pictogram: "globe",
        question: "Como reduzimos o impacto ambiental da carga?",
        purpose: "Reduzir a energia e os recursos que a carga consome e o impacto ambiental de executá-la.",
        examples: ["Desligar o que fica ocioso e aumentar a utilização dos recursos.", "Medir os recursos usados por unidade de trabalho."] },
    ],
    // Os três pares do desafio de arquitetura da loja: o objetivo declarado decide.
    pairs: [
      ["Excelência operacional × Confiabilidade", "As duas usam automação. Excelência operacional trata de como a equipe publica, observa e melhora a carga. Confiabilidade trata de a carga continuar correta e se recuperar quando algo falha."],
      ["Confiabilidade × Eficiência de desempenho", "As duas lidam com capacidade. Se a falta de capacidade derruba a carga, o risco é de confiabilidade. Se a carga funciona, mas responde devagar ou usa um recurso inadequado, é eficiência de desempenho."],
      ["Otimização de custos × Sustentabilidade", "Eliminar sobras ajuda as duas. Otimização de custos busca valor de negócio pelo menor preço. Sustentabilidade busca menos energia e recursos para o mesmo trabalho. O objetivo declarado na pergunta decide."],
    ],
  },
  // #274: tipos de política e onde se associam. Texto original, sem JSON, ARN, número de conta nem nome de política real.
  "identidades-e-permissoes": {
    type: "policyTypes",
    title: "Tipos de política e onde se associam",
    description: "Neste quadro, as políticas que concedem permissões ficam associadas a uma identidade ou a um recurso. A role tem as duas: a política de confiança, baseada em recurso, e as políticas de permissões, baseadas em identidade.",
    groups: [
      {
        id: "identidade", title: "Políticas baseadas em identidade", english: "Identity-based policies",
        focus: "Associadas a um usuário, a um grupo ou a uma role IAM. Dizem o que essa identidade pode fazer. Podem ser gerenciadas ou em linha.",
        cards: [
          { id: "gerenciada-aws", name: "Política gerenciada pela AWS", english: "AWS managed policy", pictogram: "permission",
            where: "A vários usuários, grupos e roles, inclusive em contas diferentes.",
            who: "A AWS. O cliente não altera as permissões, e uma atualização da AWS vale para todas as identidades associadas.",
            purpose: "Começar a conceder permissões para casos de uso comuns sem escrever a política. Como valem para todos os clientes da AWS, podem conceder mais do que o caso precisa. Para chegar ao menor privilégio, a AWS recomenda políticas gerenciadas pelo cliente, específicas do caso." },
          { id: "gerenciada-cliente", name: "Política gerenciada pelo cliente", english: "Customer managed policy", pictogram: "rule",
            where: "A vários usuários, grupos e roles da conta.",
            who: "O cliente, que pode alterá-la. A mudança vale para todas as identidades associadas.",
            purpose: "Reutilizar as mesmas permissões, ajustadas ao caso, em várias identidades." },
          { id: "em-linha", name: "Política em linha", english: "Inline policy", pictogram: "document",
            where: "A uma única identidade: um usuário, um grupo ou uma role.",
            who: "O cliente. A política é excluída junto com a identidade.",
            purpose: "Permissões que não devem valer para outra identidade. Se a política servisse a mais de uma, a AWS indica usar uma política gerenciada." },
        ],
      },
      {
        id: "recurso", title: "Políticas baseadas em recurso", english: "Resource-based policies",
        focus: "Associadas a um recurso. Dizem quais entidades principais podem fazer quais ações nele.",
        cards: [
          { id: "do-recurso", name: "Política do recurso, como a de bucket do Amazon S3", english: "Resource-based policy (bucket policy)", pictogram: "folder",
            where: "Ao próprio recurso, como um bucket do Amazon S3, uma fila do Amazon SQS ou uma chave do AWS KMS.",
            who: "O cliente. É sempre em linha, ou seja, embutida no próprio recurso: a AWS não oferece versão gerenciada desse tipo.",
            purpose: "Dizer quais entidades principais (principals) podem fazer quais ações no recurso. Um grupo IAM não pode ser a entidade principal." },
          { id: "confianca", name: "Política de confiança da role", english: "Trust policy", pictogram: "lock",
            where: "À role. A política de confiança, baseada em recurso, fica anexada à role. As políticas de permissões, baseadas em identidade, também se associam a ela, por isso a role tem os dois tipos.",
            who: "O cliente. A política de confiança é obrigatória.",
            purpose: "Definir quais entidades principais podem assumir a role: usuários, roles, contas, identidades federadas ou serviços, como o Amazon EC2. O que a sessão faz depois vem das políticas de permissões da role, baseadas em identidade." },
        ],
      },
    ],
    pairs: [
      ["Baseada em identidade × baseada em recurso", "A primeira fica na identidade e diz o que ela pode fazer. A segunda fica no recurso e diz quem pode usá-lo. Um Deny aplicável em qualquer uma das duas prevalece. Na mesma conta, para a maioria dos recursos, um Allow numa das duas já libera o acesso: essa é a regra do Allow. A política de confiança da role e a política de chave do AWS KMS (AWS Key Management Service) são exceções à regra do Allow, não à do Deny: elas próprias precisam permitir explicitamente a entidade principal. Para assumir uma role, um Allow só na política da identidade não basta. Os casos em que a regra muda estão em Quando um Allow basta, no aprofundamento abaixo."],
      ["Gerenciada pela AWS × gerenciada pelo cliente", "As duas podem ser associadas a várias identidades. A AWS mantém a primeira, e o cliente não a altera. O cliente cria e altera a segunda."],
      ["Gerenciada × em linha", "Uma política gerenciada pode ser associada a várias identidades. Uma política em linha pertence a uma só e é excluída com ela."],
      ["Política de confiança × política de permissões", "A de confiança, baseada em recurso, diz quem pode assumir a role. As de permissões, baseadas em identidade, dizem o que a sessão pode fazer."],
    ],
    deepen: [
      { summary: "Exemplo fictício: a Escola Exemplo",
        text: "Na conta fictícia da Escola Exemplo, o grupo IAM Secretaria recebe uma política gerenciada pelo cliente que permite ler relatórios. A role do gerador de boletins tem uma política em linha que permite gravar na pasta boletins/ e uma política de confiança que permite ao AWS Lambda assumi-la. O bucket de arquivos tem uma política de bucket que nega a exclusão de objetos." },
      { summary: "Quando um Allow basta",
        text: "Na mesma conta, para a maioria dos recursos, basta um Allow explícito para a entidade principal na política baseada em identidade ou na política baseada em recurso. A política de confiança da role e a política de chave do AWS KMS são exceções: precisam permitir explicitamente o acesso da entidade principal. Políticas baseadas em recurso de outros serviços também podem exigir um Allow explícito na mesma conta; a documentação de cada serviço diz quando. Entre contas, as duas contas precisam ter políticas que permitam a operação." },
    ],
  },
};

// f:classes-do-s3 tem controles próprios. Cada posição descreve o mesmo objeto nos dois percursos.
export const s3Lifecycle = [
  {
    event: "Envio",
    rule: ["s3-standard", "S3 Standard", "A contagem começa quando a equipe envia a gravação."],
    usage: ["s3-intelligent-tiering", "Acesso frequente", "O vídeo entra na camada Frequent Access."],
  },
  {
    event: "Dia 45",
    rule: ["s3-standard-ia", "S3 Standard-IA", "A regra prevê a troca de classe aos 30 dias de idade, mesmo que haja leituras."],
    usage: ["s3-intelligent-tiering", "Acesso raro", "Após 30 dias sem leitura, o S3 move o vídeo para Infrequent Access."],
  },
  {
    event: "Leitura no dia 46",
    rule: ["s3-standard-ia", "S3 Standard-IA", "O aluno assiste ao vídeo. A leitura pode gerar tarifa de recuperação e a classe continua igual."],
    usage: ["s3-intelligent-tiering", "Acesso frequente", "A leitura do vídeo leva o objeto de volta a Frequent Access. A contagem de dias sem uso recomeça."],
  },
  {
    event: "Dia 120",
    rule: ["", "Expiração", "A regra põe o vídeo na fila de exclusão. Neste bucket sem versões, a remoção é definitiva."],
    usage: ["s3-intelligent-tiering", "Acesso raro", "Após 74 dias sem nova leitura, o vídeo está em Infrequent Access. A troca de camada mantém o objeto."],
  },
];

export const s3Restore = [
  ["Arquivo", "s3-glacier-flexible-retrieval", "O vídeo está arquivado. Você consegue ver o nome e o tamanho, mas ainda não pode ler o conteúdo."],
  ["Pedido", "request", "Peça a restauração. Escolha a modalidade de recuperação e por quantos dias quer manter a cópia disponível."],
  ["Espera", "clock", "O S3 processa o pedido. Com a opção Standard, a espera típica é de 3 a 5 horas no Flexible Retrieval e de até 12 horas no Deep Archive."],
  ["Leitura", "document", "Com o pedido concluído, leia a cópia temporária. Ao fim do prazo, a cópia expira. O original continua na classe de arquivo."],
];
