// Cenários de decisão dos fundamentos. A resposta e as explicações só entram na página depois que o aluno escolhe
// uma opção e pede a verificação. Cada cenário tem uma única resposta defensável no nível CLF-C02, e as outras opções
// são as estratégias mais confundíveis com ela.
export const decisionScenarios = {
  "estrategias-de-migracao": {
    title: "Pratique a decisão",
    intro: "Escolha uma estratégia em cada cenário e depois verifique. A explicação só aparece depois da sua tentativa.",
    labels: { retire: "Retire", retain: "Retain", rehost: "Rehost", relocate: "Relocate", repurchase: "Repurchase", replatform: "Replatform", refactor: "Refactor" },
    items: [
      {
        id: "ferramenta-sem-uso",
        situation: "Uma ferramenta interna de agendamento foi substituída há um ano e ninguém mais a acessa. Os registros precisam ser guardados por cinco anos.",
        options: ["retain", "repurchase", "retire"],
        answer: "retire",
        explanation: "A ferramenta não tem mais uso. A equipe arquiva os registros exigidos e desativa a aplicação.",
        others: {
          retain: "Retain manteria a ferramenta funcionando, com custo, sem que ninguém precise dela.",
          repurchase: "Repurchase troca a aplicação por outro produto, mas aqui a necessidade deixou de existir.",
        },
      },
      {
        id: "controle-da-fabrica",
        situation: "Um sistema de controle de produção precisa responder de imediato às máquinas da fábrica e foi atualizado no ano passado. A empresa decide reavaliá-lo daqui a dois anos.",
        options: ["retain", "rehost", "retire"],
        answer: "retain",
        explanation: "O sistema continua necessário, e há motivos para mantê-lo no local por enquanto. A decisão será revista mais tarde.",
        others: {
          rehost: "Rehost moveria o sistema agora, contra a decisão de esperar e a necessidade de ficar perto das máquinas.",
          retire: "Retire desligaria um sistema que a fábrica ainda usa.",
        },
      },
      {
        id: "data-center-fechando",
        situation: "Um data center será fechado em quatro meses. O portal da empresa roda em servidores físicos, e a equipe não tem tempo para alterar a aplicação.",
        options: ["replatform", "rehost", "refactor"],
        answer: "rehost",
        explanation: "A equipe replica os servidores para instâncias Amazon EC2 sem mudar o desenho da aplicação e cumpre o prazo. A modernização pode vir depois.",
        others: {
          replatform: "Replatform troca parte da plataforma e exige testar se a aplicação continua compatível. A equipe não tem tempo para isso.",
          refactor: "Refactor redesenha a aplicação: é o caminho mais longo e não cabe no prazo.",
        },
      },
      {
        id: "plataforma-de-virtualizacao",
        situation: "Uma empresa tem centenas de máquinas virtuais em uma plataforma de virtualização. Ela quer levá-las para a versão dessa mesma plataforma hospedada na AWS, mantendo as ferramentas e os processos da equipe de operação.",
        options: ["rehost", "replatform", "relocate"],
        answer: "relocate",
        explanation: "A plataforma de virtualização continua a mesma. Muda só a infraestrutura por baixo dela, sem converter as máquinas virtuais.",
        others: {
          rehost: "Neste cenário, Rehost levaria as máquinas para instâncias Amazon EC2, e a equipe deixaria de operar a mesma plataforma de virtualização, que ela quer manter.",
          replatform: "Replatform troca um componente da plataforma, e aqui a plataforma é justamente o que se quer preservar.",
        },
      },
      {
        id: "folha-de-pagamento",
        situation: "O sistema de folha de pagamento foi desenvolvido pela própria empresa e exige manutenção constante. A empresa decide contratar um serviço de folha de pagamento pronto, acessado pelo navegador.",
        options: ["refactor", "repurchase", "rehost"],
        answer: "repurchase",
        explanation: "A empresa troca a aplicação por um produto oferecido como SaaS e leva para ele os dados necessários.",
        others: {
          refactor: "Refactor manteria um sistema próprio e redesenharia a sua arquitetura, com a equipe ainda responsável pela manutenção.",
          rehost: "Rehost levaria o mesmo sistema para a AWS, com a mesma manutenção.",
        },
      },
      {
        id: "banco-sem-manutencao",
        situation: "Uma loja quer parar de cuidar de backups e atualizações do seu banco MySQL, instalado em um servidor próprio, mas não quer alterar o código da aplicação.",
        options: ["rehost", "refactor", "replatform"],
        answer: "replatform",
        explanation: "O banco passa para um serviço gerenciado, como o Amazon RDS for MySQL, e a aplicação continua com o mesmo código.",
        others: {
          rehost: "Rehost levaria o servidor do banco como está, e a equipe continuaria cuidando de backups e atualizações.",
          refactor: "Refactor mudaria o desenho da aplicação, o que a loja quer evitar.",
        },
      },
      {
        id: "monolito-com-picos",
        situation: "Uma plataforma de vídeos tem picos de acesso e um sistema monolítico em que qualquer falha derruba tudo. A empresa quer que cada função escale e falhe de forma independente.",
        options: ["refactor", "replatform", "repurchase"],
        answer: "refactor",
        explanation: "O objetivo exige mudar a arquitetura: separar as funções em componentes independentes, que escalam e falham isoladamente.",
        others: {
          replatform: "Replatform troca só uma parte da plataforma. O monólito continuaria com as funções acopladas.",
          repurchase: "Repurchase troca por um produto pronto, mas a plataforma de vídeos é o próprio negócio da empresa.",
        },
      },
    ],
  },
  // #108: a resposta depende de onde a criptografia acontece, de quem controla a chave e do que está sendo protegido
  // (o canal ou o objeto gravado). SSE-C e DSSE-KMS aparecem marcados como aprofundamento.
  criptografia: {
    title: "Pratique a escolha",
    intro: "Escolha uma opção em cada cenário e depois verifique. A explicação só aparece depois da sua tentativa.",
    empty: "Escolha uma opção antes de verificar.",
    // Espaço sem quebra em "HTTPS (TLS)": o rótulo da opção não se divide em duas linhas a 320 px com texto a 200%.
    labels: {
      "client-side": "Client-Side Encryption", "sse-s3": "SSE-S3", "sse-kms": "SSE-KMS", "sse-c": "SSE-C",
      "dsse-kms": "DSSE-KMS", tls: "HTTPS\u00a0(TLS)",
    },
    items: [
      {
        id: "sem-exigencia-de-chave",
        situation: "Uma loja guarda no S3 as fotos públicas do catálogo. Não há exigência de controlar ou auditar a chave, e a equipe quer proteção em repouso sem configurar nada nem pagar a mais.",
        options: ["sse-kms", "sse-s3", "dsse-kms"],
        answer: "sse-s3",
        explanation: "O SSE-S3 já é a criptografia padrão de todo objeto novo, sem custo adicional, e o S3 gerencia a chave.",
        others: {
          "sse-kms": "SSE-KMS acrescenta controle e auditoria da chave no KMS, com custo de requisições, sem que o cenário exija isso.",
          "dsse-kms": "DSSE-KMS aplica duas camadas e tem o custo mais alto. Só se justifica quando uma norma exige que o próprio S3 aplique duas camadas.",
        },
      },
      {
        id: "auditar-uso-da-chave",
        situation: "Uma equipe financeira quer decidir quem pode usar a chave que protege os relatórios no S3 e consultar cada uso dessa chave no CloudTrail. A aplicação não deve cifrar os arquivos.",
        options: ["sse-s3", "client-side", "sse-kms"],
        answer: "sse-kms",
        explanation: "Com SSE-KMS e uma chave gerenciada pelo cliente, a política da chave define quem pode usá-la, e o CloudTrail registra cada uso. O S3 continua cifrando o objeto.",
        others: {
          "sse-s3": "No SSE-S3, a chave é gerenciada pelo S3. Não há uma chave do cliente no KMS com política própria e registro de uso.",
          "client-side": "Na criptografia do lado do cliente, a própria aplicação cifra os arquivos, o que o cenário quer evitar.",
        },
      },
      {
        id: "ilegivel-para-a-aws",
        situation: "Um laboratório exige que os laudos já saiam cifrados dos próprios servidores. Nenhum serviço da AWS pode receber o conteúdo legível.",
        options: ["client-side", "sse-kms", "sse-c"],
        answer: "client-side",
        explanation: "Na criptografia do lado do cliente, a aplicação cifra antes do envio e só ela decifra essa camada. O S3 recebe o objeto já cifrado e pode acrescentar a própria criptografia em repouso, mas nunca vê o conteúdo legível.",
        others: {
          "sse-kms": "No SSE-KMS, o S3 recebe o objeto legível, protegido apenas pelo TLS durante o envio, e cifra antes de gravar.",
          "sse-c": "No SSE-C, o cliente fornece a chave, mas quem cifra é o S3. O objeto chega legível ao serviço, protegido apenas pelo TLS.",
        },
      },
      {
        id: "trafego-sem-tls",
        situation: "Os objetos de um bucket já usam SSE-KMS. Uma auditoria descobre que um script antigo envia arquivos ao bucket por HTTP, sem criptografia na conexão.",
        options: ["dsse-kms", "tls", "sse-s3"],
        answer: "tls",
        explanation: "Falta proteger o caminho. O script deve usar HTTPS, e a política do bucket pode negar toda requisição feita sem TLS.",
        others: {
          "dsse-kms": "DSSE-KMS acrescenta uma camada ao objeto gravado, mas não protege o tráfego entre o script e o S3.",
          "sse-s3": "SSE-S3 também protege só o objeto gravado. A conexão continuaria sem criptografia.",
        },
      },
      {
        id: "norma-de-camadas",
        situation: "Uma norma de conformidade exige que o próprio S3 aplique duas camadas de criptografia aos dados em repouso, com chaves gerenciadas na AWS. A aplicação envia os dados sem cifrá-los.",
        options: ["sse-kms", "client-side", "dsse-kms"],
        answer: "dsse-kms",
        deepen: true,
        explanation: "No DSSE-KMS, o próprio S3 cifra os dados duas vezes ao gravá-los: com uma chave de dados gerada pelo KMS e de novo com uma chave AES-256 separada, gerenciada pelo S3. A aplicação não cifra nada.",
        others: {
          "sse-kms": "No SSE-KMS, os dados recebem uma camada. A chave KMS protege a chave de dados, mas isso não é uma segunda camada sobre o objeto.",
          "client-side": "A criptografia do lado do cliente cifra na aplicação, e a norma pede que a aplicação envie os dados sem cifrá-los. Mesmo somada à SSE-S3 do bucket, só uma das duas camadas seria aplicada pelo S3.",
        },
      },
      {
        id: "chave-fora-da-aws",
        situation: "A política de segurança exige que a chave fique no sistema da empresa e seja enviada em cada requisição. O S3 pode cifrar os objetos, mas não pode guardar a chave.",
        options: ["sse-kms", "sse-c", "client-side"],
        answer: "sse-c",
        deepen: true,
        explanation: "No SSE-C, o cliente envia a chave em cada requisição por HTTPS, o S3 cifra e não armazena a chave. Nas Regiões em que novos buckets de uso geral vêm com o SSE-C desabilitado desde abril de 2026, é preciso habilitá-lo explicitamente antes de usar; a FAQ da AWS registra Bahrein e EAU como exceções.",
        others: {
          "sse-kms": "No SSE-KMS, a chave fica no AWS KMS, contra a exigência da política.",
          "client-side": "Na criptografia do lado do cliente, a chave também fica com a empresa, mas é a aplicação que cifra, e o cenário pede que o S3 cifre.",
        },
      },
    ],
  },
};
