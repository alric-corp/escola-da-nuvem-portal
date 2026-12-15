// Exploração da criptografia do Amazon S3 no fundamento f:criptografia (#108). Texto conferido em 11/12/2026 contra o
// Guia do Usuário do Amazon S3 (UsingEncryption, serv-side-encryption, UsingKMSEncryption, UsingDSSEncryption,
// ServerSideEncryptionCustomerKeys, default-s3-c-encryption-setting-faq, UsingEncryptionInTransit, WebsiteEndpoints) e
// o Guia do AWS KMS (concepts, key-policy-default). Os cinco métodos são do S3; EBS e RDS têm opções próprias.
//
// Regra de exibição: um seletor nativo com os cinco métodos. O método escolhido mostra o percurso do objeto, quem cifra,
// quem gerencia a chave, quantas camadas de criptografia os dados recebem e o nível na prova. A tabela compacta com os
// cinco lado a lado fica no aprofundamento, como alternativa textual da comparação.

export const encryptionReviewedAt = "2026-12-11";

// Trânsito e repouso: dois controles complementares, um sobre o canal e outro sobre o objeto gravado.
export const encryptionLayers = {
  title: "Trânsito e repouso protegem coisas diferentes",
  transit: {
    label: "Em trânsito",
    nodes: ["Aplicação", "HTTPS (TLS)", "Endpoint de API do S3"],
    visual: ["system:pictogram/app", "action:pictogram/lock", "service:services/s3"],
    text: "O TLS protege o canal: quem intercepta o tráfego não lê o conteúdo. Enviar um objeto sem cifrá-lo na aplicação não é o mesmo que enviá-lo sem TLS, porque o HTTPS continua cifrando a conexão.",
  },
  rest: {
    label: "Em repouso",
    nodes: ["Amazon S3", "Objeto cifrado no bucket"],
    visual: ["service:services/s3", "result:pictogram/lock"],
    text: "A criptografia em repouso protege o objeto gravado. Ela não substitui o TLS, e o TLS não substitui a criptografia em repouso.",
  },
  notes: [
    "Os endpoints de API do S3 aceitam HTTP e HTTPS. A política do bucket pode negar requisições sem TLS com a condição aws:SecureTransport.",
    "Os endpoints de website estático do S3 não aceitam HTTPS. Para publicar o site com HTTPS, coloque o Amazon CloudFront ou o AWS Amplify Hosting na frente do bucket.",
  ],
};

export const encryptionLevels = { essential: "Essencial na CLF-C02", deepen: "Aprofundamento" };

