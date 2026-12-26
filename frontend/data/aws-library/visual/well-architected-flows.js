// Cada trecho representa um percurso. O controle da implantação e o tráfego, por exemplo, têm participantes diferentes.
export const wellArchitectedFlows = {
  A01: {
    before: {
      caption: "Alteração manual dos importadores",
      summary: "Operador → Sessão individual → Agente na Amazon EC2",
      nodes: [
        { label: "Operador", visual: "actor:pictogram/user" },
        { label: "Sessão individual", visual: "action:pictogram/request" },
        { label: "Agente na Amazon EC2", visual: "system:pictogram/process" },
      ],
      steps: [
        "O operador abre uma sessão em cada instância e configura o agente manualmente.",
        "O modelo de execução do grupo de Auto Scaling ainda contém a configuração antiga.",
      ],
    },
    after: {
      caption: "Mudança aprovada por lote",
      summary: "Operador → Aprovação do lote → AWS Systems Manager → Lote de instâncias EC2 → Verificação do agente",
      nodes: [
        { label: "Operador", visual: "actor:pictogram/user" },
        { label: "Aprovação do lote", visual: "decision:pictogram/rule" },
        { label: "AWS Systems Manager", visual: "service:services/systems-manager" },
        { label: "Lote de instâncias EC2", visual: "resource:resources/instance" },
        { label: "Verificação do agente", visual: "action:pictogram/search" },
      ],
      steps: [
        "Após a aprovação, o Systems Manager Automation usa um runbook versionado para aplicar a mesma mudança ao lote. O runbook inclui um teste do agente em cada instância e registra a falha como erro da execução.",
        "Os demais importadores continuam em operação. A equipe atualiza também o modelo de execução para as futuras substituições.",
      ],
      continuations: [{
        caption: "Decisão sobre o próximo lote",
        summary: "Erros por lote → Total acumulado → Liberar ou interromper",
        nodes: [
          { label: "Erros por lote", visual: "risk:pictogram/failure" },
          { label: "Total acumulado", visual: "data:pictogram/report" },
          { label: "Liberar ou interromper", visual: "decision:pictogram/decision" },
        ],
        steps: [
          "O limite de cada lote considera as falhas acumuladas. Se já houve uma falha, o lote seguinte não tolera outra.",
          "A segunda falha impede novas execuções. As que já começaram terminam.",
          "A equipe mede o tempo total e conta os importadores verificados antes de aprovar outro lote.",
        ],
      }],
      verification: "Conte os importadores verificados em 30 minutos e simule uma segunda falha para testar a interrupção.",
    },
  },
  A02: {
    before: {
      caption: "Tráfego da API antes da publicação",
      summary: "Clientes da API → Balanceador (ALB) → Revisão ativa no Amazon ECS → Banco de reservas",
      nodes: [
        { label: "Clientes da API", visual: "system:pictogram/browser" },
        { label: "Balanceador (ALB)", visual: "resource:resources/alb" },
        { label: "Revisão ativa no Amazon ECS", visual: "service:services/ecs" },
        { label: "Banco de reservas", visual: "data:pictogram/data" },
      ],
      steps: [
        "O balanceador envia todas as requisições à revisão ativa da API.",
        "Na publicação, o pipeline troca a revisão inteira e altera o esquema do banco no mesmo passo.",
      ],
    },
    after: {
      caption: "Tráfego durante a publicação",
      summary: "Clientes da API → Balanceador (ALB) → Duas revisões no Amazon ECS → Banco de reservas",
      nodes: [
        { label: "Clientes da API", visual: "system:pictogram/browser" },
        { label: "Balanceador (ALB)", visual: "resource:resources/alb" },
        { label: "Duas revisões no Amazon ECS", visual: "service:services/ecs" },
        { label: "Banco de reservas", visual: "data:pictogram/data" },
      ],
      steps: [
        "O balanceador envia uma pequena parte das requisições à revisão nova e mantém o restante na anterior.",
        "As duas revisões leem e gravam reservas com o esquema compatível.",
      ],
      continuations: [{
        caption: "Implantação e reversão",
        summary: "Esquema compatível → Implantação no Amazon ECS → Alarme do Amazon CloudWatch → Avanço ou reversão",
        nodes: [
          { label: "Esquema compatível", visual: "data:pictogram/data" },
          { label: "Implantação no Amazon ECS", visual: "service:services/ecs" },
          { label: "Alarme do Amazon CloudWatch", visual: "service:services/cloudwatch" },
          { label: "Avanço ou reversão", visual: "decision:pictogram/decision" },
        ],
        steps: [
          "O esquema aceita o campo opcional antes de o balanceador encaminhar tráfego para a revisão nova.",
          "Durante o teste, o Amazon CloudWatch acompanha a taxa de reservas rejeitadas. Se o alarme disparar, o tráfego volta à revisão anterior. Se o teste passar, a implantação avança.",
          "No ensaio de reversão, a equipe cronometra a volta e verifica se clientes antigos ainda registram reservas.",
        ],
      }],
      verification: "Meça o tempo entre a regressão e a retomada das reservas válidas com clientes antigos.",
    },
  },
  A03: {
    before: {
      caption: "Importação com uma credencial compartilhada",
      summary: "Parceiro → Chave de longa duração → Conta de produção e prática → Bucket de importação",
      nodes: [
        { label: "Parceiro", visual: "actor:pictogram/user" },
        { label: "Chave de longa duração", visual: "data:pictogram/permission" },
        { label: "Conta de produção e prática", visual: "system:pictogram/account" },
        { label: "Bucket de importação", visual: "resource:resources/s3-bucket" },
      ],
      steps: [
        "O parceiro usa uma chave compartilhada que permite ler e gravar objetos no bucket e acessar os recursos de prática na mesma conta.",
      ],
    },
    after: {
      caption: "Envio para produção",
      summary: "Parceiro aprovado → Role de importação → Sessão com AWS STS → Prefixo autorizado no Amazon S3",
      nodes: [
        { label: "Parceiro aprovado", visual: "actor:pictogram/user" },
        { label: "Role de importação", visual: "resource:resources/iam-role" },
        { label: "Sessão com AWS STS", visual: "action:pictogram/clock" },
        { label: "Prefixo autorizado no Amazon S3", visual: "resource:resources/s3-bucket" },
      ],
      steps: [
        "A política de confiança da role permite que o parceiro aprovado a assuma. O AWS STS emite as credenciais temporárias da sessão.",
        "A política de permissões autoriza a gravação apenas no prefixo de importação de produção. A chave compartilhada anterior é desativada.",
      ],
      continuations: [{
        caption: "Verificação dos acessos",
        summary: "Sessão de importação → Testes de acesso → Gravação permitida e demais acessos negados",
        nodes: [
          { label: "Sessão de importação", visual: "data:pictogram/permission" },
          { label: "Testes de acesso", visual: "action:pictogram/search" },
          { label: "Gravação permitida e demais acessos negados", visual: "result:pictogram/result" },
        ],
        steps: [
          "O teste confirma que a sessão consegue gravar no prefixo aprovado e recebe acesso negado ao tentar ler os objetos.",
          "A conta de prática tem identidades próprias. O teste também confirma que a sessão de importação não consegue acessar seus recursos.",
        ],
      }],
      verification: "Teste gravação, leitura e acesso à conta de prática com a identidade do parceiro.",
    },
  },
  A04: {
    before: {
      caption: "Consulta ao DNS",
      summary: "Consulta de nome → Amazon Route 53 → Nome do ALB público",
      nodes: [
        { label: "Consulta de nome", visual: "action:pictogram/search" },
        { label: "Amazon Route 53", visual: "service:services/route-53" },
        { label: "Nome do ALB público", visual: "data:pictogram/route" },
      ],
      steps: [
        "A resolução do nome do portal aponta para o balanceador público.",
      ],
      continuations: [{
        caption: "Caminho das requisições",
        summary: "Navegador → ALB público → Aplicação → Banco de dados",
        nodes: [
          { label: "Navegador", visual: "system:pictogram/browser" },
          { label: "ALB público", visual: "resource:resources/alb" },
          { label: "Aplicação", visual: "system:pictogram/app" },
          { label: "Banco de dados", visual: "data:pictogram/data" },
        ],
        steps: [
          "O navegador acessa o balanceador, que encaminha as requisições à aplicação. A aplicação consulta o banco.",
          "O balanceador também responde pelo próprio endereço público.",
        ],
      }],
    },
    after: {
      caption: "Consulta ao DNS da distribuição",
      summary: "Consulta de nome → Amazon Route 53 → Nome da distribuição",
      nodes: [
        { label: "Consulta de nome", visual: "action:pictogram/search" },
        { label: "Amazon Route 53", visual: "service:services/route-53" },
        { label: "Nome da distribuição", visual: "data:pictogram/route" },
      ],
      steps: [
        "A resolução do nome do portal aponta para a distribuição do Amazon CloudFront.",
      ],
      continuations: [{
        caption: "HTTPS, inspeção e acesso à origem",
        summary: "Navegador → CloudFront com AWS WAF → ALB privado → Aplicação privada → Banco privado",
        nodes: [
          { label: "Navegador", visual: "system:pictogram/browser" },
          { label: "CloudFront com AWS WAF", visual: "service:services/cloudfront" },
          { label: "ALB privado", visual: "resource:resources/alb" },
          { label: "Aplicação privada", visual: "system:pictogram/app" },
          { label: "Banco privado", visual: "data:pictogram/data" },
        ],
        steps: [
          "O navegador usa HTTPS com o Amazon CloudFront. O AWS WAF inspeciona as requisições na distribuição, e as permitidas seguem por HTTPS até o balanceador interno, por uma origem VPC.",
          "O balanceador encaminha por HTTPS à aplicação privada. O banco aceita apenas conexões TLS da aplicação e os dados ficam criptografados em repouso.",
          "A equipe verifica o acesso pelo CloudFront e a recusa de uma conexão direta ao balanceador pela internet.",
        ],
      }],
      verification: "Envie uma inscrição legítima e uma requisição que viole a regra. Tente também o acesso direto ao balanceador.",
    },
  },
  A05: {
    before: {
      caption: "Aplicação e banco em uma AZ",
      summary: "Cliente → Balanceador (ALB) → Instâncias EC2 em uma AZ → Banco Amazon RDS em uma AZ",
      nodes: [
        { label: "Cliente", visual: "system:pictogram/browser" },
        { label: "Balanceador (ALB)", visual: "resource:resources/alb" },
        { label: "Instâncias EC2 em uma AZ", visual: "resource:resources/instance" },
        { label: "Banco Amazon RDS em uma AZ", visual: "service:services/rds" },
      ],
      steps: [
        "O balanceador envia as requisições à aplicação, cujas instâncias ficam em uma única zona de disponibilidade (AZ). O banco também opera em apenas uma AZ.",
      ],
    },
    after: {
      caption: "Tráfego durante a falha de uma AZ",
      summary: "Cliente → Balanceador (ALB) → EC2 com capacidade integral por AZ → Endpoint do Amazon RDS",
      nodes: [
        { label: "Cliente", visual: "system:pictogram/browser" },
        { label: "Balanceador (ALB)", visual: "resource:resources/alb" },
        { label: "EC2 com capacidade integral por AZ", visual: "resource:resources/instance" },
        { label: "Endpoint do Amazon RDS", visual: "service:services/rds" },
      ],
      steps: [
        "Cada AZ já tem dez instâncias EC2 prontas para um pico que exige dez. Se uma AZ falhar, o balanceador envia o tráfego às dez instâncias saudáveis da outra.",
        "O grupo de Auto Scaling repõe a capacidade perdida. A aplicação atende à carga mesmo antes dessa reposição e se reconecta pelo mesmo endpoint se o banco trocar de instância.",
      ],
      continuations: [{
        caption: "Replicação e troca do banco",
        summary: "Banco ativo no Amazon RDS → Replicação síncrona → Instância em espera na outra AZ",
        nodes: [
          { label: "Banco ativo no Amazon RDS", visual: "service:services/rds" },
          { label: "Replicação síncrona", visual: "action:pictogram/sync" },
          { label: "Instância em espera na outra AZ", visual: "resource:resources/rds-multi-az" },
        ],
        steps: [
          "O Amazon RDS Multi-AZ usa replicação síncrona para manter as gravações confirmadas na instância em espera (standby). Ela assume após a falha e só recebe consultas depois da troca.",
          "A aplicação pode repetir gravações sem duplicar comprovantes. No ensaio sob carga de pico, a equipe mede a interrupção para verificar a meta de cinco minutos e reconcilia os comprovantes já confirmados.",
        ],
      }],
      verification: "Com a carga de pico, retire uma zona por vez e confirme a retomada em até cinco minutos sem comprovantes ausentes ou repetidos.",
    },
  },
  A06: {
    before: {
      caption: "Processamento do lote em uma máquina",
      summary: "Produtor → Diretório local → Processamento em uma EC2 → Saída local",
      nodes: [
        { label: "Produtor", visual: "actor:pictogram/user" },
        { label: "Diretório local", visual: "data:pictogram/folder" },
        { label: "Processamento em uma EC2", visual: "service:services/ec2" },
        { label: "Saída local", visual: "data:pictogram/document" },
      ],
      steps: [
        "O produtor entrega os arquivos à instância. Ela lê o diretório e grava os resultados no próprio host.",
      ],
    },
    after: {
      caption: "Recebimento dos arquivos",
      summary: "Produtor → Bucket de entrada no Amazon S3 → Notificação de objeto criado → Fila Amazon SQS Standard",
      nodes: [
        { label: "Produtor", visual: "actor:pictogram/user" },
        { label: "Bucket de entrada no Amazon S3", visual: "resource:resources/s3-bucket" },
        { label: "Notificação de objeto criado", visual: "event:pictogram/event" },
        { label: "Fila Amazon SQS Standard", visual: "resource:resources/queue" },
      ],
      steps: [
        "O produtor grava o arquivo no bucket de entrada. Ao receber um objeto, o Amazon S3 publica a notificação na fila.",
      ],
      continuations: [{
        caption: "Processamento distribuído e nova tentativa",
        summary: "Trabalhadores em duas AZs → Leitura da mensagem e do arquivo → Resultado no bucket de saída → Exclusão da mensagem",
        nodes: [
          { label: "Trabalhadores em duas AZs", visual: "system:pictogram/server" },
          { label: "Leitura da mensagem e do arquivo", visual: "action:pictogram/message" },
          { label: "Resultado no bucket de saída", visual: "resource:resources/s3-bucket" },
          { label: "Exclusão da mensagem", visual: "action:pictogram/result" },
        ],
        steps: [
          "Os trabalhadores consultam a fila e leem o arquivo no Amazon S3. A aplicação registra o resultado uma vez por arquivo em um bucket de saída e só então exclui a mensagem.",
          "Se um trabalhador parar antes de excluir a mensagem, ela volta a ficar visível após o prazo de invisibilidade e outro trabalhador pode retomar o item.",
        ],
      }],
      verification: "Interrompa um trabalhador após a gravação e antes de excluir a mensagem. Conte as saídas únicas por arquivo.",
    },
  },
};
