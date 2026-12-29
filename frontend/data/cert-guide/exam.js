import { guideDomains, guideFactById } from "./facts.js";

const lastReviewed = "2026-12-29";
const durationMinutes = guideFactById("duration").value;
const totalQuestions = guideFactById("questions").value;
const secondsPerQuestion = Math.round(durationMinutes * 60 / totalQuestions);
const interactions = [
  {
    id: "responsabilidade-ec2",
    type: "quiz",
    cardinality: "single",
    prompt: "Uma equipe administra uma aplicação e o sistema operacional convidado em uma instância Amazon EC2. Qual tarefa cabe à AWS nesse cenário?",
    instruction: "Escolha uma resposta.",
    options: [
      {
        id: "A",
        text: "Instalar atualizações no sistema operacional convidado.",
        feedback: "Na instância EC2 do cenário, a equipe administra e atualiza o sistema operacional convidado.",
      },
      {
        id: "B",
        text: "Manter os servidores físicos onde a instância é hospedada.",
        feedback: "A AWS é responsável pela infraestrutura física que executa as instâncias EC2.",
      },
      {
        id: "C",
        text: "Definir as regras do grupo de segurança da instância.",
        feedback: "A AWS opera a rede física, e a equipe define as regras de tráfego para seus recursos.",
      },
      {
        id: "D",
        text: "Conceder permissões aos usuários da aplicação.",
        feedback: "As permissões da aplicação são administradas pela equipe que a opera.",
      },
    ],
    correct: ["B"],
  },
  {
    id: "imagens-e-fila",
    type: "quiz",
    cardinality: "multiple",
    prompt: "Uma aplicação precisa guardar imagens como objetos identificados por chaves. A geração de miniaturas será feita por consumidores que retiram tarefas de uma fila no próprio ritmo. Quais dois serviços atendem a esses requisitos?",
    instruction: "Escolha duas respostas.",
    options: [
      {
        id: "A",
        text: "Amazon S3",
        feedback: "O S3 armazena cada imagem como um objeto que a aplicação pode encontrar pela chave.",
      },
      {
        id: "B",
        text: "Amazon EBS",
        feedback: "O EBS fornece volumes de blocos. A aplicação precisa de armazenamento de objetos acessíveis por chave.",
      },
      {
        id: "C",
        text: "Amazon SNS",
        feedback: "O SNS publica notificações para assinantes. O cenário pede uma fila da qual os consumidores retiram tarefas.",
      },
      {
        id: "D",
        text: "Amazon SQS",
        feedback: "O SQS guarda mensagens numa fila. Os consumidores podem buscar tarefas à medida que têm capacidade.",
      },
      {
        id: "E",
        text: "Amazon EFS",
        feedback: "O EFS oferece um sistema de arquivos compartilhado. O cenário pede objetos acessíveis por chave.",
      },
    ],
    correct: ["A", "D"],
  },
];

