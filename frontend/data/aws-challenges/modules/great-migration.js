import { challengeSummary } from "../catalog.js";

// Desafio CH-V3-02 (#340): A grande migração para a AWS, tarefa 1.3 (Domínio 1 — Conceitos da nuvem).
// Diferencia replicação de servidores (AWS Application Migration Service / AWS Transform MGN), migração de dados de banco
// (AWS DMS), conversão de esquema heterogêneo (AWS SCT / DMS Schema Conversion), cópia online agendada (AWS DataSync),
// acesso híbrido contínuo (AWS Storage Gateway) e transferência sem banda adequada (Snowball Edge elegível / Data Transfer Terminal).
export const greatMigrationSummary = {
  id: "clf-grande-migracao-aws",
  version: 1,
  title: "A grande migração para a AWS",
  task: "1.3",
  secondaryTasks: [],
  domainId: "conceitos-da-nuvem",
  domain: "Conceitos da nuvem",
  description: "Escolha a ferramenta de migração ou transferência de dados para servidores, bancos de dados e arquivos da Indústria Têxtil Horizonte.",
  icon: ["services", "transform-mgn"],
  related: [
    "c:ferramentas-de-transferencia", "s:dms", "s:schema-conversion-tool",
    "s:transform-mgn", "s:storage-gateway", "f:estrategias-de-migracao",
  ],
};

// `AWS DMS` e `AWS SCT` usam o nome curto da ficha da Biblioteca para exibir automaticamente a expansão oficial em inglês (#257).
const options = [
  { id: "transform-mgn", name: "AWS Transform MGN (AWS Application Migration Service)", icon: ["services", "transform-mgn"] },
  { id: "dms", name: "AWS DMS", icon: ["services", "dms"] },
  { id: "sct", name: "AWS SCT", icon: ["categories", "migration"] },
  { id: "datasync", name: "AWS DataSync", icon: ["categories", "migration"] },
  { id: "storage-gateway", name: "AWS Storage Gateway", icon: ["services", "storage-gateway"] },
  { id: "transferencia-fisica", name: "Transferência física (Snowball Edge elegível ou Data Transfer Terminal)", icon: ["resources", "data-center"] },
];

const requirements = {
  R1: { label: "R1", text: "Replicar servidores locais continuamente para lançar instâncias Amazon EC2 equivalentes com parada mínima." },
  R2: { label: "R2", text: "Fazer a carga inicial e replicar alterações contínuas de um banco relacional ativo mantendo o mesmo motor." },
  R3: { label: "R3", text: "Analisar e converter tabelas, visões e procedimentos ao trocar um banco proprietário por outro mecanismo." },
  R4: { label: "R4", text: "Copiar e sincronizar grandes pastas de arquivos pela rede disponível, com agendamento e verificação de integridade." },
  R5: { label: "R5", text: "Manter acesso local diário via protocolo de arquivos para máquinas que ficam na fábrica, guardando os dados no Amazon S3." },
  R6: { label: "R6", text: "Mover dezenas de terabytes de um local cuja conexão de rede é insuficiente para concluir a transferência online no prazo." },
};

const assess = (req, answer, notes) =>
  Object.fromEntries(options.map(({ id }) => [id, { fails: id === answer ? [] : [req], explanation: notes[id] }]));

