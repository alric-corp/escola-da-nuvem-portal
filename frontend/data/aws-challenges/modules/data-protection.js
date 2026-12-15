import { challengeSummary } from "../catalog.js";

// Desafio CH-D2-05 (#146): proteção de dados com criptografia, chaves, certificados e segredos, tarefa 2.2. O aluno segue
// o dado de uma loja fictícia da aplicação ao armazenamento e escolhe a proteção de cada trecho. Chave, certificado e senha
// ficam num grupo à parte, porque o dado não passa por eles. Simulação conceitual e defensiva: sem chaves, credenciais,
// preços, recursos AWS reais ou ataques.
// Mecânica "diagram" com um único passo raiz. O CSS liga cada passo ao seguinte com uma seta, e um passo próprio para os
// controles faria o AWS KMS parecer parte do caminho do objeto. Os títulos dos dois grupos são ramos fixos antes das
// posições, com um só nível de recuo: com dois níveis, a 390 px com texto a 200%, o botão de escolha media 126 px e o
// próprio comando "Escolher proteção" se partia (mesmo defeito da #154).
// TLS e HTTPS são opções separadas: no envio ao S3, que usa HTTP, as duas valem; na conexão do banco, que não usa HTTP,
// só o TLS.
// Envelope do SSE-KMS: a chave de dados cifra o objeto, e a chave do KMS cifra a chave de dados. Nenhum texto chama a
// chave do KMS de chave que cifra o objeto. O CloudTrail registra as chamadas ao KMS, e não cada leitura do objeto: com
// as chaves de bucket do S3, as chamadas diminuem e os eventos citam o bucket.
// SSE-C e DSSE-KMS ficam no aprofundamento: a exploração de métodos do S3 é da #108, e este desafio não repete o seletor
// dela nem os exemplos da prática do fundamento. Fontes conferidas em 2026-12-14.
// Custo do SSE-KMS: a tradução em português da página do SSE-KMS diz "Não há custos adicionais por usar o AWS KMS keys",
// e o original em inglês, que prevalece, diz "There are additional charges for using AWS KMS keys". A página das chaves de
// bucket, em português, confirma o custo de requisições ao KMS.

// Resumo proposto para o catálogo. O integrador o registra em catalog.js; depois disso `challengeSummary` assume.
// shortcut: duplicação temporária do resumo, remover com o registro no catálogo.
export const dataProtectionSummary = {
  id: "clf-criptografia-chaves-segredos",
  version: 1,
  title: "Proteção dos dados da loja",
  task: "2.2",
  // 2.1: a responsabilidade pela chave muda com a opção escolhida. 2.3: guarda de credenciais.
  secondaryTasks: ["2.1", "2.3"],
  domainId: "seguranca-conformidade",
  domain: "Segurança e conformidade",
  description: "Siga o dado da aplicação ao armazenamento, escolha a proteção de cada trecho e separe o que fica fora do caminho: chave, certificado e senha.",
  icon: ["services", "kms"],
  // Quatro destinos sem desafio até aqui e o Secrets Manager. Pela regra de primeiro destino do #194, um desafio novo não
  // substitui o que a ficha do Secrets Manager já indica.
  related: ["f:criptografia", "c:kms-cloudhsm-secrets-manager", "s:kms", "s:acm", "s:secrets-manager"],
};

const option = (id, name, icon) => ({ id, name, icon });

// Proteções do percurso primeiro, na ordem do dado; depois os serviços que ficam fora dele.
const options = [
  option("cliente", "Criptografia do lado do cliente", ["resources", "client"]),
  option("https", "HTTPS", ["resources", "internet"]),
  option("tls", "TLS", ["categories", "networking"]),
  option("sse-s3", "SSE-S3", ["services", "s3"]),
  option("sse-kms", "SSE-KMS", ["services", "s3"]),
  option("kms", "AWS KMS", ["services", "kms"]),
  option("acm", "AWS Certificate Manager (ACM)", ["services", "acm"]),
  option("secrets-manager", "AWS Secrets Manager", ["services", "secrets-manager"]),
];

