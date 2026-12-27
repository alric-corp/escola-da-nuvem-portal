import { challengeSummary } from "../catalog.js";

// CH-D3-04 (#150), tarefa 3.4. O resumo (`clf-escolha-bancos-de-dados`) é registrado em catalog.js pelo integrador.
// Amazon DocumentDB não consta na lista de exemplos da tarefa 3.4 do guia CLF-C02 (verificado em 2026-12-11), por isso fica fora das opções.

const requirements = {
  R1: { label: "R1", text: "Guarda pedidos, clientes e itens em tabelas relacionadas, consultadas com SQL e com transações." },
  R2: { label: "R2", text: "A AWS administra o servidor, o sistema operacional, as correções e os backups do banco." },
  R3: { label: "R3", text: "Os dados são acessados por uma chave, sem junções entre tabelas, em um modelo NoSQL." },
  R4: { label: "R4", text: "Cada sessão e cada carrinho ficam gravados de forma durável. Perder o ambiente não pode apagá-los." },
  R5: { label: "R5", text: "A equipe não dimensiona nem mantém instâncias de banco. A capacidade acompanha o uso." },
  R6: { label: "R6", text: "Mantém em memória cópias das leituras repetidas, para responder mais rápido e aliviar o banco principal." },
  R7: { label: "R7", text: "É uma camada de apoio gerenciada pela AWS. A fonte dos dados continua em outro banco." },
  R8: { label: "R8", text: "Guarda itens com atributos que variam de um produto para outro, sem um esquema fixo de colunas, em um modelo NoSQL." },
  R9: { label: "R9", text: "O banco exige acesso ao sistema operacional para instalar um software de terceiros que nenhum serviço gerenciado oferece." },
  R10: { label: "R10", text: "Copia os dados do banco de origem para o destino e pode manter a replicação contínua durante a transição." },
  R11: { label: "R11", text: "Converte o esquema do banco de origem para um motor de destino diferente." },
};

const options = [
  ["rds", "Amazon RDS", ["services", "rds"]],
  ["aurora", "Amazon Aurora", ["services", "aurora"]],
  ["dynamodb", "Amazon DynamoDB", ["services", "dynamodb"]],
  ["elasticache", "Amazon ElastiCache", ["services", "elasticache"]],
  ["ec2-banco", "Banco instalado no Amazon EC2", ["services", "ec2"]],
  ["dms", "AWS Database Migration Service (DMS)", ["services", "dms"]],
  ["sct", "AWS Schema Conversion Tool (SCT)", ["categories", "migration"]],
].map(([id, name, icon]) => ({ id, name, icon }));