export const encryptionMethods = [
  {
    id: "client-side",
    label: "Client-Side Encryption",
    name: "Criptografia do lado do cliente",
    level: "essential",
    where: "Na aplicação, antes do envio",
    encrypts: "A aplicação do cliente, por exemplo com o Amazon S3 Encryption Client",
    key: "O cliente gerencia a chave. Ela pode ficar no AWS KMS ou em outro sistema do cliente.",
    layers: 1,
    layersText: "Uma camada da aplicação, aplicada antes do envio e decifrada só pela aplicação. O S3 recebe o objeto já cifrado e ainda acrescenta a própria criptografia do lado do servidor configurada no bucket (SSE-S3 por padrão). Na leitura, ele remove só essa camada do servidor.",
    nodes: ["Aplicação cifra", "HTTPS (TLS)", "Amazon S3 guarda"],
    visual: ["system:pictogram/app", "action:pictogram/lock", "service:services/s3"],
    steps: [
      "A aplicação cifra o objeto com uma chave que o cliente controla.",
      "O objeto já cifrado viaja por HTTPS até o S3.",
      "O S3 grava o objeto com a sua proteção em repouso. Na leitura, retira essa proteção e devolve o objeto ainda cifrado; a aplicação o decifra.",
    ],
    audit: "Depende da solução do cliente. Se a chave estiver no KMS, o CloudTrail registra o uso dela.",
    effort: "Maior: a aplicação cifra, decifra e controla qual chave protege cada objeto.",
    useCase: "O dado não pode chegar legível a nenhum serviço da AWS.",
  },
  {
    id: "sse-s3",
    label: "SSE-S3",
    name: "Criptografia no servidor com chaves gerenciadas pelo Amazon S3",
    level: "essential",
    where: "No S3, antes de gravar",
    encrypts: "Amazon S3",
    key: "O S3 gerencia as chaves, sem nenhuma ação do cliente.",
    layers: 1,
    layersText: "Uma camada.",
    nodes: ["Aplicação", "HTTPS (TLS)", "Amazon S3 cifra"],
    visual: ["system:pictogram/app", "action:pictogram/lock", "service:services/s3"],
    steps: [
      "A aplicação envia o objeto por HTTPS.",
      "O S3 cifra o objeto com uma chave que ele mesmo gerencia e o grava no bucket.",
      "Quando a leitura é permitida, o S3 decifra e devolve o objeto.",
    ],
    note: "Desde 5 de janeiro de 2023, o SSE-S3 é a criptografia padrão de todo objeto novo, sem custo adicional. O bucket pode definir outra opção padrão, como SSE-KMS.",
    audit: "Não há chave do cliente no KMS para auditar. As chamadas ao S3 podem ser registradas pelo CloudTrail.",
    effort: "Menor: já vem ativado e não tem custo adicional.",
    useCase: "Proteção básica em repouso, sem exigência de controlar a chave.",
  },
  {
    id: "sse-kms",
    label: "SSE-KMS",
    name: "Criptografia no servidor com chaves do AWS Key Management Service (AWS KMS)",
    level: "essential",
    where: "No S3, antes de gravar",
    encrypts: "Amazon S3, com uma chave de dados gerada pelo AWS KMS",
    key: "Uma chave KMS gerenciada pela AWS (aws/s3) ou gerenciada pelo cliente. Na chave gerenciada pelo cliente, ele controla a política, a rotação e quem pode usá-la.",
    layers: 1,
    layersText: "Uma camada de criptografia dos dados. A chave KMS protege a chave de dados (criptografia por envelope), o que não é uma segunda camada sobre o objeto.",
    nodes: ["Aplicação", "HTTPS (TLS)", "Amazon S3 cifra"],
    visual: ["system:pictogram/app", "action:pictogram/lock", "service:services/s3"],
    // O objeto termina no S3. O KMS fica fora do percurso: só gera e protege a chave de dados que o S3 usa.
    keyService: {
      label: "AWS KMS",
      visual: "services/kms",
      text: "Gera a chave de dados que o S3 usa e protege a cópia cifrada dela. O objeto não passa pelo KMS.",
    },
    steps: [
      "O S3 pede ao KMS uma chave de dados para o objeto.",
      "O S3 cifra o objeto com a chave de dados e guarda junto dele a cópia cifrada dessa chave.",
      "Na leitura, o KMS só decifra a chave de dados se quem pede a leitura tiver permissão para decifrar com a chave KMS, além da permissão no S3.",
    ],
    audit: "O CloudTrail registra cada uso da chave KMS, como GenerateDataKey e Decrypt.",
    effort: "Médio: as requisições ao KMS têm custo. As S3 Bucket Keys reduzem essas requisições.",
    useCase: "Controlar e auditar quem usa a chave, com permissões separadas para administrar a chave e para ler os dados.",
  },
  {
    id: "sse-c",
    label: "SSE-C",
    name: "Criptografia no servidor com chaves fornecidas pelo cliente",
    level: "deepen",
    where: "No S3, antes de gravar",
    encrypts: "Amazon S3, com a chave que o cliente envia em cada requisição",
    key: "O cliente fornece e guarda a chave. O S3 usa a chave na requisição e não a armazena. Se o cliente perder a chave, perde o objeto.",
    layers: 1,
    layersText: "Uma camada.",
    nodes: ["Aplicação envia a chave", "HTTPS (TLS)", "Amazon S3 cifra"],
    visual: ["system:pictogram/app", "action:pictogram/lock", "service:services/s3"],
    steps: [
      "A aplicação envia o objeto e a chave na mesma chamada, sempre por HTTPS. O S3 recusa SSE-C por HTTP.",
      "O S3 cifra o objeto, grava o resultado e descarta a chave.",
      "Para ler, a aplicação envia de novo a mesma chave.",
    ],
    note: "Desde abril de 2026, novos buckets de uso geral têm o SSE-C desabilitado para novas gravações. A AWS concluiu essa mudança em 37 Regiões, inclusive China e AWS GovCloud (EUA). A FAQ registra Oriente Médio (Bahrein) e Oriente Médio (EAU) como exceções. Em contas sem nenhum objeto SSE-C, a AWS também o desabilitou nos buckets existentes. Onde estiver desabilitado, quem precisar do SSE-C deve habilitá-lo explicitamente na configuração de criptografia do bucket.",
    audit: "As chamadas ao S3 podem ser registradas pelo CloudTrail. A guarda da chave fica fora da AWS e é responsabilidade do cliente.",
    effort: "Alto: o cliente gera, envia, protege e associa a chave certa a cada objeto.",
    useCase: "A política exige que a chave fique fora da AWS, mas aceita que o S3 cifre os dados.",
  },
  {
    id: "dsse-kms",
    label: "DSSE-KMS",
    name: "Criptografia de camada dupla no servidor com chaves do AWS KMS",
    level: "deepen",
    where: "No S3, antes de gravar",
    encrypts: "Amazon S3, duas vezes",
    key: "Primeira camada: uma chave de dados exclusiva gerada pelo AWS KMS. Segunda camada: uma chave AES-256 separada, gerenciada pelo S3.",
    layers: 2,
    layersText: "Duas camadas reais: o dado já cifrado é cifrado de novo com uma chave independente.",
    nodes: ["Aplicação", "HTTPS (TLS)", "Amazon S3 cifra duas vezes"],
    visual: ["system:pictogram/app", "action:pictogram/lock", "service:services/s3"],
    keyService: {
      label: "AWS KMS",
      visual: "services/kms",
      text: "Gera a chave de dados da 1ª camada e protege a cópia cifrada dela. A 2ª camada usa uma chave separada, gerenciada pelo S3. O objeto não passa pelo KMS.",
    },
    steps: [
      "O S3 cifra o objeto com uma chave de dados exclusiva gerada pelo KMS.",
      "O S3 cifra de novo o resultado com uma segunda chave, separada e gerenciada por ele.",
      "Na leitura, as duas camadas são removidas para quem tem permissão no S3 e na chave KMS.",
    ],
    audit: "O CloudTrail registra o uso da chave KMS.",
    effort: "O mais alto entre as opções no servidor: mais processamento e mais operações do KMS. Não aceita S3 Bucket Keys.",
    useCase: "Uma norma de conformidade exige que o próprio S3 aplique duas camadas de criptografia no servidor.",
  },
];