// Cada posição: o trecho (descrição), o requisito decisivo, as proteções aceitas e o retorno de cada opção.
const positions = [
  {
    id: "contrato", code: "R1", title: "Contrato sigiloso", description: "Na aplicação, antes do envio.",
    requirement: "O arquivo já sai da aplicação cifrado, nenhum serviço da AWS vê o conteúdo e a empresa guarda a chave.",
    accepted: ["cliente"],
    why: {
      cliente: "Na criptografia do lado do cliente, a aplicação cifra o contrato antes do envio, e o S3 recebe o arquivo já cifrado. Nenhum serviço da AWS lê o conteúdo. Em troca, a empresa responde pela chave: se ela se perder, o contrato também se perde.",
      https: "O HTTPS protege o contrato só no caminho. Ao chegar, o S3 recebe o conteúdo legível. Para nenhum serviço da AWS ver o arquivo, a criptografia do lado do cliente cifra antes do envio.",
      tls: "O TLS cifra só a conexão. Ao fim dela, o S3 recebe o contrato legível. A criptografia do lado do cliente cifra o arquivo antes do envio, com a chave guardada pela empresa.",
      "sse-s3": "No SSE-S3, o S3 recebe o contrato legível e o cifra ao gravar, com chaves da AWS. O requisito pede a criptografia do lado do cliente, com a chave guardada pela empresa.",
      "sse-kms": "No SSE-KMS, o S3 recebe o contrato legível e o cifra ao gravar, com uma chave de dados protegida pelo AWS KMS. A empresa quer a criptografia do lado do cliente, com a chave guardada por ela.",
      kms: "O AWS KMS guarda chaves dentro da AWS. Ele até pode gerar uma chave de dados para a aplicação cifrar antes do envio, mas a chave do KMS que protege essa chave de dados ficaria na AWS. A empresa exige a criptografia do lado do cliente com uma chave guardada por ela.",
      acm: "O ACM emite e renova certificados para conexões HTTPS. Ele não cifra o contrato nem guarda a chave da empresa: isso é criptografia do lado do cliente.",
      "secrets-manager": "O Secrets Manager guarda segredos que a aplicação lê, como senhas. Ele não cifra o contrato antes do envio. O requisito pede a criptografia do lado do cliente.",
    },
  },
  {
    id: "envio", code: "R2", title: "Envio ao S3", description: "No canal até o S3, em trânsito.",
    requirement: "O bucket recusa toda requisição feita sem canal cifrado.",
    accepted: ["https", "tls"],
    why: {
      cliente: "A criptografia do lado do cliente protege o conteúdo, mas não cifra a requisição. Sem canal cifrado, o bucket recusaria o envio. Quem cifra o canal é o HTTPS, com TLS.",
      https: "O HTTPS é o HTTP com Transport Layer Security (TLS), que cifra a requisição no caminho. Uma política do bucket com a condição de transporte seguro recusa o que chega sem esse canal. O TLS também atende: é a mesma proteção, pelo nome do protocolo que cifra.",
      tls: "A condição de transporte seguro da política do bucket verifica se a requisição usou TLS. Como a API do S3 usa HTTP, esse canal cifrado é o HTTPS, que também atende.",
      "sse-s3": "O SSE-S3 cifra o objeto ao gravar, em repouso. No caminho, a regra do bucket exige o canal cifrado do HTTPS.",
      "sse-kms": "O SSE-KMS também age só no armazenamento. A regra do bucket vale para cada requisição e exige HTTPS.",
      kms: "O AWS KMS guarda chaves, e o dado não passa por ele. O canal cifrado que a regra exige é o HTTPS.",
      acm: "O ACM emite os certificados que um site apresenta no HTTPS, como o do balanceador da loja. Aqui a regra do bucket exige que a requisição ao S3 use HTTPS.",
      "secrets-manager": "O Secrets Manager guarda segredos e não cifra o canal entre a aplicação e o S3. A regra do bucket pede HTTPS.",
    },
  },
  {
    id: "banco", code: "R3", title: "Consulta ao banco", description: "No canal até o banco, em trânsito.",
    requirement: "A aplicação consulta os cadastros dos clientes por uma conexão do próprio banco, que não usa HTTP. O banco recusa conexões sem canal cifrado.",
    accepted: ["tls"],
    why: {
      cliente: "A criptografia do lado do cliente cifra dados antes do envio, mas não cifra a conexão com o banco. Sem TLS, o banco recusaria a conexão.",
      https: "O HTTPS é o HTTP protegido pelo TLS. A conexão com o banco não usa HTTP: ela usa o protocolo do próprio banco, cifrado diretamente pelo TLS.",
      tls: "O Amazon RDS cifra a conexão do próprio banco com Transport Layer Security (TLS), e o banco pode exigir TLS em toda conexão. É a proteção em trânsito sem HTTP: o HTTPS seria o TLS aplicado ao HTTP.",
      "sse-s3": "O SSE-S3 cifra objetos gravados no S3 e não age na conexão com o banco. Quem cifra essa conexão é o TLS.",
      "sse-kms": "O SSE-KMS cifra objetos no S3 ao gravá-los. A conexão com o banco é outro trecho, cifrado pelo TLS.",
      kms: "O AWS KMS guarda chaves, e a consulta não passa por ele. A conexão com o banco é cifrada pelo TLS.",
      acm: "O ACM emite certificados para serviços como balanceadores e o Amazon CloudFront. O certificado do servidor do banco vem das autoridades certificadoras do próprio Amazon RDS, e quem cifra a conexão é o TLS.",
      "secrets-manager": "O Secrets Manager guarda a senha que a aplicação usa para entrar no banco, mas não cifra a conexão. Quem cifra é o TLS.",
    },
  },
  {
    id: "imagens", code: "R4", title: "Imagens das campanhas", description: "Gravado, em repouso.",
    requirement: "O S3 cifra cada imagem ao gravar, sem custo adicional, e a AWS gera, guarda e gira as chaves.",
    accepted: ["sse-s3"],
    why: {
      cliente: "A aplicação teria de cifrar cada imagem antes do envio, e a chave ficaria por conta da empresa. O requisito pede que o S3 cifre e que a AWS cuide das chaves: é o SSE-S3.",
      https: "O HTTPS protege a imagem no caminho. Gravada, ela depende da criptografia em repouso do S3, que aqui é o SSE-S3.",
      tls: "O TLS age só durante a conexão. No bucket, a imagem fica protegida pela criptografia em repouso, que aqui é o SSE-S3.",
      "sse-s3": "No SSE-S3, o S3 cifra cada objeto com uma chave própria e protege essa chave com outra, que ele gira regularmente. É a criptografia padrão de todo bucket, sem custo adicional, e a equipe não administra chave nenhuma.",
      "sse-kms": "O SSE-KMS também cifra ao gravar, mas protege as chaves de dados com uma chave do AWS KMS, com cobrança pelo uso da chave. As imagens não pedem esse controle, e o SSE-S3 basta.",
      kms: "O AWS KMS guarda chaves, mas quem cifra o objeto é o S3. Usar uma chave do KMS seria o SSE-KMS, com custo de uso. O requisito descreve o SSE-S3.",
      acm: "O ACM cuida de certificados para HTTPS, e não da criptografia das imagens gravadas. O requisito descreve o SSE-S3.",
      "secrets-manager": "O Secrets Manager guarda segredos, e não cifra objetos no S3. O requisito descreve o SSE-S3.",
    },
  },
  {
    id: "pedidos", code: "R5", title: "Histórico de pedidos", description: "Gravado, em repouso.",
    requirement: "O S3 cifra cada pedido ao gravar, sem mudar a aplicação. A equipe define na AWS quem pode usar a chave que protege as chaves de dados, e cada chamada a essa chave fica registrada.",
    accepted: ["sse-kms"],
    why: {
      cliente: "A criptografia do lado do cliente exigiria mudar a aplicação para cifrar cada pedido antes do envio. O requisito pede que o S3 cifre ao gravar, com a chave controlada na AWS: é o SSE-KMS.",
      https: "O HTTPS protege o pedido no caminho, e não no armazenamento. O requisito pede o SSE-KMS.",
      tls: "O TLS cifra a conexão, e não o pedido gravado. Para o S3 cifrar ao gravar com a chave controlada pela equipe, o caminho é o SSE-KMS.",
      "sse-s3": "O SSE-S3 também cifra ao gravar, mas o S3 administra as chaves sozinho: a equipe não define quem pode usá-las, e não há chamadas a uma chave da equipe para registrar. O requisito pede o SSE-KMS.",
      "sse-kms": "No SSE-KMS, o S3 cifra o pedido com uma chave de dados, e uma chave do AWS Key Management Service (AWS KMS) cifra essa chave de dados: é a criptografia por envelope, e o pedido continua com uma camada de criptografia. Numa chave gerenciada pelo cliente, a política define quem a usa, e o AWS CloudTrail registra cada chamada do S3 ao KMS.",
      kms: "O AWS KMS guarda a chave que protege as chaves de dados e aplica a política dela, e o CloudTrail registra cada chamada a ele. Mas o KMS não cifra o pedido gravado: quem cifra é o S3, no SSE-KMS. A chave tem uma posição própria, fora do percurso.",
      acm: "O ACM emite certificados. Ele não cifra os pedidos gravados nem protege as chaves de dados deles. O requisito pede o SSE-KMS.",
      "secrets-manager": "O Secrets Manager guarda segredos que a aplicação lê. Ele não cifra o pedido gravado nem fornece as chaves de dados que o S3 usa. O requisito pede o SSE-KMS.",
    },
  },
  {
    id: "copias", code: "R6", title: "Cópias do catálogo", description: "Gravado, em repouso.",
    requirement: "O S3 cifra as cópias ao gravar, sem mudar a aplicação. Não há exigência de custo, de controle da chave nem de registro das chamadas a ela.",
    accepted: ["sse-s3", "sse-kms"],
    why: {
      cliente: "A criptografia do lado do cliente exigiria mudar a aplicação para cifrar cada cópia antes do envio. O SSE-S3 ou o SSE-KMS cifram no próprio S3, sem essa mudança.",
      https: "O HTTPS protege as cópias só no caminho. Gravadas, elas ficam cifradas pelo SSE-S3 ou pelo SSE-KMS.",
      tls: "O TLS age na conexão, e as cópias gravadas precisam de criptografia em repouso: o SSE-S3 ou o SSE-KMS.",
      "sse-s3": "O SSE-S3 atende: é o padrão de todo bucket e não tem custo adicional. O SSE-KMS também atenderia. Sem exigência de controlar a chave, as duas opções valem, e o custo decide.",
      "sse-kms": "O SSE-KMS atende: o S3 cifra ao gravar, com chaves de dados protegidas por uma chave do AWS KMS. O SSE-S3 também atenderia, sem custo adicional. Sem exigência de controlar a chave, as duas opções valem.",
      kms: "O AWS KMS guarda a chave, mas quem cifra a cópia é o S3. Com uma chave do KMS, a proteção é o SSE-KMS; sem ela, o SSE-S3.",
      acm: "O ACM cuida de certificados para HTTPS, e não da criptografia das cópias. O SSE-S3 ou o SSE-KMS atendem.",
      "secrets-manager": "O Secrets Manager guarda segredos, e não cifra objetos no S3. O SSE-S3 ou o SSE-KMS atendem.",
    },
  },
  {
    id: "chave", code: "R7", title: "Chave do envelope", description: "Fora do percurso: o pedido não passa por ela.",
    requirement: "A chave que cifra as chaves de dados dos pedidos tem política própria, rotação automática e registro de cada chamada, e o material dela nunca sai do serviço sem cifra.",
    accepted: ["kms"],
    why: {
      cliente: "A criptografia do lado do cliente é um jeito de cifrar na aplicação, e não o serviço que guarda a chave com política, rotação e registro. Essa chave fica no AWS KMS.",
      https: "O HTTPS protege a requisição no caminho e não guarda chaves. A chave que cifra as chaves de dados fica no AWS KMS.",
      tls: "O TLS negocia uma chave de sessão para cada conexão e não guarda a chave descrita, que fica no AWS KMS.",
      "sse-s3": "No SSE-S3, o S3 cuida das chaves sozinho: a equipe não define política para elas, e não há chamadas a elas no CloudTrail. A chave descrita fica no AWS KMS.",
      "sse-kms": "O SSE-KMS é o método do S3 que pede as chaves de dados ao KMS. A chave que cifra essas chaves de dados, com política, rotação e registro, fica no AWS KMS.",
      kms: "No AWS KMS, uma chave gerenciada pelo cliente cifra as chaves de dados. A política dela define quem a administra e quem a usa, a rotação automática pode ser ativada e o CloudTrail registra cada chamada. O material da chave nunca sai do KMS sem cifra. O pedido não passa pelo KMS: o S3 pede a ele uma chave de dados para gravar e a decifração dessa chave para ler.",
      acm: "O ACM guarda a chave privada dos certificados para HTTPS, e não a chave que cifra as chaves de dados dos pedidos. A chave descrita fica no AWS KMS.",
      "secrets-manager": "O Secrets Manager também tem política, rotação e registro, mas entrega o segredo à aplicação que o lê. A chave que cifra as chaves de dados fica no AWS KMS, de onde o material não sai sem cifra.",
    },
  },
  {
    id: "certificado", code: "R8", title: "Certificado do site", description: "Fora do percurso: o site o apresenta ao navegador.",
    requirement: "O balanceador do site usa um certificado público, validado pelo domínio no DNS e renovado sem intervenção.",
    accepted: ["acm"],
    why: {
      cliente: "A criptografia do lado do cliente protege arquivos antes do envio, e não identifica o site para o navegador. O certificado vem do ACM.",
      https: "O HTTPS é o canal que o certificado ajuda a abrir. Quem emite e renova o certificado do balanceador é o ACM.",
      tls: "O TLS é o protocolo do canal. Para abrir a conexão, o balanceador apresenta um certificado, e quem o emite e renova aqui é o ACM.",
      "sse-s3": "O SSE-S3 cifra objetos no S3 e não tem relação com o certificado do site. Quem o emite e renova é o ACM.",
      "sse-kms": "O SSE-KMS cifra objetos no S3 com chaves de dados protegidas pelo KMS e não emite certificados. O certificado do site vem do ACM.",
      kms: "O AWS KMS gerencia chaves de criptografia, mas não emite certificados públicos para sites. Quem emite e renova é o ACM.",
      acm: "O AWS Certificate Manager (ACM) emite o certificado público e o renova sozinho enquanto ele estiver associado ao balanceador e a validação por DNS continuar no domínio. O balanceador o apresenta ao navegador para abrir a conexão HTTPS.",
      "secrets-manager": "O Secrets Manager poderia guardar um arquivo de certificado, mas não o emite nem o renova. Quem faz isso é o ACM.",
    },
  },
  {
    id: "senha", code: "R9", title: "Senha do banco", description: "Fora do percurso: a aplicação a busca quando precisa.",
    requirement: "A senha do banco fica fora do código, a aplicação a busca quando precisa e ela é trocada automaticamente.",
    accepted: ["secrets-manager"],
    why: {
      cliente: "A criptografia do lado do cliente cifra arquivos antes do envio, e não guarda nem troca senhas. Quem faz isso é o Secrets Manager.",
      https: "O HTTPS protege a requisição quando a aplicação busca a senha, mas não a guarda nem a troca. Quem faz isso é o Secrets Manager.",
      tls: "O TLS cifra a conexão com o banco, mas a aplicação ainda precisa da senha para entrar. Quem guarda e troca a senha é o Secrets Manager.",
      "sse-s3": "Um arquivo com a senha no S3 ficaria cifrado em repouso pelo SSE-S3, mas sem troca automática. Quem guarda e troca a senha é o Secrets Manager.",
      "sse-kms": "Com SSE-KMS, um arquivo com a senha ficaria cifrado no S3, mas ninguém a trocaria automaticamente. O caminho é o Secrets Manager.",
      kms: "O AWS KMS gerencia chaves de criptografia, e não guarda nem troca a senha do banco. O Secrets Manager cifra o segredo com uma chave de dados protegida pelo KMS.",
      acm: "O ACM cuida de certificados, e não de senhas de banco. Quem guarda e troca a senha é o Secrets Manager.",
      "secrets-manager": "O AWS Secrets Manager guarda a senha cifrada, a aplicação a busca por uma chamada à API e a rotação troca a senha sem mudar o código. A equipe define quem pode ler o segredo.",
    },
  },
];

