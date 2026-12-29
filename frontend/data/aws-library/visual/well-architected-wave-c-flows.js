// Cada seta acompanha o que a legenda descreve (pedido, resposta, evento ou etapa de trabalho).
function segment(caption, nodes, steps) {
  return { caption, summary: nodes.map(({ label }) => label).join(" → "), nodes, steps };
}

// Uma única arquitetura de partida. O que muda entre C05, C07, C09 e C11 é o requisito.
const archive = segment("Do documento ao registro de processamento", [
  { label: "Acervo no Amazon S3", visual: "service:services/s3" },
  { label: "Aviso de criação", visual: "event:pictogram/event" },
  { label: "Fila SQS padrão", visual: "resource:resources/queue" },
  { label: "ECS em Fargate", visual: "service:services/ecs" },
  { label: "Manifestos no S3", visual: "resource:resources/s3-bucket" },
], [
  "O portal grava o documento no S3. O S3 envia à fila um aviso com a referência do arquivo.",
  "Tarefas do ECS em duas zonas de disponibilidade leem a fila, buscam o arquivo no S3 e gravam um registro do resultado, o manifesto, em outro bucket.",
]);

const api = { label: "Amazon API Gateway", visual: "service:services/api-gateway" };
const pdf = { label: "PDF no Amazon S3", visual: "service:services/s3" };
const privateInstance = { label: "EC2 privada", visual: "resource:resources/instance" };
const nat = { label: "NAT Gateway", visual: "resource:resources/nat-gateway" };
const reports = { label: "Laudos no S3", visual: "resource:resources/s3-bucket" };
const partnerRoute = segment("Envio ao parceiro pela internet", [
  privateInstance, nat,
  { label: "Serviço externo", visual: "system:pictogram/globe" },
], ["A aplicação usa o NAT para chamar o parceiro pela internet."]);
const browser = { label: "Navegador", visual: "system:pictogram/browser" };
const balancer = { label: "Balanceador (ALB)", visual: "resource:resources/alb" };
const mapSource = { label: "ECS com JSON original", visual: "service:services/ecs" };

