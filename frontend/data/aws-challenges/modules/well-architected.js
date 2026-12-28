import { challengeSummary } from "../catalog.js";

// Desafio CH-D1-02 (#140): os seis pilares do AWS Well-Architected Framework, tarefa 1.2. Revisão conceitual de uma loja
// fictícia: o aluno associa cada recomendação ao pilar mais ligado ao problema que a motivou. Sem preços, configuração ou
// recursos AWS reais. Mecânica "cards" com avaliação por posição (`assessments`) e a resposta por lista de todo desafio.
// Nomes dos pilares como na documentação do Well-Architected em português. O guia do exame usa "eficiência de desempenho"
// para o mesmo pilar, e o retorno explica a equivalência. Os pilares não são serviços: todas as peças usam o ícone do
// AWS Well-Architected Tool, para não associar um pilar a um serviço ou a uma categoria. Fontes conferidas em 2026-12-13.

// Resumo proposto para o catálogo. O integrador o registra em catalog.js; depois disso `challengeSummary` assume.
// shortcut: duplicação temporária do resumo, remover com o registro no catálogo.
export const wellArchitectedSummary = {
  id: "clf-pilares-well-architected",
  version: 1,
  title: "Revisão de arquitetura da loja",
  task: "1.2",
  secondaryTasks: [],
  domainId: "conceitos-da-nuvem",
  domain: "Conceitos da nuvem",
  description: "Associe cada recomendação da revisão ao pilar do AWS Well-Architected mais ligado à finalidade dela, inclusive quando a mesma ação ajuda mais de um pilar.",
  icon: ["services", "well-architected-tool"],
  // Só destinos do próprio tema. Outro fundamento (elasticidade, economia) faria este desafio substituir uma sugestão mais
  // específica na Biblioteca e na prescrição de recuperação, que procuram o desafio pela leitura antes dos Flashcards.
  related: ["f:well-architected", "s:well-architected-tool"],
};

const pillar = (id, name) => ({ id, name, icon: ["services", "well-architected-tool"], facts: {} });

// Ordem oficial dos pilares, usada também na paleta e na lista.
const options = [
  pillar("excelencia-operacional", "Excelência operacional"),
  pillar("seguranca", "Segurança"),
  pillar("confiabilidade", "Confiabilidade"),
  pillar("eficiencia-performance", "Eficiência de performance"),
  pillar("otimizacao-custos", "Otimização de custos"),
  pillar("sustentabilidade", "Sustentabilidade"),
];