const slots = [
  {
    id: "servidores-faturamento",
    title: "1. Doze servidores virtuais de faturamento (lift-and-shift)",
    description: "Os servidores precisam sair do data center local para instâncias Amazon EC2 mantendo o sistema e o aplicativo como estão, com testes prévios antes da virada.",
    requirements: ["R1"],
    assessments: assess("R1", "transform-mgn", {
      "transform-mgn": "Atende: o AWS Application Migration Service — apresentado na documentação vigente como AWS Transform MGN — replica continuamente os discos dos servidores de origem e automatiza a conversão para execução no Amazon EC2, permitindo testar antes da virada.",
      dms: "Não atende: o AWS Database Migration Service (DMS) migra dados entre bancos de dados, não sistemas operacionais e servidores de aplicação inteiros.",
      sct: "Não atende: o AWS Schema Conversion Tool (SCT) converte estruturas de banco de dados entre mecanismos distintos, sem replicar máquinas virtuais.",
      datasync: "Não atende: o AWS DataSync transfere conjuntos de arquivos e objetos entre armazenamentos, mas não converte servidores locais em instâncias Amazon EC2 inicializáveis.",
      "storage-gateway": "Não atende: o AWS Storage Gateway expõe armazenamento híbrido para máquinas locais; ele não migra servidores para o Amazon EC2.",
      "transferencia-fisica": "Não atende: transporte físico move volumes brutos de dados quando falta rede, mas não faz a replicação contínua e conversão automatizada de servidores ativos para EC2.",
    }),
  },
  {
    id: "banco-pedidos-ativo",
    title: "2. Banco PostgreSQL ativo rumo ao Amazon RDS para PostgreSQL",
    description: "O banco de pedidos recebe vendas o dia inteiro. Ele continuará usando PostgreSQL, mas precisa passar para o Amazon RDS copiando os registros existentes e acompanhando as novas vendas até a troca.",
    requirements: ["R2"],
    assessments: assess("R2", "dms", {
      "transform-mgn": "Não atende: o AWS Transform MGN levaria o servidor inteiro autogerido para o EC2, enquanto o objetivo aqui é migrar os dados para o serviço gerenciado Amazon RDS com mínima parada.",
      dms: "Atende: em uma migração homogênea (PostgreSQL para PostgreSQL), o AWS Database Migration Service (DMS) executa a carga inicial e replica continuamente as alterações enquanto o banco de origem segue em operação.",
      sct: "Não atende: como origem e destino usam o mesmo mecanismo (PostgreSQL), não há conversão heterogênea de esquema a fazer; o que falta é copiar e sincronizar os dados com o AWS DMS.",
      datasync: "Não atende: o AWS DataSync sincroniza sistemas de arquivos e buckets de objetos, não transações contínuas de tabelas relacionais em uso.",
      "storage-gateway": "Não atende: um gateway de armazenamento híbrido não replica transações relacionais de um PostgreSQL local para o Amazon RDS.",
      "transferencia-fisica": "Não atende: um envio físico não mantém replicação contínua em tempo quase real de vendas que seguem entrando a cada minuto pela rede.",
    }),
  },
  {
    id: "troca-motor-banco",
    title: "3. Mudança de banco comercial proprietário para Aurora PostgreSQL",
    description: "Antes de mover os dados históricos de estoque, a engenharia precisa traduzir centenas de tabelas, visões e procedimentos armazenados do motor comercial antigo para a sintaxe do PostgreSQL.",
    requirements: ["R3"],
    assessments: assess("R3", "sct", {
      "transform-mgn": "Não atende: replicar o servidor manteria o mesmo sistema e o mesmo banco autogerido, sem traduzir procedimentos para o Aurora PostgreSQL.",
      dms: "Não atende: a tarefa de replicação do AWS DMS move os registros depois que o esquema existe no destino. A etapa específica de avaliar e converter estruturas incompatíveis usa o motor do AWS SCT (ou o recurso gerenciado DMS Schema Conversion baseado nele).",
      sct: "Atende: o AWS Schema Conversion Tool (SCT) analisa e converte objetos de esquema (tabelas, visões e procedimentos) em migrações heterogêneas, apontando o que exige revisão manual. Na console atual, o DMS Schema Conversion também usa esse motor de forma gerenciada; depois, o AWS DMS transfere os dados.",
      datasync: "Não atende: o AWS DataSync copia arquivos e objetos sem interpretar nem traduzir esquemas SQL ou procedimentos armazenados.",
      "storage-gateway": "Não atende: o AWS Storage Gateway conecta armazenamento local à nuvem e não converte código de bancos de dados.",
      "transferencia-fisica": "Não atende: transportar arquivos em disco não converte tabelas nem procedimentos entre motores de banco diferentes.",
    }),
  },
  {
    id: "pastas-engenharia-rede",
    title: "4. Cópia online noturna de 40 TB de desenhos para o Amazon S3",
    description: "A matriz possui boa conexão com a AWS e quer transferir milhões de arquivos de modelagem de um servidor NFS local para o Amazon S3 em janelas noturnas agendadas, validando a integridade do que chegou.",
    requirements: ["R4"],
    assessments: assess("R4", "datasync", {
      "transform-mgn": "Não atende: a meta não é transformar o servidor de arquivos em instância EC2, e sim copiar e sincronizar os arquivos diretamente para objetos no Amazon S3.",
      dms: "Não atende: o AWS DMS é voltado a bancos de dados, não a milhões de arquivos em compartilhamentos NFS.",
      sct: "Não atende: o AWS SCT converte esquemas de bancos de dados, não diretórios de arquivos.",
      datasync: "Atende: o AWS DataSync automatiza e acelera a transferência online de arquivos e objetos pela rede, permitindo agendamentos incrementais e verificação automática de integridade entre origem e Amazon S3.",
      "storage-gateway": "Não atende: o AWS Storage Gateway serve para manter acesso híbrido contínuo por máquinas locais, enquanto aqui a necessidade é uma tarefa agendada de cópia e sincronização em lote.",
      "transferencia-fisica": "Não atende: como a matriz dispõe de boa conectividade e quer sincronizações noturnas recorrentes, o transporte físico seria lento e desnecessário.",
    }),
  },
  {
    id: "maquinas-corte-hibrido",
    title: "5. Teares na fábrica lendo pastas locais apoiadas no Amazon S3",
    description: "Os equipamentos industriais permanecerão na fábrica e exigem abrir moldes em uma pasta SMB na rede local com baixa latência, enquanto a empresa quer guardar o acervo oficial em um bucket Amazon S3.",
    requirements: ["R5"],
    assessments: assess("R5", "storage-gateway", {
      "transform-mgn": "Não atende: o maquinário industrial fica na fábrica; não se trata de migrar servidores para o Amazon EC2.",
      dms: "Não atende: os teares leem arquivos por protocolo SMB, não tabelas de banco de dados.",
      sct: "Não atende: não há conversão de esquema de banco neste cenário.",
      datasync: "Não atende: o AWS DataSync executa tarefas de cópia entre armazenamentos e encerra a execução; ele não mantém uma pasta SMB híbrida montada para o uso diário das máquinas.",
      "storage-gateway": "Atende: o AWS Storage Gateway (no modo S3 File Gateway) apresenta um compartilhamento SMB ou NFS na rede local com cache de baixa latência para as máquinas da fábrica e armazena os arquivos como objetos no Amazon S3.",
      "transferencia-fisica": "Não atende: envio físico serve para cargas pontuais offline e não oferece interface de arquivos contínua para a operação diária da fábrica.",
    }),
  },
  {
    id: "arquivo-filial-sem-banda",
    title: "6. Acervo histórico de 120 TB em filial remota com internet lenta",
    description: "Uma antiga unidade fabril no interior será desativada em poucas semanas. Ela guarda 120 TB de vídeos de inspeção, mas o link local levaria mais de seis meses para enviar tudo pela internet.",
    requirements: ["R6"],
    assessments: assess("R6", "transferencia-fisica", {
      "transform-mgn": "Não atende: o AWS Transform MGN replica discos pela rede, que nesta filial é insuficiente para mover 120 TB dentro do prazo.",
      dms: "Não atende: são arquivos históricos de vídeo sem banda de rede suficiente, não registros de banco de dados.",
      sct: "Não atende: o AWS SCT analisa esquemas de banco e não transporta volumes de dados.",
      datasync: "Não atende: o AWS DataSync acelera transferências online, mas continua limitado à largura de banda física da filial, que levaria meses.",
      "storage-gateway": "Não atende: o AWS Storage Gateway também transmite dados pela conexão do local e não contorna a falta de largura de banda para desativar a filial em poucas semanas.",
      "transferencia-fisica": "Atende: quando a rede na origem não comporta o volume no prazo, evita-se depender do link local. No guia CLF-C02 e em trabalhos elegíveis de clientes existentes, o AWS Snowball Edge faz o transporte físico offline; já diante do fim de suporte do Snowball nas Regiões comerciais em 31/12/2026, projetos novos podem levar seus próprios discos a um AWS Data Transfer Terminal disponível ou contratar link dedicado ou parceiros.",
    }),
  },
];