export const wellArchitectedWaveCFlows = {
  C01: {
    before: segment("Publicação de uma nova versão", [
      { label: "Pipeline", visual: "service:services/codepipeline" },
      { label: "Troca manual", visual: "action:pictogram/process" },
      { label: "Consumidores no ECS", visual: "service:services/ecs" },
      { label: "Consulta à fila SQS", visual: "service:services/sqs" },
    ], ["O pipeline prepara a versão. Cada operador atualiza as tarefas a seu modo e elas passam a ler a fila de produção."]),
    after: {
      ...segment("Ensaio antes da publicação", [
        { label: "Pipeline versionado", visual: "service:services/codepipeline" },
        { label: "Teste no ECS", visual: "service:services/ecs" },
        { label: "Conferência da saída", visual: "action:pictogram/search" },
        { label: "Decisão do operador", visual: "actor:pictogram/user" },
      ], [
        "O pipeline testa a nova versão em um ambiente separado. Se a saída divergir da esperada, a publicação para.",
        "O operador aprova a troca em produção e pode retornar à versão anterior pelo procedimento ensaiado.",
      ]),
      verification: "Confira quantas versões têm registro da amostra, do resultado, do responsável e do teste de reversão.",
    },
  },
  C02: {
    before: segment("Avisos do sistema de importação", [
      { label: "Métricas de Lambda e SQS", visual: "data:pictogram/metric" },
      { label: "Amazon CloudWatch", visual: "service:services/cloudwatch" },
      { label: "Canal comum", visual: "actor:pictogram/users" },
    ], ["A função Lambda processa a fila SQS. Alarmes separados de cada serviço chegam ao mesmo canal, sem plantão definido."]),
    after: {
      ...segment("Do atraso à revisão do plantão", [
        { label: "Entregas em atraso", visual: "data:pictogram/clock" },
        { label: "Alarme do CloudWatch", visual: "service:services/cloudwatch" },
        { label: "Plantão e primeira ação", visual: "actor:pictogram/users" },
        { label: "Rotina revisada", visual: "data:pictogram/document" },
      ], [
        "A aplicação informa os atrasos ao CloudWatch. O alarme indica a equipe e a primeira ação prevista para a falha.",
        "Após o ensaio, o plantão compara resultados rápidos e tardios e registra a nova versão da rotina.",
      ]),
      verification: "Repita a falha do fornecedor e confira quem recebeu cada alerta, qual ação tomou e em quanto tempo.",
    },
  },
  C03: {
    before: segment("Acesso às exportações", [
      { label: "Equipe", visual: "actor:pictogram/users" },
      { label: "Função administrativa", visual: "resource:resources/iam-role" },
      { label: "Arquivos no S3", visual: "service:services/s3" },
    ], ["A equipe compartilha uma função do IAM. A trilha do CloudTrail registra apenas eventos de gerenciamento, como mudanças no bucket."]),
    after: {
      ...segment("Da leitura à evidência protegida", [
        { label: "Identidade individual", visual: "actor:pictogram/user" },
        { label: "Sessão da função", visual: "resource:resources/iam-role" },
        { label: "Leitura no S3", visual: "service:services/s3" },
        { label: "Evento no CloudTrail", visual: "service:services/cloudtrail" },
        { label: "Registro protegido", visual: "data:pictogram/lock" },
      ], [
        "Cada pessoa autorizada usa uma sessão vinculada à sua identidade. O CloudTrail registra as leituras dos objetos de exportação.",
        "A equipe investiga os eventos em um destino restrito, sem abrir os arquivos sensíveis.",
      ]),
      verification: "Leia um objeto de teste, localize a sessão no evento e ensaie a contenção do acesso preservando a evidência.",
    },
  },
  C04: {
    before: segment("Rotina de cópia do banco", [
      { label: "Banco de pedidos", visual: "data:pictogram/data" },
      { label: "AWS Backup", visual: "service:services/backup" },
      { label: "Cofre da equipe", visual: "system:pictogram/folder" },
    ], ["O AWS Backup cria cópias programadas em um cofre. A equipe de rotina também pode excluir essas cópias."]),
    after: {
      ...segment("Retenção e ensaio de restauração", [
        { label: "AWS Backup", visual: "service:services/backup" },
        { label: "Cofre com retenção", visual: "system:pictogram/lock" },
        { label: "Restauração autorizada", visual: "action:pictogram/restore" },
        { label: "Dados para conferência", visual: "data:pictogram/data" },
      ], [
        "O cofre retém os pontos de recuperação durante o prazo previsto. A aplicação e a operação de rotina ficam sem permissão para remover o bloqueio.",
        "A equipe de recuperação usa uma função separada para restaurar uma cópia em ambiente isolado.",
      ]),
      verification: "Confirme que a aplicação e a equipe de rotina não conseguem excluir as cópias. Confira os pedidos restaurados pela equipe autorizada.",
    },
  },
  C05: {
    before: archive,
    after: {
      ...segment("Ordem das ações de cada tarefa", [
        { label: "Leitura no SQS", visual: "service:services/sqs" },
        { label: "Processamento no ECS", visual: "service:services/ecs" },
        { label: "Resultado único no S3", visual: "resource:resources/s3-object" },
        { label: "Exclusão da mensagem", visual: "action:pictogram/message" },
      ], [
        "A tarefa grava o manifesto pelo identificador do resultado ou confirma que ele já existe. Só então exclui a mensagem.",
        "Se a tarefa cair antes da exclusão, outra poderá ler a mensagem de novo após o prazo de invisibilidade e concluir a operação.",
      ]),
      verification: "Interrompa tarefas antes e depois da gravação. Ao fim do lote, compare os documentos aceitos com os manifestos únicos.",
    },
  },
  C06: {
    before: segment("Exclusão confirmada no banco", [
      { label: "Aplicação", visual: "system:pictogram/app" },
      { label: "Instância ativa do RDS", visual: "service:services/rds" },
      { label: "Instância em espera", visual: "resource:resources/rds-multi-az" },
    ], ["A aplicação apagou registros válidos. Na implantação de instância Multi-AZ, o RDS replica as alterações para outra zona. A infraestrutura está saudável."]),
    after: {
      ...segment("Retorno ao estado anterior", [
        { label: "Backups do RDS", visual: "service:services/rds" },
        { label: "Nova instância", visual: "action:pictogram/restore" },
        { label: "Conferência dos dados", visual: "action:pictogram/search" },
        { label: "Reconexão da aplicação", visual: "system:pictogram/app" },
      ], [
        "O RDS restaura o ponto escolhido em outra instância e preserva a atual.",
        "A equipe confere os registros, reconcilia as gravações posteriores e só então redireciona a aplicação.",
      ]),
      verification: "Meça a perda efetiva de dados e o tempo até a primeira gravação válida após a troca. Compare com 15 minutos e uma hora.",
    },
  },
  C07: {
    before: archive,
    after: {
      ...segment("Ajuste de capacidade durante o pico", [
        { label: "Fila SQS", visual: "resource:resources/queue" },
        { label: "Pendências por tarefa", visual: "data:pictogram/metric" },
        { label: "Ajuste automático", visual: "action:pictogram/capacity-up" },
        { label: "Tarefas do ECS", visual: "service:services/ecs" },
      ], [
        "A equipe mede quantas mensagens aguardam por tarefa ativa. O serviço aumenta a quantidade de tarefas até o limite testado.",
        "Quando a fila diminui, o serviço reduz a capacidade. A equipe configura a proteção das tarefas em andamento durante a redução.",
      ]),
      verification: "Repita a rajada e confira o prazo de oito minutos para 95% dos documentos. Inclua a partida das tarefas, os erros e o custo.",
    },
  },
  C08: {
    before: segment("Geração da prova", [
      api, { label: "Lambda com 512 MiB", visual: "service:services/lambda" }, pdf,
    ], ["O API Gateway recebe o pedido. A função Lambda monta o PDF e o grava no S3. A etapa que mais demora é o processamento do documento pela CPU."]),
    after: {
      ...segment("Geração com a configuração do piloto", [
        api, { label: "Lambda com 1.024 MiB", visual: "service:services/lambda" }, pdf,
      ], ["O pedido e o destino do PDF permanecem iguais. A função recebe mais memória e mais capacidade de processamento."]),
      verification: "Compare o tempo de 95% das provas, o custo por mil PDFs válidos e a qualidade dos arquivos após a mudança.",
    },
  },
  C09: {
    before: archive,
    after: {
      ...segment("Nova composição do custo da mesma frota", [
        { label: "Uso do Fargate", visual: "service:services/fargate" },
        { label: "Parcela coberta e excedente", visual: "decision:pictogram/split" },
        { label: "Custo total do acervo", visual: "data:pictogram/billing" },
        { label: "Custo por mil documentos", visual: "result:pictogram/report" },
      ], [
        "A arquitetura de processamento continua igual. O plano cobre o uso elegível até o compromisso por hora. O excedente segue sob demanda.",
        "A equipe soma o compromisso do período e os demais gastos, incluindo o excedente, e compara o custo por mil documentos válidos.",
      ]),
      verification: "Acompanhe a utilização do compromisso e confira se o custo amortizado por mil documentos caiu ao menos 10%, sem contar repetições.",
    },
  },
  C10: {
    before: {
      ...segment("Envio ao bucket da mesma Região", [privateInstance, nat, reports], [
        "A aplicação na EC2 usa o NAT para enviar os laudos ao S3. O NAT cobra pelo volume processado.",
      ]),
      continuations: [partnerRoute],
    },
    after: {
      ...segment("Rota específica para os laudos", [
        privateInstance, { label: "Gateway endpoint do S3", visual: "resource:resources/gateway-endpoint" }, reports,
      ], ["A rota da aplicação para o S3 passa pelo endpoint. Os bytes dos laudos deixam de atravessar o NAT."]),
      continuations: [partnerRoute],
      verification: "Teste os dois destinos após a troca de rota, confirme a reconexão e compare o processamento no NAT e o custo por laudo.",
    },
  },
  C11: {
    before: archive,
    after: {
      ...segment("Trabalho necessário por manifesto", [
        { label: "Mensagem do SQS", visual: "service:services/sqs" },
        { label: "Arquivo e versão", visual: "decision:pictogram/search" },
        { label: "Reuso ou processamento", visual: "service:services/ecs" },
        { label: "Manifesto válido no S3", visual: "resource:resources/s3-object" },
      ], [
        "A tarefa busca o resultado pela versão do arquivo e do processamento. Reutiliza o manifesto válido ou coordena o trabalho pendente com as demais tarefas.",
        "O piloto compara a oferta atual com uma opção compatível usando o mesmo lote, inclusive os arquivos repetidos.",
      ]),
      verification: "Estime o uso de vCPU ao longo do lote, incluindo as consultas. Compare segundos de vCPU por manifesto, prazo, falhas e conteúdo.",
    },
  },
  C12: {
    before: segment("Pedido do mapa quando falta uma cópia na borda", [
      browser, { label: "CloudFront", visual: "service:services/cloudfront" }, balancer, mapSource,
    ], ["O CloudFront encaminha o pedido da borda até a aplicação de origem no ECS pelo balanceador. O arquivo do mapa, em formato JSON, volta sem compressão."]),
    after: {
      ...segment("Resposta com compressão na borda", [
        mapSource, balancer, { label: "CloudFront comprime", visual: "service:services/cloudfront" }, browser,
      ], ["A aplicação devolve o original. O CloudFront pode comprimir os objetos elegíveis para navegadores compatíveis e guardar a variante em cache."]),
      continuations: [segment("Resposta com compressão na origem", [
        { label: "ECS escolhe a variante", visual: "service:services/ecs" }, balancer,
        { label: "CloudFront armazena", visual: "service:services/cloudfront" }, browser,
      ], ["A aplicação comprime quando o navegador aceita. O CloudFront guarda e entrega a variante compatível sem comprimi-la de novo."])],
      verification: "Teste clientes com e sem compressão. Confira conteúdo equivalente, média por abertura até 0,30 MiB e índice de custo até 80.",
    },
  },
};
