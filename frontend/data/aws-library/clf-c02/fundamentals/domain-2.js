export const domain2Topics = [
  {
    id: "responsabilidade-compartilhada",
    title: "Responsabilidade compartilhada",
    english: "AWS Shared Responsibility Model",
    summary: "Identifique quem protege cada camada da solução e como a divisão muda conforme o serviço.",
    tasks: ["2.1"],
    explanation: [
      "Segurança da nuvem é a proteção da infraestrutura que sustenta os serviços AWS, como instalações, hardware, rede física e virtualização. Segurança na nuvem abrange as escolhas e configurações que o cliente faz para sua carga, seus dados e suas identidades.",
      "No EC2, o cliente administra o sistema operacional convidado. O RDS padrão transfere à AWS a operação da infraestrutura e a aplicação de manutenção no sistema e no motor de acordo com a modalidade e as configurações. Em Lambda, a AWS opera a infraestrutura de execução. O cliente continua responsável pelo código, pelas dependências que empacota e pelas permissões.",
      "Controles físicos dos data centers são herdados. A aplicação de correções e a capacitação são controles compartilhados quando cada parte atua sobre sua própria camada ou equipe. Classificar dados e definir quem pode lê-los são controles específicos do cliente."
    ],
    how: [
      "Identifique o serviço e a modalidade em uso, como RDS padrão ou RDS Custom.",
      "Localize a camada citada entre infraestrutura, sistema, aplicação, identidade e dados.",
      "Atribua a tarefa ao responsável pela camada e verifique as configurações sob controle do cliente."
    ],
    analogy: "Em um laboratório alugado, o proprietário mantém o prédio e o locatário controla quem pode abrir os armários com suas amostras.",
    example: "Ao mover um banco de uma instância EC2 para o RDS padrão, uma escola deixa de corrigir o sistema operacional do servidor do banco. A equipe ainda administra usuários do banco, define acessos de rede e escolhe parâmetros de retenção.",
    visual: {
      type: "table",
      caption: "Como a divisão muda com o serviço",
      headers: ["Serviço", "Camadas operadas pela AWS", "Decisões e tarefas do cliente"],
      rows: [
        ["Amazon EC2", "Host físico e virtualização", "Sistema convidado, pacotes, aplicação, rede lógica e dados"],
        ["Amazon RDS padrão", "Infraestrutura, sistema do host e manutenção gerenciada do motor", "Credenciais, rede, dados e opções de manutenção e backup"],
        ["AWS Lambda", "Infraestrutura de execução e ambientes gerenciados conforme o modo de atualização", "Código, dependências empacotadas, configuração e role de execução"],
        ["Amazon S3", "Infraestrutura de armazenamento e proteção base dos objetos novos em repouso", "Classificação dos objetos, políticas do bucket, acesso e requisitos de criptografia"]
      ]
    },
    comparisons: [
      "Vigilância física é herdada. Atualizações do host e do sistema convidado são exemplos de responsabilidades compartilhadas entre camadas distintas.",
      "Configurar acesso ao dado é específico do cliente. Mesmo no S3, a AWS opera o armazenamento e a equipe determina como compartilhar os objetos."
    ],
    keywords: ["segurança da nuvem", "segurança na nuvem", "controle herdado", "controle compartilhado", "guest OS", "patching"],
    pitfalls: [
      "O termo gerenciado transfere tarefas específicas. A política de leitura e o tratamento dos dados continuam sob responsabilidade do cliente.",
      "O patch do host EC2 cabe à AWS. O patch do sistema convidado e da aplicação cabe ao cliente.",
      "O RDS Custom permite mais acesso ao sistema e ao ambiente do banco, o que também altera as responsabilidades operacionais."
    ],
    services: ["ec2", "rds", "lambda", "s3", "iam", "artifact"],
    related: ["identidades-e-permissoes", "criptografia", "governanca-e-conformidade"],
    references: [
      { label: "Modelo de responsabilidade compartilhada da AWS", url: "https://aws.amazon.com/pt/compliance/shared-responsibility-model/" },
      { label: "Segurança no Amazon RDS", url: "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/UsingWithRDS.html" },
      { label: "Segurança no AWS Lambda", url: "https://docs.aws.amazon.com/lambda/latest/dg/lambda-security.html" },
      { label: "Proteção de dados no Amazon S3", url: "https://docs.aws.amazon.com/AmazonS3/latest/userguide/UsingEncryption.html" }
    ]
  },
  {
    id: "identidades-e-permissoes",
    title: "Identidades e permissões no IAM",
    english: "IAM Identities and Permissions",
    summary: "Diferencie usuários, grupos, roles e políticas para aplicar privilégio mínimo.",
    tasks: ["2.3"],
    explanation: [
      "Autenticação verifica a identidade de quem faz a solicitação. Autorização verifica se essa identidade pode executar a ação sobre o recurso. O IAM avalia as políticas aplicáveis ao principal, ao recurso e ao contexto da solicitação.",
      "Um usuário IAM é uma identidade individual dentro da conta e pode ter credenciais de longa duração. Um grupo reúne usuários IAM para gestão de permissões comuns. Uma role é assumida por uma identidade ou serviço confiável e fornece uma sessão temporária.",
      "Políticas gerenciadas pela AWS são mantidas pela AWS. Políticas gerenciadas pelo cliente podem ser ajustadas e reutilizadas na conta. Uma política inline fica vinculada à identidade específica e acompanha seu ciclo de vida."
    ],
    how: [
      "Identifique quem precisa agir e escolha a identidade apropriada para pessoa, serviço ou aplicação.",
      "Defina as ações e recursos necessários. Use condições quando o contexto também precisar restringir o acesso.",
      "Revise os acessos reais e ajuste a política ao menor conjunto suficiente. Permissões ausentes são negadas por padrão e uma negação explícita aplicável prevalece."
    ],
    example: "Uma função Lambda gera relatórios. Sua role de execução pode gravar na pasta de relatórios de um bucket S3 e fica impedida de administrar o bucket ou excluir arquivos.",
    visual: {
      type: "table",
      caption: "O papel de cada elemento no controle de acesso",
      headers: ["Elemento", "Para que serve", "O que observar"],
      rows: [
        ["Usuário IAM", "Representar uma identidade individual", "Pode possuir senha ou chaves de acesso"],
        ["Grupo IAM", "Aplicar permissões a usuários reunidos por função", "Quem se autentica com credenciais é o usuário membro"],
        ["Role IAM", "Fornecer uma sessão com acesso delegado", "Confiança define quem assume a role. Permissões definem o que a sessão faz"],
        ["Política IAM", "Expressar permissões em regras", "Ações, recursos e condições limitam o alcance"]
      ]
    },
    comparisons: [
      "Uma política de confiança identifica os principais que podem assumir uma role. Uma política de permissões determina as ações disponíveis à sessão.",
      "Uma política de identidade pode conceder acesso dentro dos limites da SCP do AWS Organizations aplicada à conta-membro."
    ],
    keywords: ["autenticação", "autorização", "least privilege", "usuário IAM", "grupo IAM", "policy", "role", "explicit deny", "IAM Access Analyzer"],
    pitfalls: [
      "Depois da autenticação no console ou com MFA, o IAM ainda avalia quais recursos e ações as políticas autorizam.",
      "Papéis de aplicação podem começar com permissões específicas. Uma política ampla usada para explorar a conta exige revisão antes de uso regular."
    ],
    services: ["iam", "iam-identity-center", "lambda", "ec2", "s3", "organizations"],
    related: ["credenciais-e-federacao", "responsabilidade-compartilhada", "governanca-e-conformidade"],
    references: [
      { label: "Identidades no IAM", url: "https://docs.aws.amazon.com/IAM/latest/UserGuide/id.html" },
      { label: "Políticas do IAM", url: "https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies.html" },
      { label: "Boas práticas de segurança do IAM", url: "https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html" },
      { label: "Grupos de usuários do IAM", url: "https://docs.aws.amazon.com/IAM/latest/UserGuide/id_groups.html" },
      { label: "Como o IAM funciona", url: "https://docs.aws.amazon.com/IAM/latest/UserGuide/intro-structure.html" },
      { label: "Autenticação multifator (MFA) no IAM", url: "https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_mfa.html" }
    ]
  },
  {
    id: "credenciais-e-federacao",
    title: "Credenciais, federação e MFA",
    english: "Credentials, Federation and Multi-Factor Authentication",
    summary: "Escolha métodos de entrada e acesso programático para pessoas, aplicações e tarefas privilegiadas.",
    tasks: ["2.3"],
    reviewedAt: "2026-12-19",
    explanation: [
      "A federação permite que a AWS confie no provedor de identidade da organização. O IAM Identity Center centraliza o acesso da força de trabalho a contas e aplicações. Com um conjunto de permissões atribuído, a pessoa pode iniciar uma sessão temporária na conta autorizada. O Amazon Cognito atende a identidades de usuários de aplicações.",
      "No acesso programático, a CLI e os SDKs usam credenciais para assinar solicitações. Uma sessão fornecida pelo AWS STS usa ID da chave, chave secreta e token de sessão com expiração. A chave de longa duração de um usuário IAM continua válida até ser desativada ou excluída. Prefira roles para aplicações e credenciais temporárias para pessoas.",
      "Em contas autônomas, tarefas como alterar o e-mail do usuário raiz (root user) ou fechar a conta exigem entrar como usuário raiz. Algumas ações de contas-membro podem ser gerenciadas centralmente pelo AWS Organizations. Proteja o usuário raiz com MFA e reserve seu uso às tarefas que o exigem. Onde houver usuários IAM com senha, a política de senha da conta estabelece requisitos para essas senhas."
    ],
    how: [
      "Para a equipe, associe a identidade corporativa a permissões específicas via IAM Identity Center.",
      "Para uma aplicação, atribua uma role à carga e use a sessão temporária para chamar APIs.",
      "Guarde senhas de banco e tokens de terceiros em um cofre apropriado. Use Secrets Manager para segredos que precisam de rotação gerenciada e considere Parameter Store para configuração protegida."
    ],
    analogy: "Um crachá temporário de visitante expira no fim do turno. Quem acompanha a visita define as áreas que podem ser acessadas.",
    example: "A equipe de suporte usa o login corporativo e assume acesso de leitura na conta de produção. A aplicação usa uma role para ler no Secrets Manager apenas o segredo de seu próprio banco.",
    visual: {
      type: "flow",
      caption: "Uma pessoa acessa a conta de produção por federação",
      nodes: ["Provedor de identidade", "IAM Identity Center", "Sessão temporária", "Conta AWS"],
      steps: [
        "O provedor de identidade autentica a pessoa, incluindo MFA quando configurada.",
        "O Identity Center apresenta contas e permissões atribuídas.",
        "A pessoa inicia uma sessão com acesso delimitado e credenciais que expiram."
      ]
    },
    comparisons: [
      "MFA combina fatores para reforçar a autenticação. Permissões e limites da sessão continuam sendo definidos por políticas.",
      "AWS STS fornece credenciais para ações em recursos AWS. Secrets Manager e Parameter Store armazenam valores usados por aplicações, com recursos de gestão diferentes."
    ],
    keywords: ["root", "root user", "usuário raiz", "MFA", "AWS STS", "AssumeRole", "session token", "access key", "AWS SSO", "IAM Identity Center", "SAML", "OIDC", "single sign-on"],
    pitfalls: [
      "Proteja separadamente a chave de acesso usada para assinar solicitações e a senha usada para entrar no console.",
      "Criar chaves de acesso para o usuário raiz da conta amplia a exposição. As tarefas de rotina podem ser delegadas a identidades com acesso restrito.",
      "Federação resolve a origem e a entrada da identidade. As políticas continuam determinando o que fica permitido."
    ],
    services: ["iam", "iam-identity-center", "cognito", "directory-service", "organizations", "secrets-manager", "systems-manager", "cli"],
    related: ["identidades-e-permissoes", "criptografia", "auditoria-e-observabilidade"],
    references: [
      { label: "Usuário root e acesso centralizado", url: "https://docs.aws.amazon.com/IAM/latest/UserGuide/id_root-user.html" },
      { label: "Credenciais temporárias do AWS STS", url: "https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_temp.html" },
      { label: "Guia do IAM Identity Center", url: "https://docs.aws.amazon.com/singlesignon/latest/userguide/what-is.html" },
      { label: "Guia do AWS Secrets Manager", url: "https://docs.aws.amazon.com/secretsmanager/latest/userguide/intro.html" },
      { label: "Guia do Systems Manager Parameter Store", url: "https://docs.aws.amazon.com/systems-manager/latest/userguide/systems-manager-parameter-store.html" },
      { label: "Boas práticas para o usuário raiz", url: "https://docs.aws.amazon.com/IAM/latest/UserGuide/root-user-best-practices.html" },
      { label: "Política de senha da conta no IAM", url: "https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_passwords_account-policy.html" }
    ]
  },
  {
    id: "criptografia",
    title: "Criptografia e gestão de chaves",
    english: "Encryption and Key Management",
    summary: "Distinga a proteção dos dados em trânsito e em repouso e saiba quem aplica a criptografia e gerencia a chave.",
    tasks: ["2.2"],
    explanation: [
      "A criptografia em trânsito protege dados enquanto trafegam, como em uma conexão HTTPS com TLS (Transport Layer Security). A criptografia em repouso protege dados gravados, como objetos, volumes e backups. Uma mesma solução pode precisar dos dois controles.",
      "Na criptografia do lado do cliente, a aplicação cifra os dados antes de enviá-los. Na criptografia do lado do servidor, o serviço cifra antes de gravar. No S3, o SSE-S3 é a criptografia padrão de todo objeto novo. O SSE-KMS entra quando o projeto precisa controlar e auditar o uso da chave no AWS Key Management Service (AWS KMS). O SSE-C e o DSSE-KMS atendem exigências mais específicas.",
      "No KMS, quem administra a chave é uma classificação diferente do algoritmo utilizado. Uma chave simétrica de criptografia usa o mesmo material para cifrar e decifrar. Uma chave assimétrica tem material público e privado e pode ter finalidade configurada de criptografia ou assinatura, conforme o tipo."
    ],
    how: [
      "Identifique se o requisito é para o tráfego, para o armazenamento ou para ambos.",
      "Decida se a aplicação precisa cifrar antes do envio ou se o serviço pode cifrar ao armazenar.",
      "Escolha uma opção de chave compatível com o serviço, o controle necessário, a auditoria e a política de rotação."
    ],
    analogy: "Um veículo protegido guarda a remessa durante a viagem. O cofre protege a remessa quando ela fica armazenada.",
    example: "Uma aplicação envia documentos ao bucket por HTTPS e configura SSE-KMS com uma chave gerenciada pelo cliente para controlar e auditar o uso da chave. A política do bucket continua definindo o acesso aos objetos.",
    visual: {
      type: "table",
      caption: "Quem controla as chaves usadas pelo KMS",
      headers: ["Tipo", "Onde fica", "Controle e rotação"],
      rows: [
        ["Gerenciada pelo cliente", "Conta do cliente", "Cliente controla a política e o ciclo de vida. Rotação automática disponível para chaves elegíveis"],
        ["Gerenciada pela AWS", "Conta do cliente, vinculada a um serviço", "AWS controla a política e faz rotação anual"],
        ["De propriedade da AWS", "Conta mantida pelo serviço AWS", "O serviço controla o uso e a estratégia de rotação"]
      ]
    },
    comparisons: [
      "TLS protege o caminho da comunicação. A criptografia no servidor protege o dado gravado após a chegada ao serviço.",
      "No SSE-KMS, a chave KMS protege a chave de dados (criptografia por envelope), e o objeto recebe uma camada. No DSSE-KMS, o objeto é cifrado duas vezes, com chaves independentes.",
      "O KMS governa operações com chaves. O Secrets Manager armazena e pode rotacionar valores como senhas ou tokens. O ACM gerencia certificados TLS."
    ],
    keywords: ["encryption at rest", "encryption in transit", "TLS", "HTTPS", "client-side", "server-side", "KMS", "SSE-S3", "SSE-KMS", "SSE-C", "DSSE-KMS", "envelope encryption", "aws:SecureTransport", "rotação de chaves"],
    pitfalls: [
      "Mantenha as políticas de acesso restritas mesmo com criptografia em repouso. O serviço pode decifrar dados para um solicitante autorizado.",
      "A rotação passa a usar novo material para cifrar. Dados já cifrados continuam legíveis com as versões mantidas para decifração.",
      "Alterar a configuração de criptografia padrão de um bucket S3 afeta novos uploads. Objetos já gravados precisam de tratamento separado."
    ],
    services: ["kms", "acm", "cloudhsm", "s3", "ebs", "rds", "secrets-manager", "cloudtrail"],
    related: ["responsabilidade-compartilhada", "credenciais-e-federacao", "auditoria-e-observabilidade"],
    references: [
      { label: "Tipos de chaves AWS KMS", url: "https://docs.aws.amazon.com/kms/latest/developerguide/concepts.html" },
      { label: "Rotação de chaves no AWS KMS", url: "https://docs.aws.amazon.com/kms/latest/developerguide/rotate-keys.html" },
      { label: "Opções de criptografia no Amazon S3", url: "https://docs.aws.amazon.com/AmazonS3/latest/userguide/UsingEncryption.html" },
      { label: "Proteção em trânsito no Amazon S3", url: "https://docs.aws.amazon.com/AmazonS3/latest/userguide/UsingEncryptionInTransit.html" },
      { label: "Criptografia no servidor do Amazon S3", url: "https://docs.aws.amazon.com/AmazonS3/latest/userguide/serv-side-encryption.html" },
      { label: "DSSE-KMS no Amazon S3", url: "https://docs.aws.amazon.com/AmazonS3/latest/userguide/UsingDSSEncryption.html" },
      { label: "Perguntas sobre o SSE-C desabilitado por padrão", url: "https://docs.aws.amazon.com/AmazonS3/latest/userguide/default-s3-c-encryption-setting-faq.html" },
      { label: "Endpoints de website do Amazon S3", url: "https://docs.aws.amazon.com/AmazonS3/latest/userguide/WebsiteEndpoints.html" },
      { label: "Política padrão de chaves do AWS KMS", url: "https://docs.aws.amazon.com/kms/latest/developerguide/key-policy-default.html" },
      { label: "Boas práticas de segurança do Amazon S3", url: "https://docs.aws.amazon.com/AmazonS3/latest/userguide/security-best-practices.html" }
    ],
    reviewedAt: "2026-12-11"
  },
  {
    id: "governanca-e-conformidade",
    title: "Governança e conformidade na nuvem",
    english: "Cloud Governance and Compliance",
    summary: "Relacione políticas organizacionais, requisitos legais e evidências para avaliar uma carga na AWS.",
    tasks: ["2.2"],
    explanation: [
      "Governança estabelece quem decide, quais controles são exigidos e como a organização aplica esses controles. Conformidade verifica se a carga e sua operação atendem aos requisitos aplicáveis, como os de uma indústria, um contrato ou uma jurisdição.",
      "Os requisitos variam por Região, classificação de dados, setor e serviço utilizado. A AWS publica informações sobre programas e serviços em escopo. O cliente avalia a carga completa, inclusive suas configurações, fornecedores, fluxos de dados e evidências.",
      "AWS Organizations agrupa contas e permite aplicar limites de permissão por políticas organizacionais. O AWS Control Tower ajuda a estruturar e governar um ambiente com várias contas. O AWS Artifact fornece relatórios e acordos da AWS que podem sustentar a avaliação da infraestrutura e do serviço."
    ],
    how: [
      "Classifique os dados e identifique o requisito aplicável à carga e às Regiões envolvidas.",
      "Verifique quais serviços fazem parte do programa de conformidade exigido e consulte o relatório ou acordo aplicável no Artifact.",
      "Traduza os requisitos do cliente em regras e evidências verificáveis, como limitar operações a Regiões aprovadas e registrar as configurações."
    ],
    example: "Antes de hospedar registros de atendimento, uma empresa confirma a elegibilidade dos serviços no programa aplicável. Depois, aplica controles às contas e guarda evidências de como suas próprias cargas estão configuradas.",
    visual: {
      type: "flow",
      caption: "Do requisito à evidência de conformidade",
      nodes: ["Requisito aplicável", "Avaliação de serviço e Região", "Controles da organização", "Evidências e revisão"],
      steps: [
        "A equipe verifica o programa, a localização dos dados e o escopo dos serviços envolvidos.",
        "A área responsável define políticas, limites e formas de comprovar o atendimento.",
        "Artefatos da AWS e registros próprios sustentam a revisão da solução."
      ]
    },
    comparisons: [
      "AWS Artifact disponibiliza evidência e acordos da AWS. AWS Config registra e avalia configurações dos recursos do cliente.",
      "Um controle de governança orienta ou limita o uso. A evidência de conformidade mostra aquilo que foi efetivamente configurado e operado."
    ],
    keywords: ["compliance", "governança", "AWS Artifact", "SOC", "PCI DSS", "escopo regional", "SCP", "soberania", "evidência de auditoria"],
    pitfalls: [
      "Use o relatório da AWS como uma evidência sobre o serviço e reúna evidências dos controles que você implementou na aplicação.",
      "Inclua replicação, backups e serviços globais na avaliação de residência dos dados, além da Região primária."
    ],
    services: ["artifact", "organizations", "control-tower", "ram", "service-catalog", "config", "cloudtrail", "security-hub"],
    related: ["responsabilidade-compartilhada", "auditoria-e-observabilidade", "criptografia"],
    references: [
      { label: "Programas de conformidade da AWS", url: "https://aws.amazon.com/compliance/programs/" },
      { label: "Serviços AWS em escopo por programa", url: "https://aws.amazon.com/compliance/services-in-scope/" },
      { label: "Relatórios e acordos no AWS Artifact", url: "https://docs.aws.amazon.com/artifact/latest/ug/what-is-aws-artifact.html" }
    ]
  },
  {
    id: "auditoria-e-observabilidade",
    title: "Auditoria, configuração e monitoramento",
    english: "Auditing, Configuration and Monitoring",
    summary: "Escolha a evidência certa para descobrir quem agiu, qual configuração mudou ou como a carga se comportou.",
    tasks: ["2.2", "2.4"],
    explanation: [
      "O AWS CloudTrail registra eventos de atividade na conta, incluindo chamadas de API. Para eventos de gerenciamento dos últimos 90 dias, consulte o histórico de eventos na Região relevante. Para guardar eventos além desse prazo, crie uma trilha, que entrega os eventos a um bucket do S3. O CloudTrail Lake não aceita novos clientes desde 31/05/2026, e quem já o usa continua com o serviço. Operações sobre os dados, como ler um objeto do S3, só são registradas quando você habilita eventos de dados, e o histórico de eventos não os mostra.",
      "O AWS Config registra estados e mudanças de configuração dos recursos cobertos e pode avaliá-los contra regras. O CloudWatch acompanha métricas, alarmes e logs operacionais, como erros registrados por uma função Lambda.",
      "Relatórios de acesso ajudam a revisar permissões. O relatório de credenciais do IAM mostra o estado das credenciais do usuário raiz da conta e dos usuários IAM. Informações de último acesso ajudam a investigar permissões sem uso recente."
    ],
    how: [
      "Defina se precisa de autoria de uma ação, histórico de configuração, sinal operacional ou relatório de acesso.",
      "Encontre o registro correspondente na conta, Região e período pertinentes. Confirme se a fonte e o tipo de evento estavam habilitados.",
      "Combine as evidências para investigar. Um alarme indica um sintoma que pode ser correlacionado com uma ação e uma mudança de configuração."
    ],
    analogy: "Uma agenda registra quem fez uma mudança, um inventário descreve o que mudou e o painel operacional mostra se o serviço continua funcionando.",
    example: "Depois de uma alteração de rede, o CloudWatch alerta para falhas da aplicação. A equipe consulta a mudança de estado do recurso no Config e encontra no CloudTrail a identidade que enviou a chamada de alteração.",
    visual: {
      type: "table",
      caption: "Perguntas diferentes pedem fontes diferentes",
      headers: ["Pergunta", "Fonte", "Sinal procurado"],
      rows: [
        ["Quem modificou o recurso?", "AWS CloudTrail", "Evento com a ação e a identidade"],
        ["Qual era a configuração antes da mudança?", "AWS Config", "Histórico de configuração e avaliação de regra"],
        ["Quando o serviço começou a falhar?", "Amazon CloudWatch", "Logs, métricas e sinais de alarme"],
        ["Quais usuários IAM têm chaves ativas ou MFA?", "Relatório de credenciais do IAM", "Estado das credenciais do usuário raiz da conta e dos usuários IAM"]
      ]
    },
    comparisons: [
      "CloudWatch observa comportamento operacional. CloudTrail registra atividade da conta. Config registra o estado e avalia a configuração.",
      "Relatório de credenciais descreve credenciais da conta. Informações de último acesso ajudam a revisar permissões usadas."
    ],
    keywords: ["log de API", "evento de gerenciamento", "evento de dados", "histórico de configuração", "auditoria", "métrica", "alarme", "relatório de credenciais"],
    pitfalls: [
      "O histórico padrão do CloudTrail abrange eventos de gerenciamento dos últimos 90 dias por Região. Para uma trilha de auditoria mais longa ou eventos de dados, confirme a configuração.",
      "Achar uma configuração antiga no Config ajuda a explicar o que mudou. Para identificar quem executou a ação, procure o evento correspondente no CloudTrail."
    ],
    services: ["cloudtrail", "config", "cloudwatch", "iam", "s3", "security-hub", "trusted-advisor"],
    related: ["governanca-e-conformidade", "identidades-e-permissoes", "protecao-e-deteccao"],
    references: [
      { label: "Histórico de eventos do AWS CloudTrail", url: "https://docs.aws.amazon.com/awscloudtrail/latest/userguide/view-cloudtrail-events.html" },
      { label: "Histórico de configuração do AWS Config", url: "https://docs.aws.amazon.com/config/latest/developerguide/WhatIsConfig.html" },
      { label: "Métricas e alarmes no Amazon CloudWatch", url: "https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/WhatIsCloudWatch.html" },
      { label: "Relatório de credenciais do IAM", url: "https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_getting-report.html" }
    ]
  },
  {
    id: "protecao-e-deteccao",
    title: "Proteção, detecção e resposta",
    english: "Protection, Threat Detection and Response",
    summary: "Associe cada sinal ou necessidade ao controle de segurança e ao serviço adequado.",
    tasks: ["2.2", "2.4"],
    explanation: [
      "Proteção reduz a exposição antes do incidente. O AWS WAF aplica regras às requisições HTTP e HTTPS. AWS Shield foca a mitigação de DDoS para recursos compatíveis. Em alguns cenários de aplicação, os dois controles se complementam. Firewall Manager ajuda a administrar políticas desses controles em várias contas.",
      "Detectar ameaças, identificar vulnerabilidades conhecidas e descobrir dados sensíveis são trabalhos distintos. O Amazon GuardDuty sinaliza atividade suspeita. O Amazon Inspector avalia vulnerabilidades em recursos compatíveis. O Amazon Macie identifica dados sensíveis e avalia a postura dos buckets S3 dentro de seu escopo.",
      "AWS Security Hub reúne e correlaciona sinais para priorizar exposições. AWS Security Hub CSPM verifica controles de postura. Amazon Detective ajuda a investigar achados. A cobertura depende das fontes, integrações e recursos habilitados na organização."
    ],
    how: [
      "Classifique o problema entre tráfego web, disponibilidade, comportamento suspeito, software vulnerável e dados sensíveis.",
      "Selecione o controle conforme a camada, os dados de entrada e o resultado esperado.",
      "Encaminhe os achados para análise e correção. Consulte documentação AWS, Knowledge Center e AWS Security Blog para orientar a resposta."
    ],
    example: "Uma loja usa regras do WAF no acesso web e Shield para proteger a disponibilidade. A equipe analisa no Security Hub os sinais do GuardDuty e as vulnerabilidades encontradas pelo Inspector, priorizando o que precisa de correção.",
    visual: {
      type: "table",
      caption: "Controles adequados para diferentes necessidades de segurança",
      headers: ["Necessidade", "Serviço", "Resultado"],
      rows: [
        ["Filtrar requisições web", "AWS WAF", "Regras sobre tráfego HTTP e HTTPS"],
        ["Mitigar DDoS", "AWS Shield", "Redução do impacto sobre recursos compatíveis"],
        ["Sinalizar comportamento suspeito", "Amazon GuardDuty", "Achados de ameaça"],
        ["Localizar vulnerabilidades conhecidas", "Amazon Inspector", "Achados sobre cargas de trabalho compatíveis"],
        ["Descobrir dados sensíveis em S3", "Amazon Macie", "Achados sobre dados e postura do S3"],
        ["Correlacionar exposições", "AWS Security Hub", "Sinais consolidados para priorizar a resposta"]
      ]
    },
    comparisons: [
      "O WAF avalia características da requisição web. Security Groups e Network ACLs controlam tráfego pela rede.",
      "Trusted Advisor apresenta recomendações e checagens aplicáveis. AWS Marketplace é um canal para encontrar ferramentas de segurança de terceiros."
    ],
    keywords: ["DDoS", "WAF", "CVE", "atividade suspeita", "dados sensíveis", "achado", "postura de segurança", "CSPM", "Trusted Advisor"],
    pitfalls: [
      "Um achado de ameaça indica o que investigar. As ações de contenção ou correção dependem do processo de resposta definido.",
      "Um padrão de requisições pode envolver tanto disponibilidade quanto regras HTTP. Especifique a camada e a ação para decidir a proteção."
    ],
    services: ["waf", "shield", "firewall-manager", "guardduty", "inspector", "macie", "security-hub", "detective", "trusted-advisor", "marketplace"],
    related: ["auditoria-e-observabilidade", "governanca-e-conformidade", "responsabilidade-compartilhada"],
    references: [
      { label: "Guia de decisão entre AWS WAF e AWS Shield", url: "https://docs.aws.amazon.com/decision-guides/latest/decision-guides/waf-or-shield.html" },
      { label: "Arquitetura de referência de segurança da AWS", url: "https://docs.aws.amazon.com/prescriptive-guidance/latest/security-reference-architecture/security-tooling.html" },
      { label: "AWS Security Center", url: "https://aws.amazon.com/security/" },
      { label: "AWS Security Blog", url: "https://aws.amazon.com/blogs/security/" },
      { label: "AWS Knowledge Center no re:Post", url: "https://repost.aws/knowledge-center" }
    ]
  }
];