const slots = [
  {
    id: "pedidos", title: "Pedidos e clientes",
    description: "Dados relacionais com consultas SQL, transações e administração mínima.", requirements: ["R1", "R2"],
    assessments: {
      rds: { fails: [], explanation: "O RDS oferece mecanismos relacionais gerenciados. A AWS cuida de servidor, correções e backups, e a equipe usa SQL e transações." },
      aurora: { fails: [], explanation: "O Aurora também é relacional e gerenciado, compatível com MySQL e PostgreSQL. Atende ao cenário como alternativa ao RDS. Escolher entre os dois depende de desempenho, disponibilidade e custo, que ficam fora do exercício." },
      dynamodb: { fails: ["R1"], explanation: "O DynamoDB é NoSQL e não organiza dados em tabelas relacionadas consultadas com junções SQL. Atende melhor a acesso por chave." },
      elasticache: { fails: ["R1"], explanation: "O ElastiCache mantém dados em memória e, no cenário, funciona como camada de cache. Não é o banco relacional principal dos pedidos." },
      "ec2-banco": { fails: ["R2"], explanation: "Um banco relacional instalado no EC2 atende ao modelo, mas a equipe administra o sistema operacional, as correções, os backups e a alta disponibilidade." },
    },
    wrongRole: "Esta é uma ferramenta de migração, não um banco que guarda os pedidos.",
  },
  {
    id: "sessoes", title: "Sessões e carrinhos",
    description: "Leituras e gravações por chave, com dados duráveis e sem instâncias para administrar.", requirements: ["R3", "R4", "R5"],
    assessments: {
      dynamodb: { fails: [], explanation: "O DynamoDB é um banco NoSQL chave-valor e de documentos, gerenciado e sem servidores para administrar. Grava os itens de forma durável e a capacidade acompanha o uso." },
      rds: { fails: ["R3", "R5"], explanation: "O RDS é relacional. Para acesso só por chave, o modelo de tabelas e junções não é necessário, e a equipe escolhe e administra instâncias." },
      aurora: { fails: ["R3", "R5"], explanation: "O Aurora é relacional e atende a consultas SQL. Neste cenário o acesso é por chave e a equipe não quer dimensionar instâncias. Premissa: considere o Aurora com instâncias de banco." },
      elasticache: { fails: ["R4"], explanation: "O ElastiCache responde por chave com baixa latência, mas, pela premissa do cenário, é cache em memória e pode ser recriado. Carrinhos não devem depender dele como único armazenamento." },
      "ec2-banco": { fails: ["R5"], explanation: "Um banco NoSQL instalado no EC2 atende ao modelo por chave e pode gravar com durabilidade, mas a equipe dimensiona e mantém as instâncias. Por isso não atende a R5." },
    },
    wrongRole: "Esta é uma ferramenta de migração, não um banco que guarda sessões e carrinhos.",
  },
  {
    id: "leituras", title: "Leituras repetidas",
    description: "O mesmo catálogo é consultado milhares de vezes e o banco principal sofre.", requirements: ["R6", "R7"],
    assessments: {
      elasticache: { fails: [], explanation: "O ElastiCache mantém dados em memória e responde mais rápido que o banco principal. Atua como camada de apoio, e a fonte dos dados continua no banco." },
      rds: { fails: ["R6", "R7"], explanation: "O RDS é o banco principal em disco, não uma camada de cache em memória. Réplicas de leitura existem, mas são outro recurso." },
      aurora: { fails: ["R6", "R7"], explanation: "O Aurora é um banco principal. Não é uma camada de cache em memória na frente de outro banco." },
      dynamodb: { fails: ["R6", "R7"], explanation: "O DynamoDB é um banco principal durável. Neste cenário não faz o papel de cache dos dados de outro banco." },
      "ec2-banco": { fails: ["R7"], explanation: "Um cache instalado no EC2 até funciona, mas a equipe administra servidor e software. Não é a camada gerenciada pedida." },
    },
    wrongRole: "Esta é uma ferramenta de migração, não uma camada de cache.",
  },
  {
    id: "catalogo", title: "Catálogo com atributos variáveis",
    description: "Cada produto tem campos diferentes, e a equipe não quer um esquema fixo de colunas.", requirements: ["R8", "R5"],
    assessments: {
      dynamodb: { fails: [], explanation: "Os itens do DynamoDB podem ter atributos diferentes entre si, sem um esquema fixo de colunas. É gerenciado e sem instâncias para dimensionar." },
      rds: { fails: ["R8", "R5"], explanation: "O RDS é relacional, com esquema de tabelas e colunas, e a equipe escolhe instâncias." },
      aurora: { fails: ["R8", "R5"], explanation: "O Aurora é relacional, com esquema de tabelas e colunas. No cenário a equipe também escolhe instâncias." },
      elasticache: { fails: ["R8"], explanation: "O ElastiCache guarda dados em memória como camada de apoio. Não é o armazenamento principal do catálogo." },
      "ec2-banco": { fails: ["R5"], explanation: "Um banco de documentos instalado no EC2 atende ao modelo, mas a equipe administra as instâncias." },
    },
    wrongRole: "Esta é uma ferramenta de migração, não um banco para o catálogo.",
  },
  {
    id: "legado", title: "Banco de terceiros com acesso ao sistema",
    description: "Um sistema legado exige instalar um software de banco que nenhum serviço gerenciado oferece.", requirements: ["R9"],
    assessments: {
      "ec2-banco": { fails: [], explanation: "No EC2 a equipe controla o sistema operacional e instala o software de banco. Em troca, assume correções, backups e alta disponibilidade." },
      rds: { fails: ["R9"], explanation: "O RDS gerencia o sistema operacional e oferece só os mecanismos de banco que a AWS suporta. Não dá acesso para instalar outro software." },
      aurora: { fails: ["R9"], explanation: "O Aurora é um serviço gerenciado e a equipe não acessa o sistema operacional." },
      dynamodb: { fails: ["R9"], explanation: "O DynamoDB é um serviço sem servidores. Não permite instalar software." },
      elasticache: { fails: ["R9"], explanation: "O ElastiCache é gerenciado. Não permite instalar software de terceiros no servidor." },
    },
    wrongRole: "Esta é uma ferramenta de migração. Não hospeda o banco de terceiros.",
  },
  {
    id: "migracao", title: "Migração dos dados",
    description: "Mover o banco local da loja para a AWS com a loja ainda em operação.", requirements: ["R10"],
    assessments: {
      dms: { fails: [], explanation: "O AWS DMS copia os dados da origem para o destino e pode replicar as mudanças de forma contínua até a troca." },
      sct: { fails: ["R10"], explanation: "O AWS SCT converte esquema e código. Não é ele quem replica os dados." },
    },
    wrongRole: "Este é um banco de dados, não uma ferramenta de migração.",
  },
  {
    id: "conversao", title: "Conversão do esquema",
    description: "O banco de origem usa um motor comercial e o destino será um motor diferente.", requirements: ["R11"],
    assessments: {
      sct: { fails: [], explanation: "O AWS SCT converte o esquema e partes do código do banco de origem para o motor de destino." },
      dms: { fails: [], explanation: "O recurso DMS Schema Conversion, do AWS DMS, também converte o esquema do banco de origem para o motor de destino. É outra resposta válida, ao lado do AWS SCT. A cópia dos dados continua sendo outra necessidade, da posição de migração." },
    },
    wrongRole: "Este é um banco de dados, não uma ferramenta de conversão.",
  },
];