// Responsabilidades que valem para todos os métodos.
export const encryptionResponsibilities = [
  "Em qualquer método, o cliente continua responsável por classificar os dados, escolher a opção de criptografia e conceder o acesso. O S3 remove a sua criptografia do lado do servidor para quem tem permissão no bucket (no SSE-KMS e no DSSE-KMS, também é preciso a permissão kms:Decrypt na chave), por isso a criptografia em repouso não substitui uma política de acesso restrita. Na criptografia do lado do cliente, a camada da aplicação só é decifrada por quem tem a chave do cliente.",
  "No KMS, a política padrão de uma chave separa quem administra a chave de quem a usa. Administradores gerenciam a chave, mas não cifram nem decifram com ela. Como podem alterar a política, eles também podem conceder permissões a si mesmos, por isso esse papel deve ser restrito e auditado.",
  "Mudar a criptografia padrão do bucket vale para objetos novos. Para cifrar objetos existentes com outra opção, copie os objetos, por exemplo com CopyObject ou S3 Batch Operations.",
  "O Amazon Elastic Block Store (Amazon EBS) e o Amazon Relational Database Service (Amazon RDS) também cifram em repouso com chaves do KMS, mas SSE-S3, SSE-C e DSSE-KMS são opções do S3. O AWS Certificate Manager (ACM) fornece os certificados TLS usados em serviços como CloudFront e Elastic Load Balancing.",
];