export const greatMigration = {
  ...(challengeSummary(greatMigrationSummary.id) ?? greatMigrationSummary),
  factsCheckedAt: "2026-12-26",
  taskDescription: "Tarefa 1.3 · Diferenciar ferramentas da AWS para migração de servidores, bancos de dados e transferência de arquivos.",
  scenario: "A Indústria Têxtil Horizonte aprovou seu plano de saída do data center principal, mas manteve uma fábrica operando localmente e precisa recolher o acervo de uma filial remota com internet precária. Sem configurar parâmetros técnicos, escolha a ferramenta adequada para cada uma das seis frentes.",
  assumptions: [
    ["Complemento aos 7 Rs", "Aqui a estratégia já foi decidida; sua missão é diferenciar qual serviço move servidores, esquemas, bancos ou arquivos."],
    ["Nomenclatura vigente", "O guia do exame cita AWS Application Migration Service (apresentado na documentação atual como AWS Transform MGN) e AWS Schema Conversion Tool (cujo motor também equipa o recurso gerenciado DMS Schema Conversion)."],
    ["Escopo de transferência física", "A AWS restringiu o Snowball Edge a clientes existentes e anunciou o fim do suporte aos dispositivos Snowball nas Regiões comerciais em 31/12/2026 (mantendo exceções elegíveis). Em projetos novos sem banda local, avalia-se também o AWS Data Transfer Terminal onde disponível."],
    ["Uma ferramenta por frente", "Cada uma das seis opções resolve exatamente uma frente deste plano."],
  ],
  scenarioRequirements: ["R1", "R2", "R3", "R4", "R5", "R6"],
  layout: {
    kind: "diagram",
    choiceLabel: "Escolher ferramenta",
    title: "Selecione a ferramenta certa para cada frente de migração",
    diagramLabel: "Plano de migração da Indústria Têxtil Horizonte em três frentes",
    paletteTitle: "Ferramentas de migração e transferência (uso único)",
    paletteOrder: [
      "datasync", "sct", "transferencia-fisica", "transform-mgn", "storage-gateway", "dms",
    ],
    steps: [
      {
        title: "Frente 1 · Aplicações em servidores e bancos de dados",
        description: "Separe replicação de máquinas inteiras, tradução de esquema e replicação de registros.",
        branches: [
          { slot: "servidores-faturamento" },
          { slot: "banco-pedidos-ativo" },
          { slot: "troca-motor-banco" },
        ],
      },
      {
        title: "Frente 2 · Arquivos pela rede e operação híbrida",
        description: "Diferencie tarefa agendada de cópia online e pasta local contínua apoiada no S3.",
        branches: [
          { slot: "pastas-engenharia-rede" },
          { slot: "maquinas-corte-hibrido" },
        ],
      },
      {
        title: "Frente 3 · Grandes volumes com rede insuficiente",
        description: "Contorne o gargalo quando o link da origem não comporta o envio online no prazo.",
        branches: [
          { slot: "arquivo-filial-sem-banda" },
        ],
      },
    ],
  },
  options,
  slots,
  requirements,
  hints: [
    "Pergunte primeiro o que está sendo movido: servidores inteiros rumo ao EC2, dados de um banco em operação, o desenho lógico de um banco que muda de motor ou pastas de arquivos.",
    "Em bancos de dados, se origem e destino usam o mesmo mecanismo basta copiar e sincronizar os dados; se o motor muda, converta primeiro o esquema.",
    "Em arquivos, se há rede e você quer copiar em lote com verificação use transferência online; se máquinas locais precisam continuar abrindo a pasta todo dia use interface híbrida; se falta banda use meio físico ou terminal de alta velocidade.",
  ],
  explanations: [
    ["Servidores × bancos × esquemas", "O AWS Application Migration Service (AWS Transform MGN) replica servidores inteiros para o Amazon EC2 (lift-and-shift). O AWS DMS copia dados e replica alterações contínuas entre bancos. Quando o mecanismo do banco muda (migração heterogênea), o AWS SCT — ou o DMS Schema Conversion — converte tabelas e código SQL antes da carga dos dados."],
    ["AWS DataSync × AWS Storage Gateway", "O AWS DataSync executa tarefas online aceleradas para copiar ou sincronizar arquivos e objetos, validando a integridade. Já o AWS Storage Gateway permanece no caminho de uso diário, entregando interface local (como SMB ou NFS) com cache e armazenamento no Amazon S3."],
    ["Transferência online × física e ciclo de vida vigente", "Para questões do CLF-C02, grandes volumes com largura de banda limitada apontam para transferência fora da rede local (historicamente AWS Snowball Edge para trabalhos elegíveis, com fim de suporte nas Regiões comerciais anunciado para 31/12/2026, ou transporte de discos próprios até um AWS Data Transfer Terminal reservado)."],
  ],
  references: [
    ["Guia do exame CLF-C02 · Domínio 1 (Tarefa 1.3)", "https://docs.aws.amazon.com/pt_br/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain1.html"],
    ["AWS Transform MGN (AWS Application Migration Service)", "https://docs.aws.amazon.com/mgn/latest/ug/what-is-application-migration-service.html"],
    ["O que é o AWS Database Migration Service (AWS DMS)", "https://docs.aws.amazon.com/dms/latest/userguide/Welcome.html"],
    ["AWS Schema Conversion Tool e DMS Schema Conversion", "https://docs.aws.amazon.com/dms/latest/userguide/CHAP_SchemaConversion.html"],
    ["O que é o AWS DataSync", "https://docs.aws.amazon.com/datasync/latest/userguide/what-is-datasync.html"],
    ["AWS Storage Gateway (S3 File Gateway)", "https://docs.aws.amazon.com/storagegateway/latest/userguide/WhatIsStorageGateway.html"],
    ["Elegibilidade e mudança de disponibilidade do AWS Snowball Edge", "https://docs.aws.amazon.com/snowball/latest/developer-guide/snowball-edge-availability-change.html"],
    ["O que é o AWS Data Transfer Terminal", "https://docs.aws.amazon.com/datatransferterminal/latest/userguide/what-is-dtt.html"],
  ],
};