export const databaseChoice = {
  ...challengeSummary("clf-escolha-bancos-de-dados"),
  factsCheckedAt: "2026-12-11",
  taskDescription: "Identificar serviços de banco de dados da AWS",
  scenario: "Uma loja virtual fictícia guarda pedidos relacionais, sessões e carrinhos acessados por chave, leituras repetidas do catálogo e produtos com atributos variáveis. Um sistema legado precisa de um banco de terceiros, e o banco local será migrado para outro motor. Escolha o banco, o apoio ou a ferramenta de cada necessidade.",
  assumptions: [
    ["Escopo", "Use um serviço por posição. O mesmo serviço pode aparecer em mais de uma posição. O exercício é conceitual e não trata de preço, desempenho nem configuração."],
    ["Premissas dos serviços", "Considere o ElastiCache como cache em memória, sem papel de armazenamento principal. Considere Aurora e RDS com instâncias de banco escolhidas pela equipe. Na migração, a cópia dos dados e a conversão do esquema são necessidades distintas."],
    ["Mais de uma resposta", "Quando mais de um serviço atende às premissas, o exercício aceita qualquer um deles. O resultado mostra as opções que atendem."],
  ],
  layout: { kind: "cards", pieceUse: "reusable", choiceLabel: "Escolher serviço", reuseNote: "Um serviço pode ser usado em mais de uma necessidade.", title: "Atribua um serviço a cada necessidade", paletteTitle: "Serviços e ferramentas" },
  options, slots, requirements,
  hints: [
    "Separe o modelo de dados (relacional ou NoSQL), o papel (banco principal, cache ou migração) e quem administra o servidor.",
    "Uma ferramenta de migração não guarda os dados da loja. Um cache não substitui o banco principal.",
  ],
  explanations: [
    ["Relacional e NoSQL", "RDS e Aurora guardam dados em tabelas relacionadas, consultadas com SQL e junções. O DynamoDB é NoSQL, não faz junções e atende a acesso por chave e a itens com atributos variáveis."],
    ["Cache e armazenamento durável", "O ElastiCache mantém dados em memória para responder rápido e aliviar o banco. A fonte dos dados continua em um banco durável."],
    ["Gerenciado e autogerenciado", "Nos serviços gerenciados a AWS cuida de servidor, correções e backups. Um banco no EC2 dá controle do sistema operacional e transfere essas tarefas à equipe."],
    ["Replicação e conversão", "O AWS DMS copia e replica dados e também oferece o recurso DMS Schema Conversion para converter o esquema. O AWS SCT converte esquema e código quando o motor de destino é outro, mas não copia os dados. Nenhum dos dois guarda os dados da loja."],
  ],
  references: [
    ["Guia CLF-C02 · domínio 3", "https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain3.html"],
    ["O que é o Amazon RDS", "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Welcome.html"],
    ["Visão geral do Amazon Aurora", "https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/CHAP_AuroraOverview.html"],
    ["O que é o Amazon DynamoDB", "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Introduction.html"],
    ["O que é o Amazon ElastiCache", "https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/WhatIs.html"],
    ["O que é o AWS DMS", "https://docs.aws.amazon.com/dms/latest/userguide/Welcome.html"],
    ["DMS Schema Conversion", "https://docs.aws.amazon.com/dms/latest/userguide/CHAP_SchemaConversion.html"],
    ["O que é o AWS SCT", "https://docs.aws.amazon.com/SchemaConversionTool/latest/userguide/CHAP_Welcome.html"],
  ],
};
