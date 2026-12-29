// #327 · Decisões entre pilares. Os indicadores e as projeções são exemplos da matriz #329.
import { wellArchitectedWaveCFlows as flows } from "./well-architected-wave-c-flows.js";

export const wellArchitectedWaveCScenarios = [
  {
    id: "C01", wave: "C", reviewedAt: "2026-12-29",
    title: "Uma nova versão no acervo",
    requirement: "O portal precisa testar cada versão com uma amostra conhecida e registrar quem pode desfazer a publicação e como. A troca de tarefas em caso de falha já atende à meta de recuperação.",
    premises: ["O pipeline reúne as etapas de publicação. Os consumidores são as tarefas que leem a fila de documentos."],
    beforeArchitecture: flows.C01.before,
    options: [
      {
        id: "A", label: "Publicar os consumidores também em uma terceira zona de disponibilidade",
        feedback: "Mais uma zona ajuda a manter o serviço durante uma falha local. Uma versão incompatível ainda pode chegar às três zonas.",
      },
      {
        id: "B", label: "Guardar as mensagens por mais tempo para permitir novas tentativas",
        feedback: "O prazo maior dá mais tempo para recuperar o processamento. A nova versão ainda pode ler documentos sem ter sido testada.",
      },
      {
        id: "C", label: "Versionar o roteiro de reversão e testar a amostra no pipeline",
        feedback: "A equipe compara a saída com o resultado conhecido antes de publicar e registra o operador e os passos para voltar à versão anterior.",
      },
    ],
    accepted: ["C"],
    primaryPillars: ["excelencia-operacional"],
    principles: ["OP3", "OP4", "REL5"],
    applications: {
      OP3: "Publicar uma revisão pequena por vez facilita desfazer a mudança.",
      OP4: "A equipe corrige o roteiro quando um ensaio revela uma etapa ausente.",
      REL5: "O pipeline aplica a revisão aprovada da mesma forma em cada tarefa.",
    },
    secondaryEffects: "Excelência operacional orienta como a equipe publica cada versão. Confiabilidade também ganha se menos falhas chegarem à produção, mas a troca automática de uma tarefa não testa a versão.",
    tradeoff: "O ensaio leva tempo e só cobre os tipos de documento da amostra. Atualize a amostra quando o acervo mudar.",
    afterArchitecture: flows.C01.after,
    relatedRefs: ["s:ecs", "s:sqs", "f:integracao-e-eventos", "f:well-architected"],
    sources: [
      { label: "Princípios de Excelência operacional", url: "https://docs.aws.amazon.com/wellarchitected/latest/framework/ops-design-principles.html" },
    ],
  },
  {
    id: "C02", wave: "C", reviewedAt: "2026-12-29",
    title: "Importações após uma falha do fornecedor",
    requirement: "Durante uma interrupção do fornecedor, cada aviso de entrega afetada precisa indicar quem atende e qual ação tomar primeiro. O plantão deve aprender com as retomadas rápidas e as atrasadas.",
    premises: ["A equipe pode simular a interrupção e repetir o ensaio com a rotina atualizada."],
    beforeArchitecture: flows.C02.before,
    options: [
      {
        id: "A", label: "Ampliar a capacidade para escoar a fila na volta do fornecedor",
        feedback: "Mais tarefas podem reduzir o atraso na volta do fornecedor. Até lá, o alerta continua sem responsável ou orientação.",
      },
      {
        id: "B", label: "Vincular alertas de entrega ao plantão e revisar a rotina após o ensaio",
        feedback: "O plantão recebe uma ação inicial para o atraso. O registro de cada resposta permite comparar resultados e melhorar o procedimento.",
      },
      {
        id: "C", label: "Criar alarmes de erros e duração por função no canal compartilhado",
        feedback: "O canal ganha detalhes técnicos, mas um erro isolado pode nem afetar uma entrega. A equipe continua sem saber quem deve agir.",
      },
    ],
    accepted: ["B"],
    primaryPillars: ["excelencia-operacional"],
    principles: ["OP1", "OP4", "OP5", "OP6", "OP7"],
    applications: {
      OP1: "O sinal de atraso indica uma ação para a equipe responsável.",
      OP4: "A próxima versão do roteiro incorpora as correções do ensaio.",
      OP5: "Simular uma interrupção expõe falhas de coordenação.",
      OP6: "Comparar tempos e ações revela também o que funcionou bem.",
      OP7: "Os alarmes gerenciados do CloudWatch reduzem a manutenção de ferramentas próprias.",
    },
    secondaryEffects: "A meta de Excelência operacional é tornar a resposta da equipe consistente. Agir mais cedo também pode ajudar a Confiabilidade na retomada das entregas.",
    tradeoff: "Alertas em excesso desviam a atenção. Acompanhe a proporção de avisos que exigiram ação e revise os que geraram ruído.",
    afterArchitecture: flows.C02.after,
    relatedRefs: ["s:cloudwatch", "s:lambda", "f:auditoria-e-observabilidade", "f:well-architected"],
    sources: [
      { label: "Princípios de Excelência operacional", url: "https://docs.aws.amazon.com/wellarchitected/latest/framework/ops-design-principles.html" },
    ],
  },
  {
    id: "C03", wave: "C", reviewedAt: "2026-12-29",
    title: "Quem leu a exportação?",
    requirement: "Uma editora precisa associar cada leitura dos arquivos de exportação à sessão de uma pessoa autorizada. No ensaio de acesso indevido, a equipe deve conter o acesso e preservar a evidência sem expor arquivos.",
    premises: ["As exportações têm o mesmo prefixo, a parte inicial do nome do objeto no S3. Uma sessão permite usar temporariamente uma função do IAM."],
    beforeArchitecture: flows.C03.before,
    options: [
      {
        id: "A", label: "Criar alarmes de acesso negado e manter a função compartilhada",
        feedback: "Os alarmes mostram recusas. Uma leitura bem-sucedida pode passar sem qualquer aviso ou registro individual.",
      },
      {
        id: "B", label: "Replicar os objetos em outra Região e manter a trilha atual",
        feedback: "Uma cópia ajuda a recuperar arquivos. A trilha de gerenciamento continua sem registrar as leituras dos objetos.",
      },
      {
        id: "C", label: "Registrar eventos de dados no CloudTrail com sessões identificáveis",
        feedback: "A trilha passa a incluir leituras do prefixo escolhido. O vínculo da sessão à identidade de origem permite localizar a pessoa responsável.",
      },
    ],
    accepted: ["C"],
    primaryPillars: ["seguranca"],
    principles: ["SEG2", "SEG6", "SEG7"],
    applications: {
      SEG2: "A equipe cruza o evento de leitura com a sessão e a identidade de origem.",
      SEG6: "Os auditores consultam registros com acesso restrito, sem ler o conteúdo exportado.",
      SEG7: "O ensaio testa a investigação e a contenção do acesso indevido.",
    },
    secondaryEffects: "Segurança exige evidência de quem acessou os dados. Os registros também ajudam a operação a investigar erros. Manter outra cópia favorece a Confiabilidade na recuperação.",
    tradeoff: "Eventos de dados geram cobrança adicional. Delimite o prefixo coberto, proteja os registros e verifique se toda leitura de teste aparece na trilha.",
    afterArchitecture: flows.C03.after,
    relatedRefs: ["s:cloudtrail", "s:iam", "c:cloudwatch-cloudtrail-config-x-ray", "f:well-architected"],
    sources: [
      { label: "Eventos de dados no CloudTrail", url: "https://docs.aws.amazon.com/awscloudtrail/latest/userguide/logging-data-events-with-cloudtrail.html" },
      { label: "Identificação de sessões no IAM", url: "https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_temp_control-access_monitor.html" },
    ],
  },
  {
    id: "C04", wave: "C", reviewedAt: "2026-12-29",
    title: "Cópias dos pedidos da loja",
    requirement: "Durante a retenção obrigatória, nem a aplicação nem a equipe de rotina podem apagar cópias dos pedidos. Uma equipe autorizada deve conseguir restaurar uma cópia no ensaio.",
    premises: ["A retenção é o prazo durante o qual a loja precisa conservar cada cópia."],
    beforeArchitecture: flows.C04.before,
    options: [
      {
        id: "A", label: "Aplicar o AWS Backup Vault Lock e separar as permissões do cofre",
        feedback: "O bloqueio impede a exclusão antecipada. Confira a retenção ao criar cada cópia, pois o bloqueio não prolonga os prazos antigos. A equipe restaura com uma função separada.",
      },
      {
        id: "B", label: "Fazer duas cópias diárias no mesmo cofre e manter as permissões",
        feedback: "O intervalo entre cópias diminui, mas a equipe ainda pode excluir todos os pontos de recuperação.",
      },
      {
        id: "C", label: "Automatizar a troca de zona do banco e manter as regras do cofre",
        feedback: "O banco pode se recuperar de certas falhas físicas. As permissões para apagar as cópias continuam iguais.",
      },
    ],
    accepted: ["A"],
    primaryPillars: ["seguranca"],
    principles: ["SEG1", "SEG3", "SEG4", "REL2"],
    applications: {
      SEG1: "Cada função recebe apenas os acessos necessários.",
      SEG3: "O bloqueio do cofre complementa as permissões de acesso.",
      SEG4: "A equipe versiona as regras e automatiza a verificação de permissões.",
      REL2: "Restaurar uma cópia demonstra que os dados podem ser recuperados.",
    },
    secondaryEffects: "Segurança predomina porque o risco é alguém apagar as cópias. A proteção ajuda a Confiabilidade, mas é o ensaio de restauração que comprova a recuperação.",
    tradeoff: "No modo governança, quem tem privilégio suficiente pode remover o bloqueio. No modo conformidade, a configuração torna-se imutável após a carência. Valide prazos e custos antes disso.",
    afterArchitecture: flows.C04.after,
    relatedRefs: ["s:backup", "s:iam", "c:backup-e-recuperacao", "f:well-architected"],
    sources: [
      { label: "Modos de bloqueio no AWS Backup", url: "https://docs.aws.amazon.com/aws-backup/latest/devguide/vault-lock.html" },
    ],
  },
  {
    id: "C05", wave: "C", reviewedAt: "2026-12-29",
    title: "Interrupção de uma tarefa no acervo",
    requirement: "O portal precisa registrar todos os documentos aceitos, uma única vez por resultado, mesmo se uma tarefa parar. O tempo normal de processamento já atende à meta.",
    premises: ["Cada resultado tem um identificador. A fila oculta a mensagem pelo tempo previsto para o trabalho e permite novas tentativas."],
    beforeArchitecture: flows.C05.before,
    options: [
      {
        id: "A", label: "Excluir a mensagem da fila e depois gravar o manifesto",
        feedback: "Se a tarefa parar entre as duas etapas, o documento pode ficar sem manifesto e sem mensagem para uma nova tentativa.",
      },
      {
        id: "B", label: "Gravar só se o resultado ainda não existir e depois excluir a mensagem",
        feedback: "Se a mensagem voltar, outra tarefa pode concluir o trabalho sem multiplicar o resultado. Repetir uma operação com o mesmo efeito é idempotência.",
      },
      {
        id: "C", label: "Negociar uma tarifa menor para as mesmas tarefas do lote",
        feedback: "O custo por documento pode cair, mas o momento da confirmação continua permitindo perdas ou duplicações.",
      },
    ],
    accepted: ["B"],
    primaryPillars: ["confiabilidade"],
    principles: ["REL1", "REL2", "REL3"],
    applications: {
      REL1: "A mensagem pendente pode voltar à fila para nova tentativa automática.",
      REL2: "Interromper uma tarefa testa o resultado real da recuperação.",
      REL3: "Tarefas em duas zonas evitam depender de um único consumidor.",
    },
    secondaryEffects: "Confiabilidade exige preservar o resultado após uma falha. Mais tarefas também podem melhorar o desempenho, mas a rapidez do lote não comprova que cada documento foi registrado.",
    tradeoff: "A fila padrão pode repetir a entrega. Uma gravação condicional no S3 impede que duas tarefas criem o mesmo manifesto. Antes de excluir a mensagem, confirme que o resultado gravado corresponde ao documento.",
    afterArchitecture: flows.C05.after,
    relatedRefs: ["s:sqs", "s:ecs", "c:mensageria-e-eventos", "f:well-architected"],
    sources: [
      { label: "Entrega de mensagens no SQS", url: "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/standard-queues-at-least-once-delivery.html" },
      { label: "Prazo de invisibilidade", url: "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html" },
      { label: "Gravação condicional no S3", url: "https://docs.aws.amazon.com/AmazonS3/latest/userguide/conditional-writes.html" },
    ],
  },
  {
    id: "C06", wave: "C", reviewedAt: "2026-12-29",
    title: "Pedidos apagados pela aplicação",
    requirement: "Após uma exclusão indevida, a loja precisa recuperar os registros e voltar a gravar pedidos em até uma hora. A perda tolerada é de até 15 minutos de dados.",
    premises: ["Os backups automáticos do RDS oferecem um ponto de restauração de cinco minutos antes da exclusão."],
    beforeArchitecture: flows.C06.before,
    options: [
      {
        id: "A", label: "Transferir a operação para a instância em espera na outra zona",
        feedback: "A replicação síncrona já levou a exclusão confirmada à instância em espera. A troca de zona mantém o estado atual.",
      },
      {
        id: "B", label: "Restringir a permissão da aplicação para apagar novos pedidos",
        feedback: "A restrição ajuda a evitar outra exclusão. Os registros que a aplicação já apagou continuam ausentes.",
      },
      {
        id: "C", label: "Restaurar o ponto anterior em outra instância e conferir os dados",
        feedback: "O ponto disponível permite recuperar o estado anterior. Antes da troca, a equipe precisa tratar as gravações posteriores e testar os prazos.",
      },
    ],
    accepted: ["C"],
    primaryPillars: ["confiabilidade"],
    principles: ["REL2", "REL5", "OP5"],
    applications: {
      REL2: "O ensaio mede o tempo de retomada e a perda de dados.",
      REL5: "A equipe automatiza a criação do destino com parâmetros versionados.",
      OP5: "Simular a exclusão prepara a equipe para a decisão de troca.",
    },
    secondaryEffects: "Confiabilidade orienta a recuperação de um estado correto. Segurança ajuda a prevenir a exclusão e Excelência operacional melhora a preparação da equipe.",
    tradeoff: "O ponto de cinco minutos não garante a retomada em uma hora. O tempo de restauração, a conferência e a reconexão entram no ensaio.",
    afterArchitecture: flows.C06.after,
    relatedRefs: ["s:rds", "f:multi-az-e-recuperacao", "c:disponibilidade-e-replicas-rds", "f:well-architected"],
    sources: [
      { label: "Restauração do RDS para um ponto no tempo", url: "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_PIT.html" },
      { label: "Instância Multi-AZ do RDS", url: "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZSingleStandby.html" },
    ],
  },
  {
    id: "C07", wave: "C", reviewedAt: "2026-12-29",
    title: "Uma rajada de documentos no acervo",
    requirement: "O portal conclui os documentos corretamente mesmo após falhas, mas a espera aumenta no pico. O prazo para concluir 95% dos documentos, o p95, precisa cair de 18 para 8 minutos.",
    premises: ["A quantidade de tarefas é fixa. A espera na fila concentra o atraso e o armazenamento suporta mais tarefas simultâneas no limite ensaiado."],
    beforeArchitecture: flows.C07.before,
    options: [
      {
        id: "A", label: "Ajustar o número de tarefas pelo trabalho pendente na fila",
        feedback: "Mais tarefas no pico podem diminuir a espera. A equipe precisa medir o p95 desde a entrada do arquivo até a conclusão para confirmar a meta.",
      },
      {
        id: "B", label: "Aumentar o prazo de retenção das mensagens na mesma fila",
        feedback: "A retenção maior permite esperar mais antes que as mensagens expirem. As tarefas continuam processando no mesmo ritmo.",
      },
      {
        id: "C", label: "Negociar uma tarifa menor mantendo o número de tarefas",
        feedback: "A fatura pode diminuir. Com a mesma capacidade e a mesma rajada, a espera continua acima do limite.",
      },
    ],
    accepted: ["A"],
    primaryPillars: ["eficiencia-de-desempenho"],
    principles: ["PERF3", "PERF6", "REL4"],
    applications: {
      PERF3: "O número de tarefas acompanha a procura pelo serviço.",
      PERF6: "A fila absorve a variação enquanto as novas tarefas iniciam.",
      REL4: "A demanda observada orienta o ajuste dentro dos limites testados.",
    },
    secondaryEffects: "Eficiência de desempenho predomina porque o prazo piorou mesmo com o serviço disponível. A escalabilidade é o meio para reduzir a espera. Evitar a saturação também ajuda a Confiabilidade.",
    tradeoff: "Iniciar tarefas leva tempo e pode elevar o custo. Limite o crescimento à capacidade que o armazenamento consegue atender.",
    afterArchitecture: flows.C07.after,
    relatedRefs: ["s:ecs", "s:sqs", "c:escala-elasticidade-e-agilidade", "f:well-architected"],
    sources: [
      { label: "Escalabilidade automática do ECS", url: "https://docs.aws.amazon.com/AmazonECS/latest/developerguide/service-auto-scaling.html" },
      { label: "Proteção de tarefas durante a redução", url: "https://docs.aws.amazon.com/AmazonECS/latest/developerguide/task-scale-in-protection.html" },
    ],
  },
  {
    id: "C08", wave: "C", reviewedAt: "2026-12-29",
    title: "Memória para gerar provas em PDF",
    requirement: "Uma escola quer gerar 95% das provas em até 600 ms, sem aumentar o custo por mil provas. O p95 indica o tempo em que 95% das gerações terminaram.",
    premises: ["O piloto usou o mesmo código, as mesmas provas e a mesma proporção de execuções com e sem inicialização da função. O índice 100 representa o custo atual."],
    pilot: {
      columns: ["Memória", "p95", "Custo por mil provas (índice)"],
      rows: [
        ["512 MiB", "1.250 ms", "100"],
        ["1.024 MiB", "520 ms", "90"],
        ["2.048 MiB", "480 ms", "132"],
      ],
    },
    beforeArchitecture: flows.C08.before,
    options: [
      {
        id: "A", label: "Manter a função com 512 MiB",
        feedback: "O índice fica em 100, mas o p95 de 1.250 ms ultrapassa o prazo de 600 ms.",
      },
      {
        id: "B", label: "Usar a função com 1.024 MiB",
        feedback: "Com p95 de 520 ms e índice 90, a função atende aos dois limites. No piloto, a duração menor compensou o aumento de memória.",
      },
      {
        id: "C", label: "Usar a função com 2.048 MiB",
        feedback: "O p95 de 480 ms é o melhor do piloto. O índice 132, porém, excede o orçamento de 100.",
      },
    ],
    accepted: ["B"],
    primaryPillars: ["eficiencia-de-desempenho"],
    principles: ["PERF4", "PERF5", "CUS3"],
    applications: {
      PERF4: "Repetir a mesma carga permite comparar as três configurações.",
      PERF5: "No Lambda, aumentar a memória também aumenta a CPU disponível para gerar o PDF.",
      CUS3: "O indicador considera quanto custa concluir mil provas válidas.",
    },
    secondaryEffects: "Eficiência de desempenho orienta a busca pelo prazo menor. Otimização de custos impõe um limite à escolha. Neste piloto, a opção que cumpre o prazo dentro do orçamento também reduz o gasto.",
    tradeoff: "Uma amostra diferente pode mudar a duração e o custo. Acompanhe também os 5% de provas mais lentas.",
    afterArchitecture: flows.C08.after,
    relatedRefs: ["s:lambda", "s:api-gateway", "f:economia-da-nuvem", "f:well-architected"],
    sources: [
      { label: "Memória e CPU no Lambda", url: "https://docs.aws.amazon.com/lambda/latest/dg/configuration-memory.html" },
    ],
  },
  {
    id: "C09", wave: "C", reviewedAt: "2026-12-29",
    title: "Planejamento anual do acervo",
    requirement: "A editora quer gastar pelo menos 10% a menos por mil documentos válidos. Neste trimestre, deve manter a quantidade e o tamanho das tarefas e os horários de atendimento.",
    premises: [
      "Hoje o uso é pago sob demanda. Uma parcela elegível do Fargate tem uso estável previsto por pelo menos um ano.",
      "A projeção para um compromisso anual sobre essa parcela indica redução de 14% por mil documentos, já distribuindo o custo do compromisso pelo período e incluindo os demais gastos.",
    ],
    beforeArchitecture: flows.C09.before,
    options: [
      {
        id: "A", label: "Reduzir a quantidade de tarefas durante o turno da noite",
        feedback: "Remover capacidade ociosa poderia poupar recursos e dinheiro. A proposta altera a frota no período em que ela precisa ficar fixa.",
      },
      {
        id: "B", label: "Diminuir a memória reservada por tarefa no Fargate",
        feedback: "A mudança altera o tamanho das tarefas e exigiria repetir os testes de desempenho antes de confiar no prazo de entrega.",
      },
      {
        id: "C", label: "Avaliar um Compute Savings Plan anual para o uso estável",
        feedback: "A projeção de 14% supera a meta sem mudar a frota. O plano troca um compromisso de gasto por hora por tarifas menores para o uso elegível.",
      },
    ],
    accepted: ["C"],
    primaryPillars: ["otimizacao-de-custos"],
    principles: ["CUS1", "CUS3", "SUS1"],
    applications: {
      CUS1: "A equipe financeira acompanha a utilização do compromisso ao longo do ano.",
      CUS3: "Os gastos do período são comparados por mil documentos válidos.",
      SUS1: "O consumo de recursos por documento precisa de medição própria.",
    },
    secondaryEffects: "Otimização de custos é o objetivo da nova tarifa. A capacidade alocada permanece igual. Avaliar Sustentabilidade exigiria medir recursos usados por documento e investigar o impacto ambiental.",
    tradeoff: "Um Savings Plan exige compromisso por um ou três anos. Mesmo no plano anual, a obrigação continua se o uso cair. Reserve a flexibilidade do pagamento sob demanda para a parcela incerta.",
    afterArchitecture: flows.C09.after,
    relatedRefs: ["s:fargate", "c:modelos-de-compra", "f:economia-da-nuvem", "f:well-architected"],
    sources: [
      { label: "AWS Savings Plans", url: "https://docs.aws.amazon.com/savingsplans/latest/userguide/what-is-savings-plans.html" },
    ],
  },
  {
    id: "C10", wave: "C", reviewedAt: "2026-12-29",
    title: "Laudos para dois destinos",
    requirement: "Um laboratório precisa retirar os envios ao S3 da cobrança por processamento do NAT, sem tarifa fixa de endpoint. A chamada ao parceiro pela internet precisa continuar funcionando.",
    premises: [
      "Um endpoint oferece uma rota privada para um serviço específico. Para o S3 na mesma Região, a modalidade gateway não tem tarifa adicional. A de interface cobra por hora e por volume.",
    ],
    beforeArchitecture: flows.C10.before,
    options: [
      {
        id: "A", label: "Retirar o NAT e usar o endpoint do S3 para os dois destinos",
        feedback: "Os laudos chegam ao S3, mas a aplicação perde a rota para o parceiro. O endpoint do S3 atende apenas ao serviço indicado.",
      },
      {
        id: "B", label: "Usar um gateway endpoint para o S3 e manter o NAT para o parceiro",
        feedback: "Os envios ao S3 seguem pela rota específica sem tarifa de endpoint. As chamadas ao parceiro continuam pelo NAT.",
      },
      {
        id: "C", label: "Usar um endpoint de interface para o S3 e manter o NAT para o parceiro",
        feedback: "O caminho privado também pode tirar esses envios do NAT, mas a tarifa por hora da interface viola a restrição.",
      },
    ],
    accepted: ["B"],
    primaryPillars: ["otimizacao-de-custos"],
    principles: ["CUS3", "CUS4", "SEG3"],
    applications: {
      CUS3: "A equipe compara o custo total por laudo entregue nos dois destinos.",
      CUS4: "A rota gerenciada evita processamento pago no NAT para o S3.",
      SEG3: "A política do endpoint complementa os controles do bucket e da aplicação.",
    },
    secondaryEffects: "Otimização de custos predomina porque a meta trata da cobrança por rota. O acesso privado também favorece a Segurança. A continuidade da chamada externa limita quais rotas podem mudar.",
    tradeoff: "O NAT ainda cobra por hora e pelo tráfego do parceiro. As cobranças do S3 também permanecem. A troca de rota pode interromper conexões em andamento.",
    afterArchitecture: flows.C10.after,
    relatedRefs: ["s:vpc", "s:s3", "c:gateway-interface-endpoint", "f:well-architected"],
    sources: [
      { label: "Gateway endpoint do S3", url: "https://docs.aws.amazon.com/vpc/latest/privatelink/vpc-endpoints-s3.html" },
      { label: "Cobrança do NAT Gateway", url: "https://docs.aws.amazon.com/vpc/latest/userguide/nat-gateway-pricing.html" },
      { label: "Endpoint de interface", url: "https://docs.aws.amazon.com/vpc/latest/privatelink/create-interface-endpoint.html" },
    ],
  },
  {
    id: "C11", wave: "C", reviewedAt: "2026-12-29",
    title: "Manifestos repetidos no acervo",
    requirement: "O portal quer consumir menos segundos de processador virtual (vCPU) por manifesto válido. Os resultados precisam ser iguais, sem aumentar falhas nem ultrapassar o prazo.",
    premises: ["O lote de referência contém arquivos repetidos. Hoje a tarefa pode refazer todo o processamento mesmo quando o manifesto já existe."],
    beforeArchitecture: flows.C11.before,
    options: [
      {
        id: "A", label: "Reutilizar resultados equivalentes e testar uma oferta mais eficiente",
        feedback: "Uma chave de arquivo e versão permite evitar repetições. O teste mostra se a nova oferta reduz o uso de CPU por resultado incluindo o trabalho de consulta.",
      },
      {
        id: "B", label: "Aplicar um desconto à frota atual e manter todas as execuções",
        feedback: "O custo por manifesto pode cair. Uma mudança de tarifa, por si só, mantém o trabalho repetido e o tempo de CPU.",
      },
      {
        id: "C", label: "Reduzir pela metade o número de tarefas mantendo o mesmo código",
        feedback: "Menos tarefas simultâneas podem alongar o lote. Cada repetição ainda consome processamento e a redução por manifesto segue incerta.",
      },
    ],
    accepted: ["A"],
    primaryPillars: ["sustentabilidade"],
    principles: ["SUS1", "SUS2", "SUS3", "SUS4"],
    applications: {
      SUS1: "A equipe estima o consumo pelo uso observado de CPU ao longo do lote.",
      SUS2: "A meta relaciona computação a resultados válidos com o mesmo prazo.",
      SUS3: "Reaproveitar o manifesto libera capacidade para arquivos novos.",
      SUS4: "Se a aplicação e a Região forem compatíveis, teste o Fargate com processadores AWS Graviton. Só adote a troca se a medição confirmar a melhora.",
    },
    secondaryEffects: "Sustentabilidade orienta a redução do trabalho por resultado útil. O gasto também pode cair, mas um desconto de Otimização de custos não demonstra redução de recursos.",
    tradeoff: "Teste o reúso e a troca de processador separadamente. Inclua as consultas no consumo do lote e controle tentativas simultâneas. Segundos de vCPU não medem diretamente energia nem emissões.",
    afterArchitecture: flows.C11.after,
    relatedRefs: ["s:fargate", "s:sqs", "f:integracao-e-eventos", "f:well-architected"],
    sources: [
      { label: "Medição e acompanhamento de sustentabilidade", url: "https://docs.aws.amazon.com/wellarchitected/latest/framework/sus01.html" },
      { label: "Processadores Graviton no ECS", url: "https://docs.aws.amazon.com/AmazonECS/latest/developerguide/ecs-arm64.html" },
      { label: "Entrega de mensagens no SQS", url: "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/standard-queues-at-least-once-delivery.html" },
    ],
  },
  {
    id: "C12", wave: "C", reviewedAt: "2026-12-29",
    title: "Um mapa público com duas metas",
    requirement: "Uma prefeitura precisa entregar o mesmo mapa com média de até 0,30 MiB por abertura e custo por mil aberturas de até 80% do atual. As duas metas têm o mesmo peso.",
    premises: [
      "O piloto usou o mesmo conteúdo e público, incluindo navegadores sem suporte à compressão. O índice 100 representa o custo atual. Os custos incluem o processamento extra.",
    ],
    pilot: {
      columns: ["Alternativa", "Média por abertura", "Custo por mil aberturas (índice)"],
      rows: [
        ["Atual", "0,80 MiB", "100"],
        ["Compressão no CloudFront", "0,25 MiB", "75"],
        ["Compressão na origem", "0,29 MiB", "76"],
        ["Desconto na frota", "0,80 MiB", "78"],
      ],
    },
    beforeArchitecture: flows.C12.before,
    options: [
      {
        id: "A", label: "Comprimir no CloudFront os arquivos elegíveis e verificar as variantes",
        feedback: "A média de 0,25 MiB e o índice 75 atendem às duas metas. A aplicação envia o original e o CloudFront pode comprimir a resposta na borda.",
      },
      {
        id: "B", label: "Comprimir na origem e entregar pelo CloudFront a variante compatível",
        feedback: "A média de 0,29 MiB e o índice 76 também atendem às metas, já com a CPU extra. A aplicação controla a compressão na origem.",
      },
      {
        id: "C", label: "Negociar desconto para a frota do ECS e manter o mapa sem compressão",
        feedback: "O índice 78 atende ao orçamento. O mapa ainda consome 0,80 MiB por abertura em média, acima do limite de 0,30 MiB.",
      },
    ],
    accepted: ["A", "B"],
    primaryPillars: ["sustentabilidade", "otimizacao-de-custos"],
    principles: ["SUS2", "SUS4", "SUS5", "CUS3"],
    applications: {
      SUS2: "A meta de bytes vale para o mesmo conteúdo e público.",
      SUS4: "O piloto compara duas ofertas de compressão compatíveis com os clientes.",
      SUS5: "A aplicação ou a borda comprime o mapa quando o cliente aceita o formato.",
      CUS3: "O custo por mil aberturas inclui o trabalho adicional de compressão.",
    },
    secondaryEffects: "Sustentabilidade e Otimização de custos têm o mesmo peso. Tanto a compressão na borda quanto a compressão na origem cumprem os dois limites. Transferir menos bytes também pode acelerar a abertura do mapa, mas o piloto não mediu esse tempo.",
    tradeoff: "A compressão usa computação e a redução de bytes não estima emissões. Compare o esforço de manutenção e confira se o cache separa as variantes, inclusive a versão sem compressão.",
    afterArchitecture: flows.C12.after,
    relatedRefs: ["s:cloudfront", "s:ecs", "f:economia-da-nuvem", "f:well-architected"],
    sources: [
      { label: "Conteúdo comprimido via CloudFront", url: "https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/ServingCompressedFiles.html" },
      { label: "Indicadores de sustentabilidade", url: "https://docs.aws.amazon.com/wellarchitected/latest/framework/sus01.html" },
    ],
  },
];