const requirements = Object.fromEntries(positions.map(({ code, requirement }) => [code, { label: code, text: requirement }]));

const slots = positions.map(({ id, code, title, description, accepted, why }) => ({
  id, title, description, requirements: [code],
  assessments: Object.fromEntries(options.map(({ id: optionId }) => [optionId, {
    fails: accepted.includes(optionId) ? [] : [code],
    explanation: why[optionId],
  }])),
}));

// Pares próximos que os retornos contrastam: [posição, opção próxima que não atende]. Exportado para o teste.
export const dataProtectionNearPairs = [
  ["envio", "cliente"], ["contrato", "https"],
  ["banco", "https"],
  ["imagens", "sse-kms"], ["pedidos", "sse-s3"],
  ["pedidos", "kms"], ["chave", "sse-kms"],
  ["chave", "secrets-manager"], ["senha", "kms"],
  ["envio", "acm"], ["certificado", "https"],
];

export const dataProtectionPathSlots = ["contrato", "envio", "banco", "imagens", "pedidos", "copias"];
export const dataProtectionControlSlots = ["chave", "certificado", "senha"];

export const dataProtection = {
  ...(challengeSummary(dataProtectionSummary.id) ?? dataProtectionSummary),
  factsCheckedAt: "2026-12-14",
  taskDescription: "Compreender os conceitos de segurança, de governança e de conformidade da nuvem AWS",
  scenario: "Uma loja virtual fictícia guarda no Amazon S3 imagens, pedidos, cópias do catálogo e contratos sigilosos, e consulta os cadastros dos clientes num banco Amazon RDS. Escolha a proteção de cada trecho do percurso do dado e, à parte, o que cuida da chave, do certificado do site e da senha do banco.",
  assumptions: [
    ["Percurso do dado", "Aplicação → canal → armazenamento. No canal, o dado está em trânsito. Gravado, está em repouso."],
    ["Fora do percurso", "Chave, certificado e senha protegem o percurso, mas o dado não passa por eles."],
    ["Mais de uma resposta", "Quando duas proteções atendem ao mesmo requisito, as duas valem, e o retorno explica a diferença."],
    ["Escopo", "Exercício conceitual do CLF-C02. Não usa chaves, credenciais, preços nem recursos reais."],
  ],
  assumptionNote: "Leia o requisito de cada posição: ele diz por onde o dado passa, quem cifra e quem controla a chave.",
  layout: {
    kind: "diagram",
    title: "Proteja o percurso do dado",
    diagramLabel: "Percurso do dado na loja e controles fora dele",
    paletteTitle: "Proteções e serviços",
    choiceLabel: "Escolher proteção",
    reuseNote: "Uma proteção pode atender a mais de uma posição.",
    paletteOrder: options.map(({ id }) => id),
    steps: [{
      title: "Loja virtual",
      description: "Cada dado vai da aplicação ao armazenamento. Chave, certificado e senha ficam fora desse caminho.",
      branches: [
        { title: "Percurso do dado", description: "Aplicação → canal → armazenamento." },
        { slot: "contrato" }, { slot: "envio" }, { slot: "banco" }, { slot: "imagens" }, { slot: "pedidos" }, { slot: "copias" },
        { title: "Fora do percurso", description: "O dado não passa por estes controles." },
        { slot: "chave" }, { slot: "certificado" }, { slot: "senha" },
      ],
    }],
  },
  options, slots, requirements,
  hints: [
    "No canal, o dado está em trânsito. Gravado, está em repouso. Cada trecho pede uma proteção diferente.",
    "Num canal, veja se a conexão usa HTTP ou o protocolo do próprio banco.",
    "Compare quem gera, guarda e controla a chave: a AWS, a equipe dentro da AWS ou a própria empresa.",
    "Separe o que cifra o dado do que guarda a chave, emite o certificado ou guarda a senha.",
    "No envelope, uma chave de dados cifra o dado, e outra chave cifra a chave de dados.",
  ],
  explanations: [
    ["Em trânsito e em repouso", "No canal, o TLS cifra a conexão. Gravado, o objeto fica protegido pela criptografia do S3, o SSE-S3 ou o SSE-KMS, ou já chega cifrado pela aplicação. Uma proteção não substitui a outra."],
    ["TLS e HTTPS", "O Transport Layer Security (TLS) é o protocolo que cifra a conexão. O HTTPS é o HTTP protegido pelo TLS, usado pela API do S3 e pelos sites. A conexão com o banco usa o protocolo do próprio banco e é cifrada diretamente pelo TLS."],
    ["Quem cuida da chave", "No SSE-S3, a AWS gera, guarda e gira as chaves. No SSE-KMS, a chave que cifra as chaves de dados fica no AWS KMS, e, numa chave gerenciada pelo cliente, a equipe define quem a usa. Na criptografia do lado do cliente, a aplicação cifra antes do envio, com uma chave que o próprio cliente administra."],
    ["Envelope: chave de dados e chave do KMS", "No SSE-KMS, o S3 cifra o objeto com uma chave de dados e guarda com ele a cópia dessa chave cifrada pela chave do KMS. Para ler, o S3 pede ao KMS que decifre a chave de dados. O KMS não guarda as chaves de dados, e a chave do KMS nunca sai do serviço sem cifra. O objeto recebe uma camada de criptografia. Duas camadas no próprio objeto são o DSSE-KMS, no aprofundamento."],
    ["Chamadas ao KMS no CloudTrail", "O CloudTrail registra cada chamada ao KMS, como GenerateDataKey ao gravar e Decrypt ao ler. Com as chaves de bucket do S3, o S3 reaproveita por um tempo uma chave do bucket e chama menos o KMS. Os eventos passam a citar o bucket, e não o objeto. Esse registro mostra o uso da chave, e não cada leitura: as leituras de objetos ficam nos eventos de dados do S3, desligados por padrão."],
    ["Chave, certificado e senha", "O AWS KMS guarda chaves, o ACM emite e renova certificados para HTTPS e o Secrets Manager guarda e troca senhas. O dado não passa por nenhum deles: os três protegem o percurso de fora."],
    ["Responsabilidade compartilhada", "A AWS protege a infraestrutura que executa o S3, o RDS, o KMS, o ACM e o Secrets Manager. O cliente escolhe o que cifrar e como, define as políticas de chave e de acesso e configura a rotação. No modelo oficial, o cliente responde pelos próprios dados, incluindo as opções de criptografia."],
  ],
  advanced: {
    title: "Outras opções do S3 e onde aprofundar",
    items: [
      ["SSE-C", "O cliente envia a chave em cada requisição, e o S3 cifra sem guardá-la. Desde abril de 2026, buckets novos de uso geral vêm com o SSE-C desabilitado para novas gravações, exceto nas Regiões Oriente Médio (Bahrein) e Oriente Médio (EAU). Onde estiver desabilitado, quem precisar dele o habilita explicitamente."],
      ["DSSE-KMS", "Duas camadas de criptografia no próprio objeto, com chaves do AWS KMS, para exigências específicas."],
      ["Os cinco métodos lado a lado", "O fundamento de criptografia, nos conceitos relacionados abaixo, compara onde cada método cifra e quem guarda a chave."],
    ],
  },
  references: [
    ["Guia do exame CLF-C02, domínio 2", "https://docs.aws.amazon.com/pt_br/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain2.html"],
    ["Proteção de dados com criptografia no Amazon S3", "https://docs.aws.amazon.com/pt_br/AmazonS3/latest/userguide/UsingEncryption.html"],
    ["Proteger dados em trânsito no Amazon S3 com HTTPS (TLS)", "https://docs.aws.amazon.com/pt_br/AmazonS3/latest/userguide/UsingEncryptionInTransit.html"],
    ["Criptografia com chaves gerenciadas pelo Amazon S3 (SSE-S3)", "https://docs.aws.amazon.com/pt_br/AmazonS3/latest/userguide/UsingServerSideEncryption.html"],
    ["Criptografia com chaves do AWS KMS (SSE-KMS)", "https://docs.aws.amazon.com/pt_br/AmazonS3/latest/userguide/UsingKMSEncryption.html"],
    ["Custo do SSE-KMS e chaves de bucket do S3", "https://docs.aws.amazon.com/pt_br/AmazonS3/latest/userguide/bucket-key.html"],
    ["Criptografia do lado do cliente", "https://docs.aws.amazon.com/pt_br/AmazonS3/latest/userguide/UsingClientSideEncryption.html"],
    ["SSE-C desabilitado por padrão", "https://docs.aws.amazon.com/pt_br/AmazonS3/latest/userguide/default-s3-c-encryption-setting-faq.html"],
    ["SSL/TLS nas conexões com o Amazon RDS", "https://docs.aws.amazon.com/pt_br/AmazonRDS/latest/UserGuide/UsingWithRDS.SSL.html"],
    ["O que é o AWS KMS", "https://docs.aws.amazon.com/pt_br/kms/latest/developerguide/overview.html"],
    ["Criptografia por envelope no AWS KMS", "https://docs.aws.amazon.com/pt_br/kms/latest/developerguide/kms-cryptography.html"],
    ["Chaves de dados no AWS KMS", "https://docs.aws.amazon.com/pt_br/kms/latest/developerguide/data-keys.html"],
    ["Rotação de chaves no AWS KMS", "https://docs.aws.amazon.com/pt_br/kms/latest/developerguide/rotate-keys.html"],
    ["Registro do AWS KMS no AWS CloudTrail", "https://docs.aws.amazon.com/pt_br/kms/latest/developerguide/logging-using-cloudtrail.html"],
    ["Eventos de dados no AWS CloudTrail", "https://docs.aws.amazon.com/pt_br/awscloudtrail/latest/userguide/logging-data-events-with-cloudtrail.html"],
    ["Renovação gerenciada no AWS Certificate Manager", "https://docs.aws.amazon.com/pt_br/acm/latest/userguide/managed-renewal.html"],
    ["O que é o AWS Secrets Manager", "https://docs.aws.amazon.com/pt_br/secretsmanager/latest/userguide/intro.html"],
    ["Criptografia de segredos no AWS Secrets Manager", "https://docs.aws.amazon.com/pt_br/secretsmanager/latest/userguide/security-encryption.html"],
    ["Rotação de segredos no AWS Secrets Manager", "https://docs.aws.amazon.com/pt_br/secretsmanager/latest/userguide/rotating-secrets.html"],
    ["Modelo de responsabilidade compartilhada", "https://aws.amazon.com/pt/compliance/shared-responsibility-model/"],
  ],
};