// Cada recomendação: o problema observado (descrição), a ação recomendada (texto do requisito), os pilares aceitos e o
// retorno de cada pilar. `near` registra o pilar próximo que o retorno contrasta.
const reviews = [
  {
    id: "fotos", code: "R1", title: "Fotos dos produtos", near: "confiabilidade",
    description: "Clientes de outros países esperam vários segundos para ver as fotos, que saem de uma única Região.",
    action: "Recomendação: entregar as fotos a partir de locais próximos dos clientes, com uma rede de entrega de conteúdo (CDN), e testar opções antes de escolher.",
    accepted: ["eficiencia-performance"],
    why: {
      "excelencia-operacional": "Testar opções faz parte do trabalho da equipe, mas a recomendação muda de onde as fotos saem para atender ao tempo de resposta. É eficiência de performance.",
      seguranca: "Uma CDN também pode proteger a origem, mas o problema descrito é a espera do cliente, não um acesso indevido. O pilar mais direto é eficiência de performance.",
      confiabilidade: "O site continua no ar: ele só responde devagar para quem está longe. Confiabilidade trataria de falhas e recuperação. A latência aponta para eficiência de performance.",
      "eficiencia-performance": "Servir os clientes distantes com menor latência e escolher o recurso por testes são princípios de eficiência de performance: alcance global em poucos minutos e experimentação frequente.",
      "otimizacao-custos": "A recomendação nasceu da lentidão percebida pelos clientes, não do valor da fatura. O pilar mais direto é eficiência de performance.",
      sustentabilidade: "O problema que motivou a recomendação é o tempo de resposta, não o consumo de energia. O pilar mais direto é eficiência de performance.",
    },
  },
  {
    id: "checkout", code: "R2", title: "Checkout na promoção", near: "eficiencia-performance",
    description: "Na última promoção, a demanda passou da capacidade dos servidores do checkout, e a loja ficou uma hora fora do ar.",
    action: "Recomendação: acompanhar a demanda, adicionar ou remover servidores automaticamente e distribuir os pedidos entre vários servidores menores.",
    accepted: ["confiabilidade"],
    why: {
      "excelencia-operacional": "A automação dispensa ajustes manuais, mas o risco descrito é a queda do checkout por falta de capacidade. Manter a loja funcionando é confiabilidade.",
      seguranca: "Clientes legítimos esgotaram a capacidade. Controlar acessos não evitaria a queda, que é um risco de confiabilidade.",
      confiabilidade: "A falta de capacidade derrubou o checkout. Parar de adivinhar a capacidade e espalhar a carga por vários servidores evita que uma saturação ou uma falha isolada pare a loja: é confiabilidade.",
      "eficiencia-performance": "Escalar também mantém a performance quando a demanda muda, por isso os dois pilares se aproximam. Mas a loja ficou fora do ar: o risco principal é de confiabilidade, não de tempo de resposta.",
      "otimizacao-custos": "Remover servidores fora do pico reduz gastos, mas a recomendação nasceu da queda do checkout. O pilar mais direto é confiabilidade.",
      sustentabilidade: "Ajustar a capacidade evita servidores ociosos, mas a motivação é manter a loja no ar durante o pico. O pilar mais direto é confiabilidade.",
    },
  },
  {
    id: "pedidos", code: "R3", title: "Banco de pedidos", near: "excelencia-operacional",
    description: "O banco roda em um único servidor, em uma só zona de disponibilidade (AZ). Se ele falhar, a loja para de registrar pedidos.",
    action: "Recomendação: manter uma cópia em espera em outra AZ, com troca automática em caso de falha, e testar a recuperação com frequência.",
    accepted: ["confiabilidade"],
    why: {
      "excelencia-operacional": "Testes e automação também fazem parte da operação. Mas o objetivo é a loja continuar registrando pedidos quando o servidor ou a zona falhar: confiabilidade.",
      seguranca: "Uma cópia em outra zona não muda quem acessa os pedidos. O risco descrito é a interrupção, tratada pela confiabilidade.",
      confiabilidade: "Redundância em outra AZ, recuperação automática e testes da recuperação mantêm a função correta e consistente quando algo falha. São princípios de confiabilidade.",
      "eficiencia-performance": "A cópia em espera não deixa as consultas mais rápidas. A recomendação trata de continuidade, ou seja, de confiabilidade.",
      "otimizacao-custos": "Manter uma cópia em espera aumenta o gasto. Ela se justifica pela continuidade dos pedidos, que é confiabilidade.",
      sustentabilidade: "A cópia em espera usa mais recursos. Ela protege a continuidade, que é confiabilidade, e não reduz o impacto ambiental.",
    },
  },
  {
    id: "clientes", code: "R4", title: "Dados dos clientes", near: "excelencia-operacional",
    description: "Toda a equipe entra com o mesmo acesso de administrador, e ninguém sabe quem consultou os dados de clientes no último mês.",
    action: "Recomendação: dar a cada pessoa só as permissões de que precisa, criptografar os dados e registrar quem acessou o quê.",
    accepted: ["seguranca"],
    why: {
      "excelencia-operacional": "Registros também apoiam a operação, mas aqui servem para rastrear quem acessou dados de clientes. Privilégio mínimo e rastreabilidade são princípios de segurança.",
      seguranca: "Privilégio mínimo, proteção dos dados e rastreabilidade protegem dados, sistemas e ativos. É o pilar de segurança.",
      confiabilidade: "As medidas não mantêm a loja no ar quando algo falha. Elas limitam e registram o acesso aos dados, o que é segurança.",
      "eficiencia-performance": "O tempo de resposta não muda. O problema é o acesso amplo e sem registro, um risco de segurança.",
      "otimizacao-custos": "A recomendação não reduz a fatura. Ela reduz o risco de acesso indevido aos dados, o foco da segurança.",
      sustentabilidade: "Permissões e registros não mudam o consumo de energia ou de recursos. O foco é a proteção dos dados, que é segurança.",
    },
  },
  {
    id: "publicacao", code: "R5", title: "Publicação do site", near: "confiabilidade",
    description: "Cada atualização é copiada à mão para os servidores. Duas publicações recentes quebraram o carrinho, e ninguém registrou o que aconteceu.",
    action: "Recomendação: publicar por um processo automatizado, com mudanças pequenas e reversíveis, e revisar cada incidente para melhorar os procedimentos.",
    accepted: ["excelencia-operacional"],
    why: {
      "excelencia-operacional": "Automatizar a publicação, fazer mudanças pequenas e reversíveis e aprender com cada incidente são princípios de excelência operacional: a equipe opera e evolui a carga com menos erro manual.",
      seguranca: "Uma publicação automatizada pode incluir verificações de segurança, mas o problema descrito é o erro manual na publicação. O pilar mais direto é excelência operacional.",
      confiabilidade: "Confiabilidade também pede mudanças automatizadas, por isso os dois pilares se aproximam. Mas a recomendação muda como a equipe publica e aprende com cada incidente: é excelência operacional.",
      "eficiencia-performance": "A forma de publicar não muda o tempo de resposta da loja. O foco está no processo da equipe, que é excelência operacional.",
      "otimizacao-custos": "Menos retrabalho poupa tempo da equipe, mas a motivação é publicar sem quebrar o carrinho. O pilar mais direto é excelência operacional.",
      sustentabilidade: "A recomendação não trata de energia nem de recursos por pedido. O foco é o processo de publicação, que é excelência operacional.",
    },
  },
  {
    id: "catalogo", code: "R6", title: "Servidores do catálogo", near: "sustentabilidade",
    description: "O relatório do mês mostra o catálogo dentro da meta de tempo de resposta, inclusive nos picos medidos, mas com os servidores quase ociosos: cerca de 10% de uso.",
    action: "Recomendação: ajustar o tamanho e a quantidade de servidores à demanda real, mantendo a meta de tempo de resposta, e desligar o que não é usado.",
    accepted: ["otimizacao-custos", "sustentabilidade"],
    why: {
      "excelencia-operacional": "Ajustar recursos pode entrar na rotina da equipe, mas o problema é capacidade que sobra. Isso aponta para otimização de custos ou sustentabilidade.",
      seguranca: "Reduzir servidores não muda quem acessa os dados. O problema é capacidade ociosa, ligada a otimização de custos ou sustentabilidade.",
      confiabilidade: "O catálogo não falhou. A equipe precisa reduzir sem deixar faltar capacidade, mas a finalidade é eliminar sobras: otimização de custos ou sustentabilidade.",
      "eficiencia-performance": "Escolher o tamanho certo da computação também faz parte de eficiência de performance, por isso os pilares se aproximam. Mas o uso baixo, sozinho, não diz nada sobre o tempo de resposta: o que mostra que ele está bom é a meta cumprida nos picos medidos. A recomendação não busca respostas mais rápidas, e sim eliminar a capacidade ociosa: otimização de custos ou sustentabilidade.",
      "otimizacao-custos": "Resposta aceita. Pagar só pela capacidade necessária é otimização de custos. A mesma ação reduz a energia e os recursos usados, que é sustentabilidade. O pilar mais ligado depende do objetivo declarado, financeiro ou ambiental. Como a revisão não o declara, as duas respostas são aceitas.",
      sustentabilidade: "Resposta aceita. Maximizar a utilização e desligar o que fica ocioso reduz a energia e os recursos necessários: é sustentabilidade. A mesma ação reduz a fatura, que é otimização de custos. O pilar mais ligado depende do objetivo declarado, ambiental ou financeiro. Como a revisão não o declara, as duas respostas são aceitas.",
    },
  },
  {
    id: "fatura", code: "R7", title: "Fatura por equipe", near: "sustentabilidade",
    description: "A fatura mensal cresce a cada mês, e ninguém sabe quanto cada equipe gasta nem quanto custa processar um pedido.",
    action: "Recomendação: marcar os recursos por equipe, acompanhar o custo de cada pedido e definir um orçamento com alertas.",
    accepted: ["otimizacao-custos"],
    why: {
      "excelencia-operacional": "Alertas e métricas também ajudam a operar, mas aqui medem gasto. Atribuir despesas e medir o custo por resultado são princípios de otimização de custos.",
      seguranca: "Marcar recursos por equipe não controla acessos. O objetivo é saber quem gasta e quanto, o foco da otimização de custos.",
      confiabilidade: "Nada indica falha ou indisponibilidade. A recomendação trata do valor entregue pelo dinheiro gasto, que é otimização de custos.",
      "eficiencia-performance": "O orçamento não muda o tempo de resposta. O foco é o gasto, tratado pela otimização de custos.",
      "otimizacao-custos": "Atribuir gastos às equipes, medir o custo por pedido e acompanhar o orçamento ajudam a entregar valor de negócio pelo menor preço: é otimização de custos.",
      sustentabilidade: "Medir por pedido também aparece em sustentabilidade, por isso os dois pilares se aproximam. Mas lá a medida é de energia e recursos. Aqui a medida é dinheiro: otimização de custos.",
    },
  },
  {
    id: "meta", code: "R8", title: "Meta ambiental", near: "otimizacao-custos",
    description: "A loja assumiu o compromisso de reduzir o impacto ambiental de cada pedido processado.",
    action: "Recomendação: medir os recursos usados por pedido, definir uma meta de redução e adotar servidores que fazem o mesmo trabalho com menos energia.",
    accepted: ["sustentabilidade"],
    why: {
      "excelencia-operacional": "Metas e métricas apoiam a operação, mas esta meta é ambiental. Entender o impacto e definir metas por unidade de trabalho são princípios de sustentabilidade.",
      seguranca: "A recomendação não protege dados nem sistemas. Ela reduz energia e recursos por pedido, o foco da sustentabilidade.",
      confiabilidade: "Nada indica falha. O objetivo é reduzir o impacto ambiental, que é sustentabilidade.",
      "eficiencia-performance": "Servidores mais eficientes podem também ser mais rápidos, mas a meta declarada é usar menos energia e recursos: sustentabilidade.",
      "otimizacao-custos": "Hardware mais eficiente pode custar menos, e as duas metas costumam andar juntas. Mas a loja declarou uma meta ambiental, medida em recursos e não em dinheiro: sustentabilidade.",
      sustentabilidade: "Entender o impacto, definir metas por pedido e adotar hardware mais eficiente são princípios de sustentabilidade: menos energia e recursos para o mesmo trabalho.",
    },
  },
];

