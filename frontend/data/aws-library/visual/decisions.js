// Cenários de decisão dos fundamentos. A resposta e as explicações só entram na página depois que o aluno escolhe
// uma opção e pede a verificação. Cada cenário tem uma única resposta defensável no nível CLF-C02, e as outras opções
// são as estratégias mais confundíveis com ela.
export const decisionScenarios = {
  "classes-do-s3": {
    title: "Qual classe você usaria?",
    intro: "Abra um caso, escolha a classe e verifique o que pesa na decisão.",
    empty: "Escolha uma classe antes de verificar.",
    labels: {
      standard: "S3 Standard", ia: "S3 Standard-IA", one: "S3 One Zone-IA", express: "S3 Express One Zone",
      auto: "S3 Intelligent-Tiering", instant: "S3 Glacier Instant Retrieval",
      flexible: "S3 Glacier Flexible Retrieval", deep: "S3 Glacier Deep Archive",
    },
    items: [
      {
        id: "aulas", title: "Aulas do semestre",
        situation: "Milhares de alunos abrem os mesmos vídeos todos os dias. A escola precisa de várias zonas e quer evitar cobrança por GB recuperado.",
        options: ["ia", "standard", "instant"], answer: "standard",
        explanation: "As leituras frequentes combinam com a classe de uso geral, sem tarifa de recuperação por volume.",
        others: {
          ia: "Cada leitura pode gerar custo de recuperação, que pesa com uso diário.",
          instant: "A leitura é rápida, mas há cobrança por volume recuperado. É uma opção para arquivos raros.",
        },
      },
      {
        id: "acervo", title: "Acervo de notícias",
        situation: "Uma notícia antiga pode voltar à capa a qualquer hora. Os vídeos têm mais de 1 MB. Qual classe adapta a camada ao uso de cada vídeo e mantém leitura imediata por padrão?",
        options: ["auto", "standard", "flexible"], answer: "auto",
        explanation: "Os vídeos têm tamanho elegível. As três camadas automáticas têm acesso direto. Deixe os níveis opcionais de arquivo desligados neste caso.",
        others: {
          standard: "O vídeo abre na hora, mas a classe não ajusta a camada conforme o uso.",
          flexible: "Seria preciso restaurar o vídeo antes de servi-lo ao público.",
        },
      },
      {
        id: "previas", title: "Prévias de fotos",
        situation: "As prévias de um catálogo antigo são pouco vistas e precisam abrir na hora. A equipe mantém os originais em outra região. Qual opção de uso infrequente aceita uma só zona para as cópias?",
        options: ["ia", "express", "one"], answer: "one",
        explanation: "Se perder a zona, a equipe gera novas prévias a partir dos originais.",
        others: {
          ia: "Distribui os dados entre zonas, uma proteção extra que as cópias não exigem.",
          express: "Também usa uma zona, mas prioriza alto desempenho em um bucket de diretório.",
        },
      },
      {
        id: "extratos", title: "Extratos mensais",
        situation: "A cada dois meses há uma consulta aos extratos. A equipe quer uma classe de acesso infrequente com leitura em milissegundos, várias zonas e mínimo faturável de 30 dias.",
        options: ["one", "ia", "instant"], answer: "ia",
        explanation: "A classe combina redundância entre zonas e leitura direta com esse mínimo de cobrança.",
        others: {
          one: "O mínimo é de 30 dias, mas a perda da única zona pode levar os dados junto.",
          instant: "A leitura é direta em várias zonas, mas o mínimo é de 90 dias.",
        },
      },
      {
        id: "quadros", title: "Edição de vídeo",
        situation: "Um estúdio processa quadros milhares de vezes na mesma zona das instâncias EC2. Pode usar um bucket de diretório. Qual classe prioriza latência baixa e estável para esse trabalho?",
        options: ["express", "one", "standard"], answer: "express",
        explanation: "A equipe escolhe a zona do bucket perto das instâncias e obtém acesso em poucos milissegundos.",
        others: {
          one: "No bucket de uso geral, você escolhe a Região. O S3 guarda os dados em uma única zona, sem garantir que seja a mesma das instâncias EC2.",
          standard: "Aceita leituras frequentes, mas não posiciona o bucket de uso geral em uma zona escolhida.",
        },
      },
      {
        id: "mapas", title: "Mapas históricos",
        situation: "Um museu guarda mapas por anos. Cada mapa é lido uma vez por ano, mas o visitante deve abri-lo na hora. Qual classe da família S3 Glacier atende?",
        options: ["deep", "flexible", "instant"], answer: "instant",
        explanation: "O mapa continua acessível em milissegundos, sem pedido prévio de restauração.",
        others: {
          deep: "A espera típica para restaurar o mapa é de horas.",
          flexible: "Mesmo a opção acelerada exige uma restauração.",
        },
      },
      {
        id: "radio", title: "Arquivo da rádio",
        situation: "A rádio aceita restaurar uma gravação de 20 MB antes da leitura. Entre as classes de arquivo, qual oferece a opção Expedited para pedidos urgentes em poucos minutos?",
        options: ["instant", "deep", "flexible"], answer: "flexible",
        explanation: "Com capacidade disponível, a recuperação acelerada costuma levar de 1 a 5 minutos para esse tamanho. O prazo pode variar.",
        others: {
          instant: "A gravação já teria acesso direto. Não há pedido de restauração nessa classe.",
          deep: "Só há as opções Standard e Bulk, com espera de horas.",
        },
      },
      {
        id: "auditoria", title: "Arquivo fiscal",
        situation: "Uma empresa guarda recibos por sete anos. As auditorias são raras e aceitam esperar até dois dias em condições típicas. Qual classe de arquivo tem mínimo de cobrança de 180 dias?",
        options: ["deep", "flexible", "ia"], answer: "deep",
        explanation: "A classe atende à guarda longa. A opção Bulk costuma levar até 48 horas. A política de retenção dos recibos é uma decisão separada.",
        others: {
          flexible: "A restauração pode ser mais rápida e o mínimo de cobrança é de 90 dias.",
          ia: "A leitura é direta e o mínimo de cobrança é de 30 dias.",
        },
      },
    ],
  },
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
  // Um cenário por pilar, com as opções que mais se confundem com a resposta. Os rótulos ficam em inglês, como na
  // documentação original, porque o renderizador dos cenários marca todo rótulo com lang="en".
  "well-architected": {
    title: "Pratique a decisão",
    intro: "Escolha o pilar mais ligado ao objetivo de cada cenário e depois verifique. A explicação só aparece depois da sua tentativa. Os nomes dos pilares estão em inglês, como na documentação original.",
    empty: "Escolha um pilar antes de verificar.",
    labels: {
      operational: "Operational excellence", security: "Security", reliability: "Reliability",
      performance: "Performance efficiency", cost: "Cost optimization", sustainability: "Sustainability",
    },
    items: [
      {
        id: "publicacao-manual",
        situation: "A equipe de um portal copia cada atualização à mão para os servidores. Em dois lançamentos, uma etapa foi esquecida e ninguém registrou o que houve. Ela quer publicar por um processo automatizado, em mudanças pequenas e reversíveis, e revisar cada incidente.",
        options: ["reliability", "operational", "performance"], answer: "operational",
        explanation: "Excelência operacional: a recomendação muda como a equipe publica, observa e aprende com cada incidente.",
        others: {
          reliability: "Confiabilidade também pede mudanças automatizadas, mas trata de a carga continuar correta e se recuperar de falhas. O problema aqui é o processo manual de publicação.",
          performance: "A forma de publicar não muda o tempo de resposta do portal.",
        },
      },
      {
        id: "acesso-aos-dados",
        situation: "Todos usam a mesma credencial de administrador, e ninguém sabe quem leu os dados dos alunos no último mês. A recomendação é dar a cada pessoa só as permissões de que precisa, criptografar os dados e registrar cada acesso.",
        options: ["security", "operational", "reliability"], answer: "security",
        explanation: "Segurança: permissões mínimas, criptografia e registro de acessos protegem dados, sistemas e identidades.",
        others: {
          operational: "Os registros também ajudam a operar, mas aqui servem para rastrear quem acessou os dados e limitar permissões.",
          reliability: "As medidas não mantêm a carga no ar quando algo falha. Elas controlam quem acessa os dados.",
        },
      },
      {
        id: "servidor-unico",
        situation: "O portal de matrículas roda em um único servidor, em uma só zona de disponibilidade. Se ele falhar, as matrículas param. A equipe quer manter uma cópia em outra zona, com troca automática, e testar a recuperação.",
        options: ["performance", "operational", "reliability"], answer: "reliability",
        explanation: "Confiabilidade: redundância em outra zona, recuperação automática e testes mantêm a função correta quando algo falha.",
        others: {
          performance: "A cópia em outra zona não deixa as consultas mais rápidas. Ela mantém a carga funcionando quando algo falha.",
          operational: "Testar a recuperação também faz parte da rotina, mas o objetivo é continuar registrando matrículas quando o servidor ou a zona falhar.",
        },
      },
      {
        id: "videos-lentos",
        situation: "Alunos de outro continente esperam vários segundos para abrir os vídeos, que saem de uma única Região. O portal não cai: só responde devagar. A equipe quer servir os vídeos de locais próximos de quem os acessa.",
        options: ["cost", "performance", "reliability"], answer: "performance",
        explanation: "Eficiência de desempenho: reduzir a latência para quem está longe é usar os recursos de forma eficiente para o requisito de resposta.",
        others: {
          cost: "A recomendação nasceu da espera dos alunos, não do valor da fatura.",
          reliability: "O portal continua no ar. Aqui a lentidão não derruba o portal, e confiabilidade trata de falhas e recuperação.",
        },
      },
      {
        id: "fatura-crescente",
        situation: "A fatura mensal cresce e ninguém sabe quanto cada equipe gasta. A diretoria quer entregar o mesmo resultado pelo menor preço. A recomendação é marcar os recursos por equipe, acompanhar o custo por matrícula e definir um orçamento com alertas.",
        options: ["sustainability", "operational", "cost"], answer: "cost",
        explanation: "Otimização de custos: atribuir gastos, medir o custo por resultado e acompanhar o orçamento buscam valor de negócio pelo menor preço.",
        others: {
          sustainability: "Medir por resultado também aparece em sustentabilidade, mas lá a medida é de energia e recursos. Aqui a medida é dinheiro.",
          operational: "Alertas e métricas também ajudam a operar, mas aqui medem gasto.",
        },
      },
      {
        id: "meta-ambiental",
        situation: "A escola assumiu a meta de reduzir o impacto ambiental de cada matrícula processada. Os servidores usam cerca de 10% da capacidade. A equipe vai desligar o que fica ocioso e medir a energia e os recursos usados por matrícula.",
        options: ["cost", "sustainability", "performance"], answer: "sustainability",
        explanation: "Sustentabilidade: a meta declarada é ambiental, ou seja, usar menos energia e recursos para o mesmo trabalho.",
        others: {
          cost: "Eliminar sobras também reduz a fatura, mas a meta declarada é ambiental, não financeira.",
          performance: "Ajustar o tamanho dos recursos também aparece em eficiência de desempenho. O uso baixo, porém, não diz nada sobre o tempo de resposta, e a meta é usar menos energia e recursos.",
        },
      },
    ],
  },
  // #108: a resposta depende de onde a criptografia acontece, de quem controla a chave e do que está sendo protegido
  // (o canal ou o objeto gravado). SSE-C e DSSE-KMS aparecem marcados como aprofundamento.
  // #237 (O8), segunda fatia: caso resolvido e pistas em níveis. O caso resolvido decide por um serviço que não é opção
  // da prática (Secrets Manager), então não antecipa nenhum cenário. Em cada cenário, a pista 1 aponta a condição e a
  // pista 2 o princípio, sem nomear opção nem serviço.
  criptografia: {
    title: "Pratique a escolha",
    intro: "Se quiser, abra antes o caso resolvido. Depois decida os cenários. As pistas abrem uma de cada vez, e a explicação só aparece depois que você verificar.",
    empty: "Escolha uma opção antes de verificar.",
    // Espaço sem quebra em "HTTPS (TLS)": o rótulo da opção não se divide em duas linhas a 320 px com texto a 200%.
    labels: {
      "client-side": "Client-Side Encryption", "sse-s3": "SSE-S3", "sse-kms": "SSE-KMS", "sse-c": "SSE-C",
      "dsse-kms": "DSSE-KMS", tls: "HTTPS\u00a0(TLS)",
    },
    example: {
      summary: "Ver um caso resolvido",
      situation: "Uma aplicação de agendamento usa a senha do banco de dados, que hoje está escrita no código. A equipe quer guardar a senha fora do código, protegida por criptografia, e trocá-la a cada 30 dias sem editar nem reimplantar a aplicação.",
      steps: [
        ["Leia a condição", "O que precisa de proteção é uma credencial que a aplicação busca e usa, e não um arquivo gravado nem o tráfego."],
        ["Elimine a opção plausível", "O AWS KMS parece servir, porque cifra dados. Mas ele gerencia chaves: não guarda a senha para a aplicação buscar nem a troca no banco."],
        ["Compare o que sobra", "Um arquivo com a senha num bucket com SSE-KMS ficaria protegido em repouso, mas a troca a cada 30 dias continuaria manual."],
        ["Decida", "AWS Secrets Manager. Ele guarda o segredo protegido por uma chave do KMS, a aplicação o busca por API, e a rotação automática troca a senha conforme o agendamento."],
      ],
      reference: { label: "Rotação de segredos no AWS Secrets Manager", url: "https://docs.aws.amazon.com/secretsmanager/latest/userguide/rotating-secrets.html" },
    },
    items: [
      {
        id: "sem-exigencia-de-chave",
        situation: "Uma loja guarda no S3 as fotos públicas do catálogo. Não há exigência de controlar ou auditar a chave, e a equipe quer proteção em repouso sem configurar nada nem pagar a mais.",
        options: ["sse-kms", "sse-s3", "dsse-kms"],
        answer: "sse-s3",
        hints: [
          "O cenário pede algum controle sobre a chave ou só proteção em repouso?",
          "Compare o que cada opção exige de configuração e custo para atender à proteção em repouso pedida.",
        ],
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
        hints: [
          "Quem deve cifrar os relatórios: a aplicação ou o serviço de armazenamento?",
          "A chave precisa de uma política para definir quem a usa. A auditoria precisa do registro das chamadas.",
        ],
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
        hints: [
          "Em que momento o conteúdo já precisa estar cifrado: antes de sair dos servidores ou ao ser gravado?",
          "Se nenhum serviço pode receber o conteúdo legível, a cifra precisa acontecer antes do envio, em quem gera o dado.",
        ],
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
        hints: [
          "Os objetos gravados já estão protegidos. O que ainda fica exposto?",
          "A criptografia em repouso não protege o caminho. A falha está na conexão entre o script e o serviço.",
        ],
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
        hints: [
          "Quantas camadas a norma exige, e quem deve aplicá-las?",
          "Proteger a chave de dados com outra chave não é uma segunda camada sobre os dados. A norma pede duas camadas aplicadas pelo próprio serviço.",
        ],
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
        hints: [
          "Onde a chave deve ficar, e quem deve cifrar?",
          "Se a chave não pode ficar guardada na AWS, mas é o serviço que cifra, a chave precisa acompanhar cada requisição.",
        ],
        explanation: "No SSE-C, o cliente envia a chave em cada requisição por HTTPS, o S3 cifra e não armazena a chave. Nas Regiões em que novos buckets de uso geral vêm com o SSE-C desabilitado desde abril de 2026, é preciso habilitá-lo explicitamente antes de usar; a FAQ da AWS registra Bahrein e EAU como exceções.",
        others: {
          "sse-kms": "No SSE-KMS, a chave fica no AWS KMS, contra a exigência da política.",
          "client-side": "Na criptografia do lado do cliente, a chave também fica com a empresa, mas é a aplicação que cifra, e o cenário pede que o S3 cifre.",
        },
      },
    ],
  },
  // #237 (O8): caso resolvido e pistas em níveis, conforme o pedido da Codex OP 4 e os critérios da Codex OP 5 na #190.
  // O caso resolvido usa outro cenário, e a resposta dele não vence nenhum cenário da prática. Em cada cenário, a pista 1
  // orienta a atenção para a condição, a pista 2 explicita o princípio, e só a verificação mostra o raciocínio. Os
  // rótulos descrevem desenhos em português (labelLang). O retorno cita a reentrega e não promete processamento único.
  "integracao-e-eventos": {
    title: "Pratique com pistas",
    intro: "Se quiser, abra antes o caso resolvido. Depois decida os dois cenários da loja. As pistas abrem uma de cada vez, e a explicação só aparece depois que você verificar.",
    empty: "Escolha um desenho antes de verificar.",
    labelLang: "pt-BR",
    labels: {
      queue: "Fila SQS em comum",
      topic: "Tópico SNS direto aos assinantes",
      fanout: "Tópico SNS com uma fila SQS por função",
    },
    example: {
      summary: "Ver um caso resolvido",
      situation: "Um sistema de monitoramento publica um alerta quando um servidor falha. O painel de plantão e o registro de chamados recebem cada alerta por um endpoint HTTPS e precisam dele na hora. Cada um faz uma coisa diferente com o alerta.",
      steps: [
        ["Leia a condição", "Cada destino precisa da própria cópia de cada alerta, assim que ele é publicado."],
        ["Elimine a opção plausível", "A fila SQS em comum parece servir. Mas quem recebe a mensagem primeiro a processa e apaga, e o outro destino não veria o alerta."],
        ["Compare o que sobra", "Uma fila SQS por função também entregaria as cópias. Só que ninguém precisa buscar alertas no próprio ritmo, e as filas seriam componentes a mais."],
        ["Decida", "Tópico SNS direto aos assinantes. Se um endpoint ficar fora do ar por pouco tempo, o SNS tenta de novo conforme a política de entrega. Esgotadas as tentativas, ele descarta a mensagem, salvo se a assinatura tiver uma fila de mensagens não entregues."],
      ],
      reference: { label: "Novas tentativas de entrega no Amazon SNS", url: "https://docs.aws.amazon.com/sns/latest/dg/sns-message-delivery-retries.html" },
    },
    items: [
      {
        id: "recibos",
        situation: "Uma loja recebe pedidos o dia todo. Duas réplicas do serviço de recibos dividem a mesma tarefa: cada pedido precisa de um único recibo. Numa manutenção, as duas param por 20 minutos, e os pedidos continuam chegando. Os pendentes devem esperar mais de 20 minutos pela configuração escolhida. Qual desenho atende com menos componentes?",
        options: ["topic", "queue", "fanout"],
        answer: "queue",
        hints: [
          "As réplicas fazem a mesma tarefa ou cada uma precisa do próprio pedido?",
          "O item deve ficar disponível até alguém buscá-lo. Depois que a tarefa termina, pode sair da fila.",
        ],
        explanation: "As réplicas buscam os pedidos na mesma fila. Enquanto uma processa um pedido, ele fica invisível para a outra, e quem termina apaga a mensagem. Na pausa, os pedidos esperam na fila: a retenção padrão é de 4 dias e pode ir de 1 minuto a 14 dias. Numa fila Standard, o mesmo pedido pode chegar mais de uma vez, então o serviço deve reconhecer um recibo já emitido.",
        others: {
          topic: "O SNS entrega uma cópia a cada assinante, e as duas réplicas emitiriam o mesmo recibo. Ele não mantém uma fila de pendências para as réplicas: tenta de novo conforme a política de entrega e, esgotadas as tentativas, descarta a mensagem, salvo se a assinatura tiver uma fila de mensagens não entregues.",
          fanout: "Só há uma função, a de recibos. O tópico seria um componente a mais, porque a fila já guarda os pedidos e reparte o trabalho. Com uma fila para cada réplica, cada uma receberia todos os pedidos, e o recibo sairia em dobro.",
        },
        reference: { label: "Ciclo de vida de uma mensagem no Amazon SQS", url: "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html#sqs-message-lifecycle" },
      },
      {
        id: "estoque",
        situation: "Agora a equipe de estoque também precisa de todos os pedidos, inclusive os que a função de recibos já atendeu. A loja publica cada pedido uma única vez. As duas funções não dependem uma da outra: param em horários diferentes e retomam no próprio ritmo. Os pendentes de cada uma devem esperar pela configuração escolhida. Qual desenho atende?",
        options: ["queue", "topic", "fanout"],
        answer: "fanout",
        hints: [
          "Quantas funções precisam de cada pedido? Elas param e retomam juntas?",
          "Uma só publicação pode gerar uma cópia para cada função. Cada cópia espera a sua função e não some quando a outra termina.",
        ],
        explanation: "A loja publica uma vez no tópico, e o SNS entrega uma cópia a cada fila inscrita, uma por função. Cada fila guarda a sua cópia, dentro do período de retenção, até que a função a processe e apague. Assim, cada função segue no próprio ritmo. Se uma fila ficar indisponível, o SNS tenta a entrega de novo por até 23 dias. Na fila Standard, uma mensagem ainda pode chegar mais de uma vez, e cada função deve tolerar a repetição.",
        others: {
          queue: "Com uma fila só, a função que recebe o pedido primeiro o apaga depois de processar, e a outra pode nunca vê-lo.",
          topic: "Cada função receberia uma cópia, mas sem uma fila de pendências própria. Se ela ficar parada além do que a política de entrega cobre, o SNS descarta a mensagem, salvo se a assinatura tiver uma fila de mensagens não entregues.",
        },
        reference: { label: "Fanout do Amazon SNS para filas Amazon SQS", url: "https://docs.aws.amazon.com/sns/latest/dg/sns-sqs-as-subscriber.html" },
      },
    ],
  },
  // #273 (SIGV1): do login ao resultado. Cenários fixos e escritos antes, numa conta autônoma fictícia, sem SCP e sem
  // negação explícita. Os rótulos descrevem desfechos em português (labelLang). Nenhum cenário tem o usuário raiz como
  // ator; a MFA reforça a autenticação e não concede permissão. O S5 é o aprofundamento, sobre a sessão de uma role.
  "identidades-e-permissoes": {
    title: "Do login ao resultado",
    intro: "Premissa de todos os cenários: uma conta AWS autônoma e fictícia, fora de qualquer organização, onde só existem as políticas citadas em cada cenário. Escolha o desfecho de cada tentativa e verifique. A explicação só aparece depois.",
    empty: "Escolha um desfecho antes de verificar.",
    labelLang: "pt-BR",
    labels: {
      authn: "Falha na autenticação",
      denied: "Autenticada; ação negada",
      allowed: "Autenticada; ação permitida",
    },
    items: [
      {
        id: "mfa-incompleta",
        situation: "Ana entra no console com o usuário IAM dela. A senha está correta, mas ela não consegue informar o código do dispositivo MFA registrado para ela.",
        options: ["authn", "denied", "allowed"],
        answer: "authn",
        explanation: "Com MFA configurada, as credenciais e a resposta do dispositivo são exigidas para concluir a entrada. Sem o código, a autenticação não termina e nenhuma permissão chega a ser avaliada.",
        others: {
          denied: "Uma ação só é permitida ou negada depois da autenticação. Aqui a entrada não foi concluída.",
          allowed: "Sem entrar, Ana não faz ação alguma. A senha correta sozinha não basta quando a MFA está configurada.",
        },
        reference: { label: "Autenticação multifator (MFA) no IAM", url: "https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_mfa.html" },
      },
      {
        id: "grupo-com-permissao",
        situation: "Ana entra com senha e MFA e abre o relatório do mês. O grupo Financeiro, do qual ela é membro, tem permissão para ler essa pasta.",
        options: ["authn", "denied", "allowed"],
        answer: "allowed",
        explanation: "Depois de autenticada, a ação é avaliada pelas políticas aplicáveis. A permissão do grupo vale para cada membro, então a leitura é permitida.",
        others: {
          authn: "Ana concluiu a entrada com senha e MFA. A autenticação não falhou.",
          denied: "Existe uma permissão aplicável, concedida ao grupo do qual Ana é membro.",
        },
        reference: { label: "Grupos de usuários do IAM", url: "https://docs.aws.amazon.com/IAM/latest/UserGuide/id_groups.html" },
      },
      {
        id: "excluir-sem-permissao",
        situation: "Ana, já autenticada com MFA, tenta excluir a pasta de relatórios. Nenhuma política aplicável a ela permite excluir.",
        options: ["authn", "denied", "allowed"],
        answer: "denied",
        explanation: "A autenticação foi concluída. Sem permissão aplicável, o pedido é negado por padrão.",
        others: {
          authn: "Ana já está autenticada. O problema não está na entrada.",
          allowed: "Nenhuma política permite a exclusão, e o que não foi permitido é negado por padrão.",
        },
        reference: { label: "Como o IAM funciona: autorização", url: "https://docs.aws.amazon.com/IAM/latest/UserGuide/intro-structure.html#intro-structure-authorization" },
      },
      {
        id: "mfa-nao-concede",
        situation: "Caio ativou MFA ontem. Hoje ele entra com senha e MFA e tenta administrar usuários IAM. Nenhuma política aplicável a ele permite administrar usuários IAM.",
        options: ["authn", "denied", "allowed"],
        answer: "denied",
        explanation: "A MFA reforça a autenticação. O que Caio pode fazer continua definido pelas políticas, e nenhuma concede essa ação.",
        others: {
          authn: "Caio concluiu a entrada com senha e MFA. A autenticação não falhou.",
          allowed: "Ter MFA não concede permissão. Sem uma política que permita a ação, ela é negada por padrão.",
        },
        reference: { label: "Como o IAM funciona: autorização", url: "https://docs.aws.amazon.com/IAM/latest/UserGuide/intro-structure.html#intro-structure-authorization" },
      },
      {
        id: "role-fora-da-pasta",
        deepen: true,
        situation: "A aplicação de relatórios usa a sessão temporária da role dela e tenta gravar fora da única pasta em que as políticas de permissões da role concedem gravação.",
        options: ["authn", "denied", "allowed"],
        answer: "denied",
        explanation: "A sessão da role só faz o que as políticas de permissões da role concedem. Gravar fora da pasta não foi concedido e, por isso, é negado por padrão.",
        others: {
          authn: "A sessão temporária da role já foi obtida. A autenticação foi concluída.",
          allowed: "Só a pasta citada tem permissão de gravação. Fora dela, nenhuma política concede a ação.",
        },
        reference: { label: "Roles do IAM", url: "https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles.html" },
      },
    ],
  },
};
