import { fundamentalDomains } from "../aws-library/clf-c02/fundamentals/domains.js";
import { facts } from "./facts.js";
import { sources } from "./sources.js";

const lastReviewed = "2026-12-12";
const sourcesForExamples = [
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
];

const interactions = [
  {
    id: "responsabilidade-ec2",
    sectionId: "formatos",
    type: "single-choice",
    title: "Múltipla escolha",
    prompt: "Uma equipe administra uma aplicação e o sistema operacional convidado em uma instância Amazon EC2. Qual tarefa cabe à AWS nesse cenário?",
    instruction: "Escolha uma resposta.",
    options: [
      {
        id: "patches",
        label: "Instalar atualizações no sistema operacional convidado.",
        feedback: "Na instância EC2 do cenário, a equipe administra e atualiza o sistema operacional convidado.",
      },
      {
        id: "hardware",
        label: "Manter os servidores físicos onde a instância é hospedada.",
        feedback: "A AWS é responsável pela infraestrutura física que executa as instâncias EC2.",
      },
      {
        id: "security-group",
        label: "Definir as regras do grupo de segurança da instância.",
        feedback: "A AWS opera a rede física, e a equipe define as regras de tráfego para seus recursos.",
      },
      {
        id: "access",
        label: "Conceder permissões aos usuários da aplicação.",
        feedback: "As permissões da aplicação são administradas pela equipe que a opera.",
      },
    ],
    correctIds: ["hardware"],
    explanation: "Identifique de quem é o recurso. A AWS cuida da infraestrutura física. A equipe administra a aplicação, o sistema convidado e suas configurações de acesso.",
    reset: true,
  },
  {
    id: "imagens-e-fila",
    sectionId: "formatos",
    type: "multiple-response",
    title: "Múltipla resposta",
    prompt: "Uma aplicação precisa guardar imagens como objetos identificados por chaves. A geração de miniaturas será feita por consumidores que retiram tarefas de uma fila no próprio ritmo. Quais dois serviços atendem a esses requisitos?",
    instruction: "Escolha duas respostas.",
    options: [
      {
        id: "s3",
        label: "Amazon S3",
        feedback: "O S3 armazena cada imagem como um objeto que a aplicação pode encontrar pela chave.",
      },
      {
        id: "ebs",
        label: "Amazon EBS",
        feedback: "O EBS fornece volumes de blocos. A aplicação precisa de armazenamento de objetos acessíveis por chave.",
      },
      {
        id: "sns",
        label: "Amazon SNS",
        feedback: "O SNS publica notificações para assinantes. O cenário pede uma fila da qual os consumidores retiram tarefas.",
      },
      {
        id: "sqs",
        label: "Amazon SQS",
        feedback: "O SQS guarda mensagens numa fila. Os consumidores podem buscar tarefas à medida que têm capacidade.",
      },
      {
        id: "efs",
        label: "Amazon EFS",
        feedback: "O EFS oferece um sistema de arquivos compartilhado. O cenário pede objetos acessíveis por chave.",
      },
    ],
    correctIds: ["s3", "sqs"],
    explanation: "Separe os dois requisitos. O armazenamento do arquivo pede objetos por chave. A execução posterior pede uma fila que os consumidores leem no próprio ritmo.",
    reset: true,
  },
];