const requirements = Object.fromEntries(reviews.map(({ code, action }) => [code, { label: code, text: action }]));

const slots = reviews.map(({ id, code, title, description, accepted, why }) => ({
  id, title, description, requirements: [code],
  assessments: Object.fromEntries(options.map(({ id: optionId }) => [optionId, {
    fails: accepted.includes(optionId) ? [] : [code],
    explanation: why[optionId],
  }])),
}));

// Pilar próximo que o retorno de cada recomendação contrasta. Exportado para o teste conferir os pares.
export const wellArchitectedNearPillars = Object.fromEntries(reviews.map(({ id, near }) => [id, near]));

export const wellArchitected = {
  ...(challengeSummary(wellArchitectedSummary.id) ?? wellArchitectedSummary),
  factsCheckedAt: "2026-12-13",
  taskDescription: "Identificar os princípios de projeto da nuvem AWS",
  scenario: "Uma loja virtual fictícia passou por uma revisão de arquitetura. A revisão apontou oito problemas e recomendou uma ação para cada um. Escolha o pilar do AWS Well-Architected Framework mais ligado à finalidade de cada recomendação.",
  assumptions: [
    ["Finalidade principal", "Uma mesma ação pode ajudar mais de um pilar. Escolha o pilar ligado ao problema que motivou a recomendação."],
    ["Mais de uma resposta", "Quando o texto não indica qual efeito a loja busca, mais de um pilar pode ser aceito. A correção explica cada caso."],
    ["Escopo", "Revisão conceitual do CLF-C02. Não avalia preços, configurações nem uma arquitetura real."],
  ],
  assumptionNote: "Um pilar pode receber mais de uma recomendação.",
  layout: {
    kind: "cards", pieceUse: "reusable", choiceLabel: "Escolher pilar", reuseNote: "Um pilar pode receber mais de uma recomendação.",
    title: "Associe cada recomendação a um pilar", paletteTitle: "Pilares do AWS Well-Architected",
    paletteOrder: options.map(({ id }) => id),
  },
  options, slots, requirements,
  hints: [
    "Leia o problema que motivou cada recomendação. Ele aponta o pilar mais direto, mesmo quando a ação também ajuda outros.",
    "Automação aparece em vários pilares. Pergunte se ela muda a forma de publicar e operar ou mantém a loja funcionando quando algo falha.",
    "Compare os efeitos: a loja saiu do ar ou ficou lenta? A meta é gastar menos dinheiro ou usar menos energia?",
  ],
  explanations: [
    ["Finalidade principal", "Os pilares não se excluem: a mesma ação costuma ajudar mais de um. O pilar mais direto é o do problema que motivou a recomendação. Sem um objetivo declarado, mais de uma resposta é defensável."],
    ["Excelência operacional ou confiabilidade?", "As duas usam automação. Excelência operacional cuida de como a equipe publica, observa e melhora a carga. Confiabilidade cuida de a carga continuar correta e se recuperar quando algo falha."],
    ["Confiabilidade ou eficiência de performance?", "As duas lidam com capacidade. Se a falta de capacidade derruba a loja, o risco é de confiabilidade. Se a loja funciona, mas responde devagar ou usa um recurso inadequado, é eficiência de performance."],
    ["Otimização de custos ou sustentabilidade?", "Eliminar sobras ajuda as duas. Otimização de custos busca valor de negócio pelo menor preço. Sustentabilidade busca menos energia e recursos para o mesmo trabalho. Na prova, o objetivo declarado na pergunta decide."],
  ],
  advanced: {
    title: "Os seis pilares em uma frase",
    items: [
      ["Excelência operacional", "Organizar a equipe, projetar, operar e evoluir a carga ao longo do tempo, aprendendo com cada evento."],
      ["Segurança", "Proteger dados, sistemas e ativos, usando os recursos da nuvem para melhorar a segurança."],
      ["Confiabilidade", "Executar a função pretendida de forma correta e consistente quando esperado. Inclui recuperar-se de falhas e testar a recuperação."],
      ["Eficiência de performance", "Usar os recursos da nuvem com eficiência para atender aos requisitos de performance enquanto a demanda e as tecnologias mudam. O guia do exame CLF-C02 chama este pilar de eficiência de desempenho."],
      ["Otimização de custos", "Executar sistemas que entregam valor de negócio pelo menor preço."],
      ["Sustentabilidade", "Reduzir os impactos ambientais, sobretudo o consumo de energia, usando menos recursos para o mesmo trabalho."],
    ],
  },
  references: [
    ["Guia do exame CLF-C02, domínio 1", "https://docs.aws.amazon.com/pt_br/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain1.html"],
    ["Os pilares do AWS Well-Architected Framework", "https://docs.aws.amazon.com/pt_br/wellarchitected/latest/framework/the-pillars-of-the-framework.html"],
    ["Excelência operacional: princípios de design", "https://docs.aws.amazon.com/pt_br/wellarchitected/latest/framework/oe-design-principles.html"],
    ["Segurança: princípios de design", "https://docs.aws.amazon.com/pt_br/wellarchitected/latest/framework/sec-design.html"],
    ["Confiabilidade: princípios de design", "https://docs.aws.amazon.com/pt_br/wellarchitected/latest/framework/rel-dp.html"],
    ["Eficiência de performance: princípios de design", "https://docs.aws.amazon.com/pt_br/wellarchitected/latest/framework/perf-dp.html"],
    ["Otimização de custos: princípios de design", "https://docs.aws.amazon.com/pt_br/wellarchitected/latest/framework/cost-dp.html"],
    ["Sustentabilidade: princípios de design", "https://docs.aws.amazon.com/pt_br/wellarchitected/latest/framework/sus-design-principles.html"],
  ],
};
