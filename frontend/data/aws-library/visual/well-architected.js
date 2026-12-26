// #327 · Contrato de consumo proposto por Carbon OP 1. Onda A aprovada na matriz #329.
import { wellArchitectedFlows } from "./well-architected-flows.js";

export const wellArchitectedWaveAScenarios = [
  {
    id: "A01", wave: "A", reviewedAt: "2026-12-26",
    title: "Corrigir configuração nos importadores de acervo",
    requirement: "Corrigir a mesma configuração em 60 importadores EC2 em até 30 minutos. Uma mudança que falhe em duas máquinas deve parar antes de alcançar o próximo lote. A importação continua nos demais nós.",
    premises: ["O agente é o programa instalado em cada importador. O modelo de execução define a configuração das novas instâncias."],
    beforeArchitecture: wellArchitectedFlows.A01.before,
    options: [
      {
        id: "A", label: "Executar o mesmo script em toda a frota ao mesmo tempo",
        feedback: "Uniformizaria os comandos, mas uma configuração inválida se espalharia antes de a equipe poder avaliar o primeiro lote.",
      },
      {
        id: "B", label: "Usar um runbook versionado em lotes no Systems Manager Automation",
        feedback: "A equipe aprova lotes pequenos e inclui a verificação do agente como etapa do runbook. Com um erro tolerado, a segunda falha impede novas execuções. As já iniciadas terminam. Antes de liberar outro lote, conferir o total acumulado e o tempo. Atualizar também o modelo para as futuras substituições.",
      },
      {
        id: "C", label: "Substituir os importadores com o modelo atual do Auto Scaling",
        feedback: "Confiabilidade se beneficia da reposição de nós com falha, mas cada substituto recebe a configuração antiga. Uma atualização por etapas com um modelo corrigido seria outra solução.",
      },
    ],
    accepted: ["B"],
    primaryPillars: ["excelencia-operacional"],
    principles: ["OP2", "REL5"],
    applications: {
      OP2: "Um roteiro automático, o runbook, inclui a verificação do agente e limita a exposição de cada lote.",
      REL5: "Confiabilidade depende também de repetir a configuração aprovada quando o grupo substitui uma máquina.",
    },
    secondaryEffects: "Excelência operacional torna uma alteração repetível, com limites e registro de cada execução. Confiabilidade mantém a importação disponível durante a mudança. Apenas repor máquinas não corrige o procedimento.",
    tradeoff: "Lotes menores limitam quantas máquinas podem receber um erro, mas levam mais tempo. Simule duas falhas em lotes diferentes, confira a interrupção e cronometre a mudança completa antes de aceitar a janela de 30 minutos.",
    afterArchitecture: wellArchitectedFlows.A01.after,
    relatedRefs: ["s:systems-manager", "s:auto-scaling", "f:well-architected"],
    sources: [
      { label: "Systems Manager Automation", url: "https://docs.aws.amazon.com/systems-manager/latest/userguide/running-automations-scale-controls.html" },
      { label: "Atualização de instâncias", url: "https://docs.aws.amazon.com/autoscaling/ec2/userguide/asg-instance-refresh.html" },
    ],
  },
  {
    id: "A02", wave: "A", reviewedAt: "2026-12-26",
    title: "Uma nova versão da API de reservas",
    requirement: "Publicar um campo opcional sem interromper clientes antigos e poder voltar à revisão anterior em até cinco minutos se crescer a taxa de reservas rejeitadas.",
    premises: ["O esquema define a estrutura dos dados. O pipeline executa as etapas de publicação. Rollback significa voltar à revisão anterior."],
    beforeArchitecture: wellArchitectedFlows.A02.before,
    options: [
      {
        id: "A", label: "Manter o esquema compatível e enviar parte do tráfego à nova versão",
        feedback: "A versão antiga continua lendo os registros. O ECS permite implantação gradual nativa ou via CodeDeploy. Configure a reversão em resposta ao alarme do CloudWatch. O ensaio deve cronometrar a reversão e confirmar reservas válidas.",
      },
      {
        id: "B", label: "Ampliar o número de tarefas da nova versão antes de trocar todo o tráfego",
        feedback: "A capacidade adicional absorve demanda, mas uma incompatibilidade permanece em todas as tarefas da revisão nova.",
      },
      {
        id: "C", label: "Trocar versão e esquema juntos e usar o rollback da aplicação",
        feedback: "Voltar o código não desfaz a mudança nos dados. A versão anterior pode deixar de ler registros transformados de modo incompatível.",
      },
    ],
    accepted: ["A"],
    primaryPillars: ["excelencia-operacional"],
    principles: ["OP1", "OP3", "REL5"],
    applications: {
      OP1: "O alarme transforma o aumento de rejeições em uma ação da equipe.",
      OP3: "A pequena amostra de tráfego limita o alcance da mudança e a versão anterior continua disponível.",
      REL5: "Automatizar a reversão ajuda a Confiabilidade ao reduzir o tempo de reação.",
    },
    secondaryEffects: "A equipe publica aos poucos e mede rejeições por versão para saber quando voltar. Esse controle de cada mudança é o foco de Excelência operacional. Confiabilidade também ganha quando menos clientes sofrem a falha, mas aumentar a frota não torna uma mudança reversível.",
    tradeoff: "Duas versões consomem recursos ao mesmo tempo. Um alarme lento ou poucas reservas no teste podem atrasar a detecção. Os cinco minutos incluem detectar o problema e voltar ao serviço anterior.",
    afterArchitecture: wellArchitectedFlows.A02.after,
    relatedRefs: ["s:ecs", "s:cloudwatch", "f:well-architected"],
    sources: [
      { label: "Implantação canário no ECS", url: "https://docs.aws.amazon.com/AmazonECS/latest/developerguide/canary-deployment.html" },
      { label: "Implantações azul/verde no ECS", url: "https://docs.aws.amazon.com/AmazonECS/latest/developerguide/deployment-type-bluegreen.html" },
    ],
  },
  {
    id: "A03", wave: "A", reviewedAt: "2026-12-26",
    title: "Arquivos enviados por um parceiro",
    requirement: "Um parceiro deve enviar arquivos ao prefixo de importação de produção. O parceiro não pode ler os objetos importados nem alcançar os recursos de prática. Validar as três ações em um roteiro de teste.",
    premises: ["Um prefixo é o início do nome de um objeto no Amazon S3. Uma role é uma função do IAM que uma identidade autorizada pode assumir."],
    beforeArchitecture: wellArchitectedFlows.A03.before,
    options: [
      {
        id: "A", label: "Criar duas pastas no mesmo bucket e manter a chave do parceiro",
        feedback: "Organiza objetos, mas a capacidade de ler ou gravar continua dependendo das permissões. O nome da pasta não isola a conta.",
      },
      {
        id: "B", label: "Replicar os dados para outra Região e trocar a chave a cada 90 dias",
        feedback: "A rotação encurta a vida de uma chave vazada e a cópia pode ajudar na recuperação. A identidade continua podendo ler os objetos e acessar a prática.",
      },
      {
        id: "C", label: "Separar as contas e criar uma role que só grava no prefixo aprovado",
        feedback: "O AWS STS fornece credenciais temporárias para a sessão. A política de confiança determina quem pode assumir a role e a de permissões limita suas ações. Desativar a chave anterior, versionar as políticas e automatizar a verificação de acesso na implantação. O teste confirma a gravação autorizada e a recusa de leitura e acesso à prática.",
      },
    ],
    accepted: ["C"],
    primaryPillars: ["seguranca"],
    principles: ["SEG1", "SEG4", "SEG6"],
    applications: {
      SEG1: "O parceiro assume uma função do IAM com permissão específica para envio.",
      SEG4: "O teste de acesso acompanha a publicação de cada versão das políticas.",
      SEG6: "Enviar arquivos não exige permitir que o parceiro leia os dados importados.",
    },
    secondaryEffects: "Segurança define quem pode fazer cada operação. Uma cópia em outra Região pode apoiar Confiabilidade na recuperação de dados e ainda assim deixar o parceiro ler arquivos que não deveria.",
    tradeoff: "A equipe passa a administrar políticas, contas e renovação de sessões. Use arquivos de teste para comprovar a gravação no prefixo autorizado, a recusa de leitura e a recusa de acesso à prática.",
    afterArchitecture: wellArchitectedFlows.A03.after,
    relatedRefs: ["s:iam", "s:s3", "f:well-architected"],
    sources: [
      { label: "Roles do IAM", url: "https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles.html" },
    ],
  },
  {
    id: "A04", wave: "A", reviewedAt: "2026-12-26",
    title: "Tráfego do portal de inscrições",
    requirement: "Inspecionar as requisições web antes da aplicação e impedir acesso direto ao ALB fora da distribuição autorizada. O banco deve receber tráfego apenas da aplicação. Exigir HTTPS nos trechos web, conexão criptografada com o banco e criptografia em repouso.",
    premises: ["O Application Load Balancer (ALB) distribui requisições para a aplicação. A origem é o servidor que atende à distribuição de conteúdo."],
    beforeArchitecture: wellArchitectedFlows.A04.before,
    options: [
      {
        id: "A", label: "Usar Route 53, CloudFront com AWS WAF e acesso restrito ao ALB",
        feedback: "DNS responde à consulta de nome. O navegador usa HTTPS com CloudFront, que aplica a ACL web e encaminha ao ALB por um caminho permitido. O ALB pode ficar privado com uma origem de VPC do CloudFront. Se for público, aceite só requisições com um cabeçalho secreto da distribuição, via HTTPS. Restrinja o banco à aplicação e use criptografia em trânsito e em repouso.",
      },
      {
        id: "B", label: "Usar verificações de integridade do Route 53 para filtrar o tráfego web",
        feedback: "Elas ajudam a decidir para onde resolver um nome em alguns desenhos. A inspeção do tráfego HTTP e o bloqueio direto da origem continuam sem controle.",
      },
      {
        id: "C", label: "Revisar a exposição do ALB e registrar o risco no Well-Architected Tool",
        feedback: "O Tool organiza o diagnóstico e as ações da revisão. AWS WAF é o serviço de inspeção HTTP. O registro não configura a borda.",
      },
    ],
    accepted: ["A"],
    primaryPillars: ["seguranca"],
    principles: ["SEG3", "SEG5"],
    applications: {
      SEG3: "Inspeção na borda, origem restrita e rede privada protegem caminhos diferentes.",
      SEG5: "HTTPS protege o percurso web. A conexão com o banco e o armazenamento também precisam de criptografia.",
    },
    secondaryEffects: "Segurança controla quem chega à aplicação e quais requisições passam. Confiabilidade usa verificações de saúde para desviar tráfego quando um destino falha. Um destino saudável ainda pode receber uma requisição maliciosa.",
    tradeoff: "Regras muito amplas do WAF podem barrar inscrições válidas. Teste o bloqueio e o envio legítimo. Manter origens privadas exige planejar a conectividade e os certificados.",
    afterArchitecture: wellArchitectedFlows.A04.after,
    relatedRefs: ["s:waf", "s:cloudfront", "f:well-architected"],
    sources: [
      { label: "CloudFront e AWS WAF", url: "https://docs.aws.amazon.com/waf/latest/developerguide/cloudfront-waf-use-cases.html" },
      { label: "Restrição de acesso ao balanceador", url: "https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/restrict-access-to-load-balancer.html" },
    ],
  },
  {
    id: "A05", wave: "A", reviewedAt: "2026-12-26",
    title: "Receber comprovantes após perder uma AZ",
    requirement: "Durante um ensaio de perda de AZ, voltar a confirmar gravações dentro de cinco minutos e reconciliar os comprovantes já confirmados. A capacidade que restar após a falha precisa atender à carga.",
    premises: ["Uma Zona de Disponibilidade (AZ) pode falhar por inteiro. O prazo de cinco minutos é a meta do ensaio."],
    beforeArchitecture: wellArchitectedFlows.A05.before,
    options: [
      {
        id: "A", label: "Usar instâncias EC2 maiores na mesma AZ e aumentar a frequência dos backups",
        feedback: "Há mais capacidade em condições normais e pontos adicionais de restauração, mas toda a camada de aplicação ainda perde a mesma AZ.",
      },
      {
        id: "B", label: "Manter duas AZs, cada uma pronta para toda a carga, e usar RDS Multi-AZ",
        feedback: "O ALB envia tráfego a destinos saudáveis. A replicação síncrona para o standby preserva as gravações confirmadas ao perder uma AZ. A troca do banco costuma levar de 60 a 120 segundos e pode demorar mais. A aplicação precisa se reconectar pelo endpoint do banco. Gravações devem ser repetíveis sem duplicar comprovantes. Cada zona já deve sustentar a carga prevista sozinha. Se o pico exige dez instâncias EC2, mantenha dez prontas em cada zona. Com cinco em cada, restariam apenas cinco após a falha. No ensaio sob carga de pico, interrompa uma zona por vez, cronometre a retomada das gravações e reconcilie os comprovantes.",
      },
      {
        id: "C", label: "Encaminhar o tráfego para uma réplica de leitura quando o escritor falhar",
        feedback: "A réplica melhora o caminho de leitura. Para assumir gravações exige uma estratégia de promoção e roteamento, além de verificar atraso. Isso não resolve a perda da camada de aplicação na mesma AZ.",
      },
    ],
    accepted: ["B"],
    primaryPillars: ["confiabilidade"],
    principles: ["REL1", "REL2", "REL3"],
    applications: {
      REL1: "O balanceador redireciona o tráfego e o RDS promove o banco de espera.",
      REL2: "O ensaio mede a retomada e procura comprovantes ausentes ou duplicados.",
      REL3: "Dividir a aplicação entre zonas mantém instâncias disponíveis se uma zona falhar.",
    },
    secondaryEffects: "Confiabilidade exige que as gravações voltem após a falha e que os comprovantes sobrevivam. Excelência operacional disciplina o ensaio. Eficiência de desempenho mede a carga que a zona restante consegue atender.",
    tradeoff: "Reservar capacidade em duas zonas aumenta o custo. O standby dessa implantação não atende consultas. Simule a perda de uma zona sob carga, cronometre a retomada e confira os comprovantes pelo identificador, inclusive após novas tentativas.",
    afterArchitecture: wellArchitectedFlows.A05.after,
    relatedRefs: ["s:auto-scaling", "s:rds", "f:well-architected"],
    sources: [
      { label: "Capacidade pronta antes da falha", url: "https://docs.aws.amazon.com/wellarchitected/latest/framework/rel11-bp05.html" },
      { label: "Auto Scaling com balanceador", url: "https://docs.aws.amazon.com/autoscaling/ec2/userguide/autoscaling-load-balancer.html" },
      { label: "RDS Multi-AZ", url: "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZSingleStandby.html" },
      { label: "Tempo de failover", url: "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZ.Failover.html" },
    ],
  },
  {
    id: "A06", wave: "A", reviewedAt: "2026-12-26",
    title: "Perder um trabalhador sem perder um lote",
    requirement: "Processar todos os arquivos elegíveis de um lote mesmo se um trabalhador desaparecer. A marcação de arquivo concluído não pode se duplicar por causa de uma tentativa repetida.",
    premises: ["Um trabalhador é o processo que lê o arquivo e produz o resultado. Ele pode parar em qualquer etapa do lote."],
    beforeArchitecture: wellArchitectedFlows.A06.before,
    options: [
      {
        id: "A", label: "Aumentar o tamanho da instância EC2 e a capacidade do disco local",
        feedback: "Pode terminar o lote saudável mais depressa. A capacidade e o trabalho em andamento continuam concentrados na máquina que pode falhar.",
      },
      {
        id: "B", label: "Dividir os arquivos locais entre dois processos na mesma máquina",
        feedback: "Cria paralelismo de processo. A perda do equipamento ainda interrompe as duas cópias, e o controle de repetição continua ausente.",
      },
      {
        id: "C", label: "Usar entrada no S3, fila SQS e trabalhadores em AZs distintas",
        feedback: "O trabalho em andamento volta a ser elegível após o tempo de invisibilidade se a mensagem não for excluída. O trabalhador grava o resultado de modo idempotente antes de excluir a mensagem da fila. Teste a perda no meio da execução e confira a saída única por arquivo.",
      },
    ],
    accepted: ["C"],
    primaryPillars: ["confiabilidade"],
    principles: ["REL3"],
    applications: {
      REL3: "Trabalhadores em zonas diferentes consultam a mesma fila e podem assumir o trabalho pendente.",
    },
    secondaryEffects: "Confiabilidade exige que outro trabalhador possa terminar a tarefa. Eficiência de desempenho mede quanto tempo o lote leva. Uma máquina mais rápida pode melhorar esse tempo e continuar sendo o único ponto de falha.",
    tradeoff: "A fila padrão pode entregar novamente uma mensagem. Use uma chave estável por arquivo e versão, grave a saída só se ainda não existir e confira a saída anterior em caso de repetição. Monitore a idade da fila e compare entradas e saídas.",
    afterArchitecture: wellArchitectedFlows.A06.after,
    relatedRefs: ["s:s3", "s:sqs", "f:well-architected"],
    sources: [
      { label: "Notificações do S3", url: "https://docs.aws.amazon.com/AmazonS3/latest/userguide/EventNotifications.html" },
      { label: "Tempo de invisibilidade do SQS", url: "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html" },
    ],
  },
];