const {
  durationMinutes, totalQuestions, scoredQuestions, unscoredQuestions, referencePrice, minScore, maxScore, passingScore,
} = facts;
const secondsPerQuestion = Math.round(durationMinutes * 60 / totalQuestions);
const score = (value) => new Intl.NumberFormat("pt-BR").format(value);
const exam = {
  id: "exam",
  version: 1,
  certification: "clf-c02",
  title: "Como funciona o exame",
  summary: "Conheça os domínios, experimente os dois formatos de questão e organize seu tempo na prova CLF-C02.",
  lastReviewed,
  sources: [...sources, ...sourcesForExamples],
  sections: [
    {
      id: "visao-geral",
      title: "O que esperar da prova",
      icon: "clock",
      disclosure: "essential",
      blocks: [
        {
          type: "text",
          text: "Cloud Practitioner é uma certificação Foundational, voltada a quem está começando na nuvem ou trabalha com equipes que a usam. Até seis meses de contato com a AWS são desejáveis. A prova de fundamentos dispensa programação, desenho ou implementação de arquiteturas. Você pode seguir para outras certificações AWS sem fazer esta primeiro.",
        },
        {
          type: "list",
          items: [
            `${durationMinutes} minutos para ${totalQuestions} questões.`,
            `${scoredQuestions} questões afetam a nota. As ${unscoredQuestions} restantes não são identificadas e ajudam a AWS a avaliar questões para uso futuro.`,
            `O preço de referência é ${referencePrice.currency} ${referencePrice.amount} por tentativa. Confira o valor final no checkout local.`,
          ],
        },
      ],
    },
    {
      id: "dominios",
      title: "Domínios e pesos",
      icon: "report",
      disclosure: "essential",
      blocks: [
        { type: "text", text: "Os pesos indicam a participação de cada domínio no conteúdo pontuado." },
        {
          type: "comparison",
          headers: ["Domínio", "Peso na parte pontuada"],
          rows: fundamentalDomains.map(({ title, weight }) => [title, `${weight}%`]),
        },
        { type: "link", label: "Estudar pelas tarefas dos domínios", href: "?biblioteca=clf-c02%2Ftarefas" },
      ],
    },
    {
      id: "formatos",
      title: "Formatos e exemplos comentados",
      icon: "rule",
      disclosure: "essential",
      blocks: [
        {
          type: "list",
          items: [
            "Na múltipla escolha, há uma resposta correta entre quatro opções.",
            "Na múltipla resposta, há duas ou mais corretas entre cinco ou mais opções. Leia quantas respostas o enunciado pede.",
          ],
        },
        { type: "text", text: "Os exemplos são exercícios originais do portal. Confira a explicação depois de confirmar sua resposta." },
      ],
    },
    {
      id: "estrategia",
      title: "Como administrar o tempo",
      icon: "decision",
      disclosure: "essential",
      blocks: [
        {
          type: "callout",
          text: `A conta ${durationMinutes} min ÷ ${totalQuestions} dá cerca de ${secondsPerQuestion} segundos por questão, contando a revisão. Use a média como referência para a prova inteira.`,
        },
        {
          type: "steps",
          items: [
            "Reserve alguns minutos no fim para voltar às dúvidas.",
            "Identifique o objetivo e os requisitos antes de comparar as opções. Elimine as que não atendem ao cenário.",
            "Marque para revisão as questões que consomem mais tempo e avance.",
            "Na revisão, confira a quantidade de opções nas questões de múltipla resposta e responda todas. Deixar em branco conta como erro. O chute não tem penalidade adicional.",
          ],
        },
        { type: "text", text: "As questões que não pontuam aparecem junto com as demais. Dê a todas a mesma atenção." },
        { type: "link", label: "Praticar nos Simulados CLF-C02", href: "?simulados=clf-c02" },
      ],
    },
    {
      id: "pontuacao",
      title: "Como ler a nota",
      icon: "metric",
      disclosure: "essential",
      blocks: [
        {
          type: "text",
          text: `A certificação usa escala de ${score(minScore)} a ${score(maxScore)}, com aprovação a partir de ${score(passingScore)} no exame como um todo. Os domínios contribuem com seus pesos para o resultado geral.`,
        },
        {
          type: "comparison",
          headers: ["Resultado", "Como interpretar"],
          rows: [
            ["Nota oficial da AWS", "A escala permite comparar versões da prova com dificuldades diferentes. O corte é expresso em pontos. A quantidade de acertos necessária pode variar entre versões."],
            ["Percentual nos simulados do portal", "É a proporção de acertos sobre o total de questões da tentativa. Use para acompanhar sua prática e revisar o que errou."],
          ],
        },
      ],
    },
  ],
  interactions,
};

export default exam;
