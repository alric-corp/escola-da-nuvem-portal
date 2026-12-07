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
          rehost: "Rehost converteria cada servidor em uma instância EC2, e a equipe passaria a operar instâncias em vez da mesma plataforma.",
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
};