export default {
  id: "exam",
  version: "0.3.0",
  certification: "clf-c02",
  title: "Como funciona o exame",
  summary: "Conheça os domínios, experimente os dois formatos de questão e organize seu tempo na prova CLF-C02.",
  lastReviewed,
  sources: [
    "exam-guide", "certification-page", "before-testing", "after-testing",
    {
      id: "during-testing",
      label: "AWS Certification — Durante o teste",
      url: "https://aws.amazon.com/certification/policies/during-testing/",
      reviewedAt: lastReviewed,
    },
    {
      id: "shared-responsibility",
      label: "AWS — Modelo de responsabilidade compartilhada",
      url: "https://aws.amazon.com/compliance/shared-responsibility-model/",
      reviewedAt: lastReviewed,
    },
    {
      id: "s3-user-guide",
      label: "AWS — Guia do Amazon S3",
      url: "https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html",
      reviewedAt: lastReviewed,
    },
    {
      id: "sqs-developer-guide",
      label: "AWS — Guia do Amazon SQS",
      url: "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html",
      reviewedAt: lastReviewed,
    },
  ],
  sections: [
    {
      id: "visao-geral",
      title: "O que esperar da prova",
      icon: "ui:clock",
      disclosure: "open",
      blocks: [
        {
          type: "text",
          text: "{fact:level}. Cloud Practitioner é uma certificação voltada a quem está começando na nuvem ou trabalha com equipes que a usam. {fact:experience}. A prova de fundamentos dispensa programação, desenho ou implementação de arquiteturas. Você pode seguir para outras certificações AWS sem fazer esta primeiro.",
        },
        {
          type: "list",
          items: [
            "{fact:duration} para {fact:questions}.",
            "{fact:scored}. O exame inclui ainda {fact:unscored}. Essas questões ajudam a AWS a avaliar itens para uso futuro.",
            "O preço de referência é {fact:price} por tentativa. Confira o valor final no checkout local.",
          ],
        },
        { type: "link", label: "Ver a página oficial do exame", source: "certification-page" },
      ],
    },
    {
      id: "dominios",
      title: "Domínios e pesos",
      icon: "pictogram:report",
      disclosure: "collapsed",
      blocks: [
        { type: "text", text: "Os pesos indicam a participação de cada domínio no conteúdo pontuado." },
        { type: "list", items: guideDomains.map(({ id }) => `{domain:${id}}`) },
        { type: "link", label: "Ver as tarefas de cada domínio no guia oficial", source: "exam-guide" },
        { type: "link", label: "Estudar por tarefa na Biblioteca AWS", destination: "tasks" },
      ],
    },
    {
      id: "formatos",
      title: "Formatos e exemplos comentados",
      icon: "pictogram:rule",
      disclosure: "collapsed",
      blocks: [
        { type: "text", text: "{fact:question-types}. Leia quantas respostas o enunciado pede." },
        { type: "text", text: "Os exemplos são exercícios originais do portal. Confira a explicação depois de confirmar sua resposta." },
        { type: "interaction", id: "responsabilidade-ec2" },
        { type: "interaction", id: "imagens-e-fila" },
      ],
    },
    {
      id: "estrategia",
      title: "Como administrar o tempo",
      icon: "ui:flag",
      disclosure: "collapsed",
      blocks: [
        {
          type: "callout",
          tone: "note",
          text: `Com {fact:duration} para {fact:questions}, a média é de aproximadamente ${secondsPerQuestion} segundos por questão, contando a revisão. Use esse ritmo como referência para a prova inteira.`,
        },
        {
          type: "steps",
          items: [
            { title: "Separe tempo para revisar", text: "Reserve alguns minutos no fim para voltar às dúvidas." },
            { title: "Leia o requisito", text: "Identifique o objetivo antes de comparar as opções. Elimine as que deixam de atender a um requisito." },
            { title: "Marque as dúvidas", text: "Se uma questão tomar tempo demais, marque-a para revisão (Flag for Review) e avance." },
            { title: "Responda todas", text: "Confira quantas opções as questões de múltipla resposta pedem. {fact:unanswered}." },
          ],
        },
        { type: "text", text: "O cronômetro fica na tela e um aviso aparece quando faltam 5 minutos. As questões que não pontuam aparecem junto com as demais: dê a todas a mesma atenção." },
        { type: "link", label: "Experimentar os dois formatos", section: "exam/formatos" },
        { type: "link", label: "Praticar com os simulados CLF-C02", destination: "practice" },
      ],
    },
    {
      id: "pontuacao",
      title: "Nota e diferença para os simulados",
      icon: "pictogram:metric",
      disclosure: "collapsed",
      blocks: [
        { type: "text", text: "O resultado usa {fact:scale}, com {fact:passing} no exame como um todo. {fact:compensatory}." },
        {
          type: "comparison",
          columns: [{ id: "aws", title: "Exame AWS" }, { id: "portal", title: "Simulados do portal" }],
          rows: [
            {
              label: "O que o número representa",
              values: {
                aws: "A escala permite comparar versões da prova com dificuldades diferentes. O corte é expresso em pontos. A quantidade de acertos necessária pode variar entre versões.",
                portal: "O percentual é a proporção de acertos sobre o total de questões da tentativa.",
              },
            },
            {
              label: "Questões",
              values: {
                aws: "Elaboradas pela AWS. São {fact:questions}, e as que não pontuam não são identificadas.",
                portal: "Elaboradas para o portal, sem calibração oficial da AWS. Todas entram no percentual.",
              },
            },
            {
              label: "Tempo",
              values: {
                aws: "{fact:duration} para a prova inteira.",
                portal: "O modo de exame começa com {fact:duration} e permite ampliar ou retirar o limite.",
              },
            },
            {
              label: "Quando sai o resultado",
              values: {
                aws: "Em até cinco dias úteis, na sua conta AWS Certification.",
                portal: "Ao finalizar a tentativa, com as explicações.",
              },
            },
            {
              label: "Como usar",
              values: {
                aws: "O resultado geral indica se você atingiu o padrão da certificação.",
                portal: "Use o percentual e as resoluções comentadas para acompanhar a prática e decidir o que revisar.",
              },
            },
          ],
        },
        { type: "link", label: "Consultar a explicação oficial da pontuação", source: "after-testing" },
      ],
    },
  ],
  interactions,
};
