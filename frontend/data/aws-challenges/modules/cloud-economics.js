import { challengeSummary } from "../catalog.js";

// Desafio CH-D1-01 (#139): benefícios e economia da nuvem, tarefas 1.1 (principal) e 1.4. Exercício conceitual: todos os valores são
// fictícios, em unidades didáticas, e nenhum é preço ou medida da AWS. O resumo vem do catálogo, registrado pelo integrador
// (id `clf-economia-da-nuvem`). Mecânica: "diagram" com grupos, e a resposta por lista de todo desafio. Sem `layout.kind` nem ícone novo.
// Fontes conferidas em 2026-12-12 (ver `references`).

// Resumo proposto para o catálogo (#138). O integrador o registra em catalog.js; depois disso `challengeSummary` assume.
// shortcut: duplicação temporária do resumo, remover com o registro no catálogo.
export const cloudEconomicsSummary = {
  id: "clf-economia-da-nuvem",
  version: 1,
  title: "Benefícios e economia da nuvem",
  task: "1.1",
  secondaryTasks: ["1.4"],
  domainId: "conceitos-da-nuvem",
  domain: "Conceitos da nuvem",
  description: "Escolha como uma loja virtual atende a demanda normal e os picos, ligue cada necessidade ao benefício da nuvem e descubra quando ela não sai mais barata.",
  icon: ["services", "auto-scaling"],
  related: ["s:ec2", "s:auto-scaling", "s:compute-optimizer", "s:license-manager", "s:migration-evaluator", "f:beneficios-da-nuvem", "f:elasticidade-e-resiliencia", "f:infraestrutura-global", "f:cobranca-e-custos", "c:computacao-elastica", "c:escala-elasticidade-e-agilidade"],
};

// Números do exercício (UC = unidade de capacidade, UD = unidade didática de custo). Exportados para o teste conferir as contas.
export const economics = {
  months: { normal: 9, campaign: 2, peak: 1 },
  demand: { normal: 10, campaign: 30, peak: 60 },
  fixedCapacity: 60,
  fixedCostPerUcMonth: 1,
  elasticCostPerUcMonth: 1.5,
  steady: { demand: 10, ownedCostPerUcMonth: 0.6, cloudCostPerUcMonth: 1.5 },
};
const { months, demand, fixedCapacity } = economics;
const ucMonths = months.normal * demand.normal + months.campaign * demand.campaign + months.peak * demand.peak; // 210
const pct = (part, whole) => `${Math.round((part / whole) * 100)}%`;
// Barra de texto: cada quadrado vale 5 UC. ■ é demanda e □ é capacidade ociosa. Não substitui os números.
const bar = (used) => `${"■".repeat(used / 5)}${"□".repeat((fixedCapacity - used) / 5)}`;
const period = (title, used) => ({
  title: `${title}: demanda de ${used} UC`,
  description: `Capacidade fixa de ${fixedCapacity} UC: ${fixedCapacity - used} UC ociosas (${pct(fixedCapacity - used, fixedCapacity)}). Capacidade ajustável ideal: 0 UC ociosas. ${bar(used)}`,
});

const requirements = {
  R1: { label: "Atender o pico", text: "Atender o pico de 60 UC sem recusar pedidos." },
  R2: { label: "Sem ociosidade", text: "Não manter capacidade ociosa nos meses normais: a capacidade acompanha a demanda." },
  R3: { label: "Subir e voltar", text: "Na campanha a capacidade aumenta sozinha e, depois dela, volta ao tamanho normal." },
  R4: { label: "Crescer sem refazer", text: "Em três anos a loja pode ter dez vezes mais clientes: a arquitetura cresce adicionando recursos, sem ser refeita." },
  R5: { label: "Continuar na falha", text: "Se uma Zona de Disponibilidade falhar, a loja continua vendendo." },
  R6: { label: "Perto do cliente", text: "Clientes de outro continente têm menor latência, sem a loja montar um data center lá." },
  R7: { label: "Ambiente em minutos", text: "A equipe cria um ambiente de testes em minutos, sem esperar compra e instalação de servidores." },
  R8: { label: "Preço por unidade", text: "O preço por unidade cai porque a AWS soma o uso de muitos clientes, o que a loja sozinha não consegue." },
  R9: { label: "Tamanho pelo uso", text: "O tipo e o tamanho do servidor passam a seguir o uso medido, sem sobra." },
  R10: { label: "Menos trabalho manual", text: "As tarefas repetidas deixam de ser manuais e ficam repetíveis, com menos erros." },
  R11: { label: "Licença no preço", text: "A licença do software já está paga dentro do preço do serviço." },
  R12: { label: "Reaproveitar licença", text: "A empresa reaproveita licenças que já comprou, quando os termos do fornecedor permitem." },
  R13: { label: "Investimento antecipado", text: "O gasto é um investimento antecipado em ativos, feito antes de saber o uso." },
  R14: { label: "Gasto por uso", text: "A cobrança pelas horas das instâncias acompanha o uso e, no exemplo, deixa de existir quando elas são desligadas." },
  R15: { label: "Não varia com o uso", text: "O valor é combinado por prazo e não varia com o uso, mesmo estando na nuvem." },
  R16: { label: "Custo total", text: "A decisão se baseia no custo total estimado, não na suposição de que a nuvem é sempre mais barata." },
  R17: { label: "Outro benefício", text: "Só migra se aceitar que a nuvem sob demanda não reduz o custo desta carga e houver outro benefício declarado." },
};

const card = (id, name, icon, def) => ({ id, name, icon, def });
const capacity = [
  card("fixa-pico", "Servidores próprios para o pico (60 UC)", ["resources", "data-center"]),
  card("ec2-fixo", "60 instâncias EC2 ligadas o ano todo", ["services", "ec2"]),
  card("auto-dinamico", "EC2 Auto Scaling com política dinâmica", ["services", "auto-scaling"]),
  card("auto-agendado", "Auto Scaling com escala agendada para as campanhas e política dinâmica", ["groups", "auto-scaling"]),
];
const benefits = [
  card("elasticidade", "Elasticidade", ["services", "auto-scaling"], "Elasticidade é aumentar e reduzir os recursos conforme a demanda muda, pagando só pelo que está em uso."),
  card("escalabilidade", "Escalabilidade", ["categories", "compute"], "Escalabilidade é atender mais carga adicionando recursos à arquitetura, sem refazê-la. Sozinha, não diz que a capacidade volta a diminuir."),
  card("alta-disponibilidade", "Alta disponibilidade", ["resources", "rds-multi-az"], "Alta disponibilidade mantém o serviço no ar durante falhas, com componentes redundantes, por exemplo em mais de uma Zona de Disponibilidade."),
  card("alcance-global", "Alcance global", ["groups", "region"], "Alcance global é implantar a aplicação em Regiões do mundo, perto dos clientes, em poucos minutos."),
  card("agilidade", "Agilidade", ["services", "cloudformation"], "Agilidade é obter recursos em minutos, e não em semanas, e experimentar mais rápido com menos custo."),
  card("economias-de-escala", "Economias de escala", ["categories", "financial"], "Economias de escala são preços menores por unidade, porque a AWS agrega o uso de muitos clientes."),
];
const practices = [
  card("dimensionamento", "Dimensionamento correto", ["services", "compute-optimizer"], "Dimensionamento correto é ajustar tipo, tamanho e quantidade dos recursos ao uso medido, sem sobra e sem falta."),
  card("automacao", "Automação", ["services", "systems-manager"], "Automação é executar tarefas repetidas por scripts, modelos e agendamentos, em vez de à mão."),
  card("licenca-incluida", "Licença incluída", ["services", "license-manager"], "Licença incluída é o modelo em que o preço do serviço já paga o software e a AWS cuida do licenciamento."),
  card("byol", "BYOL (traga sua própria licença)", ["resources", "document"], "BYOL reaproveita licenças já compradas, quando os termos do fornecedor permitem. O custo da licença sai do preço do serviço e a empresa gerencia as licenças."),
  card("capex", "CapEx (investimento antecipado)", ["resources", "data-center"], "CapEx é o investimento antecipado em ativos, como servidores e data center, feito antes de saber o uso."),
  card("opex", "Despesa operacional variável neste cenário", ["services", "budgets"], "Despesa operacional é o gasto de operar o negócio, em vez de comprar ativos duradouros. Pode ser variável, quando acompanha o consumo, ou fixa, como uma assinatura mensal. Neste cenário, a cobrança por hora de instância é uma despesa operacional variável (OpEx variável)."),
  card("comprometido", "Gasto fixo comprometido", ["categories", "financial"], "Gasto fixo comprometido é um valor combinado por prazo que não varia com o uso, mesmo na nuvem. Descreve o comportamento do custo, e não a sua classificação contábil."),
];
const decisions = [
  card("manter-e-estimar", "Manter nos servidores próprios e estimar o custo total", ["services", "migration-evaluator"]),
  card("migrar-pelo-beneficio", "Migrar por benefício não financeiro, depois de estimar o custo total", ["categories", "migration"]),
  card("migrar-sem-comparar", "Migrar já, por presumir que a nuvem sai mais barata", ["services", "ec2"]),
];
const options = [...capacity, ...benefits, ...practices, ...decisions].map(({ def, ...option }) => option);
const definitions = Object.fromEntries([...benefits, ...practices].map(({ id, def }) => [id, def]));

// Explicações da posição de capacidade e da decisão: cada opção tem a sua.
const bespoke = {
  capacidade: {
    "fixa-pico": { fails: ["R2"], text: `servidores próprios para 60 UC atendem o pico, mas ficam pagos e parados nos meses normais: 50 de 60 UC ociosas (83%). Na média do ano a loja usa 17,5 de 60 UC (${pct(17.5, 60)}). Capacidade comprada para o pico é custo fixo, usada ou não.` },
    "ec2-fixo": { fails: ["R2"], text: "levar os servidores para a nuvem sem ajustar a capacidade mantém a ociosidade: 60 instâncias ligadas o ano todo pagam as mesmas 50 UC sem uso nos meses normais. O benefício vem de usar a elasticidade, não só de mudar de lugar." },
    "auto-dinamico": { fails: [], text: "o Auto Scaling adiciona instâncias quando a demanda sobe e remove quando cai, entre um mínimo e um máximo definidos (aqui, de 10 a 60 UC). A loja atende o pico e paga o que usa. Exige definir limites e políticas e testar o tempo de reação." },
    "auto-agendado": { fails: [], text: "alternativa válida, menos óbvia. As campanhas são conhecidas com antecedência, então a escala agendada sobe a capacidade antes do pico e a política dinâmica cobre o que não foi previsto. Combinar as duas reduz o risco de a capacidade chegar atrasada." },
  },
  decisao: {
    "manter-e-estimar": { fails: [], text: "com demanda plana e servidores próprios já pagos e bem utilizados, a elasticidade não traz ganho: neste exemplo a nuvem sob demanda custa 180 UD por ano contra 72 UD. A decisão correta compara o custo total com dados reais, por exemplo no AWS Pricing Calculator e no AWS Migration Evaluator, em vez de presumir economia." },
    "migrar-pelo-beneficio": { fails: [], text: "alternativa válida. Se a empresa valoriza outros benefícios, como alta disponibilidade ou menos operação, pode migrar mesmo com custo maior, desde que estime o custo total e aceite a diferença de forma explícita. Economia não é garantida." },
    "migrar-sem-comparar": { fails: ["R16", "R17"], text: "presume que a nuvem é sempre mais barata. Nesta carga, sem picos e com hardware já pago e bem utilizado, a nuvem sob demanda sai mais cara no exemplo (180 UD contra 72 UD). A economia depende de uso, preço, compromissos, migração e operação, e precisa ser estimada." },
  },
};

// Posições de associação: `asks` diz o que a posição pede, `fit` justifica a opção certa e `contrast` trata confusões comuns.
const matching = [
  { id: "elasticidade", role: "benefits", req: "R3", answer: "elasticidade", title: "Capacidade que sobe e volta sozinha",
    description: "Na campanha de fim de ano, a loja precisa de mais capacidade e, terminada a campanha, não quer continuar pagando por ela.",
    asks: "ajustar a capacidade para cima e para baixo conforme a demanda",
    fit: "É o que a necessidade descreve: a capacidade acompanha a demanda nos dois sentidos, e a loja deixa de pagar quando ela cai.",
    contrast: {
      escalabilidade: "A necessidade inclui voltar ao tamanho normal. Escalabilidade trata de crescer, e sozinha não garante que a capacidade diminua.",
      "alta-disponibilidade": "Disponibilidade trata de falhas, não de acompanhar a demanda. Uma frota grande, ligada o ano todo, pode ser disponível e ociosa.",
    } },
  { id: "escalabilidade", role: "benefits", req: "R4", answer: "escalabilidade", title: "Crescimento de longo prazo",
    description: "A diretoria planeja multiplicar por dez o número de clientes nos próximos anos.",
    asks: "crescer de forma sustentada, adicionando recursos, sem refazer a arquitetura",
    fit: "É o que a necessidade descreve: a arquitetura aceita mais carga com mais recursos, sem ser trocada.",
    contrast: {
      elasticidade: "A necessidade é crescer de forma sustentada, e não oscilar com a demanda do dia a dia. Elasticidade seria a resposta se a capacidade tivesse de voltar a diminuir.",
      "alta-disponibilidade": "Ter mais clientes não é uma falha de componente. Disponibilidade trata de continuar funcionando quando algo falha.",
    } },
  { id: "disponibilidade", role: "benefits", req: "R5", answer: "alta-disponibilidade", title: "Continuar vendendo se uma zona falhar",
    description: "A aplicação roda em instâncias em duas Zonas de Disponibilidade da mesma Região, atrás de um balanceador de carga, e o banco mantém uma cópia de espera em outra zona.",
    asks: "manter a loja no ar quando um componente ou uma zona falha",
    fit: "É o que a necessidade descreve: a aplicação e o banco têm cópias em zonas diferentes, então a falha de uma zona não para o serviço, desde que a zona restante tenha capacidade para a carga. É a redundância entre Zonas de Disponibilidade, e não apenas componentes espalhados por zonas.",
    contrast: {
      elasticidade: "Adicionar instâncias conforme a demanda não protege contra a perda de uma zona se todas elas estiverem nessa zona.",
      escalabilidade: "Crescer não evita a parada quando a zona onde tudo roda falha. É preciso redundância entre zonas.",
    } },
  { id: "alcance", role: "benefits", req: "R6", answer: "alcance-global", title: "Clientes em outro continente",
    description: "A loja começa a vender para Portugal e quer baixa latência lá, sem montar um data center.",
    asks: "implantar a aplicação perto de clientes de outras regiões do mundo",
    fit: "É o que a necessidade descreve: a infraestrutura global permite implantar em uma Região próxima aos clientes em minutos.",
    contrast: {
      "alta-disponibilidade": "Disponibilidade trata de falhas. A necessidade é a distância entre cliente e aplicação.",
    } },
  { id: "agilidade", role: "benefits", req: "R7", answer: "agilidade", title: "Ambiente de testes em minutos",
    description: "A equipe quer testar uma ideia nova hoje, e não depois de semanas de compra de servidores.",
    asks: "obter recursos em minutos para experimentar mais rápido",
    fit: "É o que a necessidade descreve: o recurso está a um clique, e o custo e o tempo de experimentar caem.",
    contrast: {
      elasticidade: "Elasticidade ajusta a capacidade à demanda. A necessidade é a rapidez de criar o ambiente.",
    } },
  { id: "escala-preco", role: "benefits", req: "R8", answer: "economias-de-escala", title: "Preço por unidade menor",
    description: "O preço por hora de uma instância é menor do que o custo por unidade que a loja teria comprando e operando sozinha.",
    asks: "um preço por unidade menor, porque a AWS soma o uso de muitos clientes",
    fit: "É o que a necessidade descreve: a AWS agrega a demanda de muitos clientes, e isso permite preços por unidade menores.",
    contrast: {
      elasticidade: "Elasticidade reduz a capacidade parada da loja. Não explica por que o preço por unidade é menor.",
    } },
  { id: "dimensionamento", role: "practices", req: "R9", answer: "dimensionamento", title: "Servidor de relatórios com folga",
    description: "Há três meses, o servidor de relatórios usa em média 8% da CPU e da memória contratadas.",
    asks: "ajustar o tipo e o tamanho do recurso ao uso medido",
    fit: "É o que a necessidade descreve: medir o uso e trocar por um tipo menor, em vez de pagar por folga.",
    contrast: {
      automacao: "Automação executa tarefas repetidas sem trabalho manual. Ela não decide qual tamanho de servidor o uso medido justifica.",
    } },
  { id: "automacao", role: "practices", req: "R10", answer: "automacao", title: "Ambientes ligados e configurados à mão",
    description: "Toda semana, duas pessoas ligam, configuram e desligam ambientes de teste, e às vezes esquecem um passo.",
    asks: "tornar as tarefas repetidas repetíveis e sem passos manuais",
    fit: "É o que a necessidade descreve: scripts, modelos e agendamentos repetem os passos do mesmo jeito e liberam as pessoas.",
    contrast: {
      dimensionamento: "Dimensionamento ajusta o tamanho do recurso. O problema aqui é o trabalho manual e repetido.",
    } },
  { id: "licenca-incluida", role: "practices", req: "R11", answer: "licenca-incluida", title: "Banco sem licença prévia",
    description: "A empresa vai criar um banco de dados que exige licença paga, não tem nenhuma licença e não quer gerenciá-las.",
    asks: "pagar a licença dentro do preço do serviço, sem gerenciar licenças",
    fit: "É o que a necessidade descreve: o preço do serviço inclui o software, e a empresa não precisa comprar nem controlar licenças.",
    contrast: {
      byol: "BYOL exige licenças que a empresa já tem e que ela mesma gerencia. Aqui não há licença prévia.",
    } },
  { id: "byol", role: "practices", req: "R12", answer: "byol", title: "Licenças já compradas",
    description: "A empresa tem licenças de banco de dados pagas, e os termos do fornecedor permitem usá-las na AWS.",
    asks: "reaproveitar licenças já compradas, quando os termos permitem",
    fit: "É o que a necessidade descreve: a empresa traz as licenças, e o custo delas não entra no preço do serviço, mas ela passa a gerenciá-las.",
    contrast: {
      "licenca-incluida": "Com licença incluída, a empresa pagaria de novo uma licença que já possui.",
    } },
  { id: "capex", role: "practices", req: "R13", answer: "capex", title: "Servidores e data center próprios",
    description: "Para a loja funcionar no pico, a empresa compra 60 servidores e monta uma sala própria antes de saber a demanda real.",
    asks: "um investimento antecipado em ativos, feito antes do uso",
    fit: "É o que a necessidade descreve: a empresa paga os ativos antes de usá-los, e o gasto não diminui se o uso for menor que o previsto.",
    contrast: {
      opex: "A despesa operacional variável acompanha o consumo. Servidores comprados antes do uso são um investimento antecipado em ativos.",
    } },
  { id: "opex", role: "practices", req: "R14", answer: "opex", title: "Instâncias pagas por hora de uso",
    description: "O Auto Scaling liga instâncias nas campanhas e as desliga depois. A loja paga só pelas horas em que elas ficam ligadas.",
    asks: "uma cobrança que acompanha o uso das instâncias",
    fit: "É o que a necessidade descreve: a cobrança pelas horas das instâncias acompanha o uso e, no exemplo, deixa de existir quando elas são desligadas. Aqui é uma despesa operacional variável. Existem também despesas operacionais fixas, como uma assinatura mensal: operacional descreve a natureza do gasto, e fixo ou variável descreve como ele se comporta.",
    contrast: {
      capex: "CapEx é um investimento em ativos feito antes do uso: o valor já foi gasto, mesmo que o uso seja menor que o previsto.",
      comprometido: "Um valor combinado por prazo não acompanha o uso. Aqui a cobrança pelas horas das instâncias deixa de existir quando elas são desligadas.",
    } },
  { id: "comprometido", role: "practices", req: "R15", answer: "comprometido", title: "Compromisso de três anos pago antecipadamente",
    description: "Para uma carga estável, a empresa fecha na nuvem um compromisso de três anos e paga tudo antes (valor fictício).",
    asks: "reconhecer um gasto que está na nuvem, mas não varia com o uso",
    fit: "É o que a necessidade descreve. Estar na nuvem não torna todo gasto variável: o valor é fixo pelo prazo, usado ou não. Isso descreve o comportamento do custo. A classificação contábil (por exemplo, despesa operacional, ativo ou pagamento antecipado) depende da política da empresa e das regras contábeis, e não se deduz de o valor ser fixo ou pago antes.",
    contrast: {
      opex: "A despesa operacional variável acompanha o consumo. Este valor foi combinado por prazo e não varia com o uso, então não é variável. Estar na nuvem não torna todo gasto variável. Isso não decide a classificação contábil do compromisso.",
      capex: "CapEx, como definido aqui, é a compra de ativos próprios. Se este compromisso é ou não um ativo depende da política contábil da empresa, e não de ele ser fixo ou pago antes. O que o exercício pede é reconhecer que o valor não varia com o uso.",
    } },
];

const slotFor = (spec) => ({
  id: spec.id, title: spec.title, description: spec.description, requirements: spec.requirements,
  wrongRole: spec.wrongRole,
  assessments: Object.fromEntries(spec.pool.map((option) => [option.id, spec.assess(option)])),
});

const matchingSlot = (spec) => {
  const pool = spec.role === "benefits" ? benefits : practices;
  return slotFor({
    id: spec.id, title: spec.title, description: spec.description, requirements: [spec.req], pool,
    wrongRole: `Esta posição pede ${spec.role === "benefits" ? "um benefício da nuvem" : "uma prática ou um tipo de gasto"}. Escolha entre essas cartas.`,
    assess: (option) => option.id === spec.answer ?
      { fails: [], explanation: `Atende: ${definitions[option.id]} ${spec.fit}` } :
      { fails: [spec.req], explanation: `Não atende: ${definitions[option.id]} ${spec.contrast[option.id] ?? `Esta posição pede ${spec.asks}.`}` },
  });
};
const bespokeSlot = (key, spec) => slotFor({
  ...spec, pool: spec.cards,
  assess: (option) => ({ fails: bespoke[key][option.id].fails, explanation: `${bespoke[key][option.id].fails.length ? "Não atende" : "Atende"}: ${bespoke[key][option.id].text}` }),
});

const slots = [
  bespokeSlot("capacidade", {
    id: "capacidade", title: "Capacidade para a demanda normal e os picos", requirements: ["R1", "R2"], cards: capacity,
    description: "A loja usa 10 UC na maior parte do ano, 30 UC em duas campanhas e 60 UC no pico. Escolha como atender a demanda sem pagar por capacidade parada.",
    wrongRole: "Esta posição pede uma forma de atender a demanda da loja. Escolha entre as cartas de capacidade.",
  }),
  ...matching.filter(({ role }) => role === "benefits").map(matchingSlot),
  ...matching.filter(({ role }) => role === "practices").map(matchingSlot),
  bespokeSlot("decisao", {
    id: "decisao", title: "Carga estável: migrar ou manter?", requirements: ["R16", "R17"], cards: decisions,
    description: "A folha de pagamento interna usa 10 UC o ano todo, sem picos, em servidores próprios já pagos e bem utilizados. Custo restante do exemplo: 72 UD por ano. Na nuvem sob demanda: 180 UD por ano. Valores fictícios.",
    wrongRole: "Esta posição pede uma decisão sobre a carga estável. Escolha entre as cartas de decisão.",
  }),
];

const periodStep = (spec) => ({ ...spec });
const group = (title, description, branches) => ({ title, description, branches });
const ids = (list) => slots.filter(({ id }) => list.includes(id)).map(({ id }) => ({ slot: id }));
const benefitIds = ids(["elasticidade", "escalabilidade", "disponibilidade", "alcance", "agilidade", "escala-preco"]);
const practiceIds = ids(["dimensionamento", "automacao", "licenca-incluida", "byol", "capex", "opex", "comprometido"]);

const average = ucMonths / 12; // 17,5
const fixedAnnual = fixedCapacity * 12 * economics.fixedCostPerUcMonth; // 720
const elasticAnnual = ucMonths * economics.elasticCostPerUcMonth; // 315
const steadyOwned = economics.steady.demand * 12 * economics.steady.ownedCostPerUcMonth; // 72
const steadyCloud = economics.steady.demand * 12 * economics.steady.cloudCostPerUcMonth; // 180

export const cloudEconomics = {
  ...(challengeSummary("clf-economia-da-nuvem") ?? cloudEconomicsSummary),
  factsCheckedAt: "2026-12-12",
  taskDescription: "Definir os benefícios da nuvem AWS e compreender os conceitos dos aspectos econômicos da nuvem",
  scenario: "A Loja Nascente, fictícia, vende pela internet e tem demanda diferente ao longo do ano: meses tranquilos, duas campanhas e um pico de fim de ano. Hoje ela compra servidores para o pico. Escolha como atender a demanda normal e os picos, ligue cada necessidade ao benefício ou à prática da nuvem que a explica e decida o que fazer com uma carga estável, em que a nuvem pode não ser mais barata. Os números são exemplos e não são preços da AWS.",
  assumptions: [
    ["Valores fictícios", "UC é a unidade de capacidade (um servidor médio fictício) e UD é a unidade didática de custo. Nenhum número deste desafio é preço, medida ou desconto da AWS. Preços reais variam por serviço, Região e uso."],
    ["Demanda da loja em 12 meses", `${months.normal} meses normais com ${demand.normal} UC, ${months.campaign} meses de campanha com ${demand.campaign} UC e ${months.peak} mês de pico com ${demand.peak} UC. Média de 17,5 UC por mês.`],
    ["Custo da loja", `Servidores próprios: ${economics.fixedCostPerUcMonth} UD por UC por mês, pago também quando a capacidade está parada. Capacidade ajustável na nuvem: ${economics.elasticCostPerUcMonth.toString().replace(".", ",")} UD por UC por mês, só pelas UC em uso. Resultado no ano: ${fixedAnnual} UD com capacidade fixa de 60 UC e ${elasticAnnual} UD com capacidade ajustável. Aqui a capacidade ajustável custa menos porque a média de uso (${pct(average, fixedCapacity)} da capacidade) é baixa.`],
    ["Carga estável", `A folha de pagamento interna usa ${economics.steady.demand} UC o ano todo, sem picos, em servidores próprios já pagos. Restam energia, espaço e operação: ${economics.steady.ownedCostPerUcMonth.toString().replace(".", ",")} UD por UC por mês, ${steadyOwned} UD por ano. Na nuvem sob demanda, ${economics.steady.cloudCostPerUcMonth.toString().replace(".", ",")} UD por UC por mês, ${steadyCloud} UD por ano.`],
    ["Hipótese idealizada", "Nos quadros, a capacidade ajustável acompanha a demanda sem sobra (0 UC ociosas). Na prática há mínimos configurados, tempo de reação da política e margem de segurança, que ficam fora das contas."],
    ["Fora das contas", "Migração, treinamento, impostos, descontos por compromisso, transferência de dados e valor de benefícios que não são financeiros, como disponibilidade e agilidade. Numa decisão real, estime o custo total com dados reais."],
    ["Escopo", "Simulação conceitual do CLF-C02. Não é recomendação de compra, de migração nem de arquitetura. Use uma carta por posição."],
  ],
  assumptionNote: "Associe cada necessidade a uma carta. Depois de validar, cada requisito mostra por que a escolha atende ou não. Há mais de uma resposta válida em duas posições.",
  factTable: {
    title: "Capacidade fixa e capacidade ajustável, mês a mês",
    caption: "Demanda, capacidade comprada e capacidade ociosa da Loja Nascente em UC (valores fictícios)",
    columns: ["Período", "Demanda (UC)", "Capacidade fixa (UC)", "Ociosa na fixa (UC)", "Ociosa na ajustável, caso ideal (UC)"],
    rows: [
      [`Meses normais (${months.normal})`, `${demand.normal}`, `${fixedCapacity}`, `${fixedCapacity - demand.normal} (${pct(fixedCapacity - demand.normal, fixedCapacity)})`, "0"],
      [`Campanhas (${months.campaign})`, `${demand.campaign}`, `${fixedCapacity}`, `${fixedCapacity - demand.campaign} (${pct(fixedCapacity - demand.campaign, fixedCapacity)})`, "0"],
      [`Pico (${months.peak})`, `${demand.peak}`, `${fixedCapacity}`, "0 (0%)", "0"],
      ["Média do ano", "17,5", `${fixedCapacity}`, `42,5 (${pct(42.5, fixedCapacity)})`, "0"],
    ],
    note: `Custo fictício do ano: ${fixedAnnual} UD com capacidade fixa de 60 UC e ${elasticAnnual} UD com capacidade ajustável. Na carga estável de 10 UC, ${steadyOwned} UD nos servidores já pagos e ${steadyCloud} UD na nuvem sob demanda. Capacidade ajustável não é sinônimo de economia: o ganho aparece quando a demanda varia.`,
  },
  layout: {
    kind: "diagram", pieceUse: "single", title: "Monte a decisão da Loja Nascente", diagramLabel: "Da demanda do ano às decisões de capacidade, benefícios, custos e carga estável", paletteTitle: "Cartas de decisão, benefício, prática e custo",
    paletteOrder: [
      "opex", "ec2-fixo", "agilidade", "byol", "migrar-sem-comparar", "escalabilidade", "auto-agendado", "comprometido", "alcance-global", "dimensionamento",
      "fixa-pico", "alta-disponibilidade", "licenca-incluida", "manter-e-estimar", "elasticidade", "capex", "economias-de-escala", "automacao", "auto-dinamico", "migrar-pelo-beneficio",
    ],
    steps: [
      group("1. Demanda do ano e capacidade", "Cada ■ vale 5 UC de demanda e cada □, 5 UC de capacidade fixa sem uso. Capacidade fixa: 60 UC.", [
        periodStep(period(`Meses normais (${months.normal})`, demand.normal)),
        periodStep(period(`Campanhas (${months.campaign})`, demand.campaign)),
        periodStep(period(`Pico (${months.peak})`, demand.peak)),
        ...ids(["capacidade"]),
      ]),
      group("2. Necessidades e benefícios da nuvem", "Elasticidade, escalabilidade e disponibilidade respondem a perguntas diferentes: a capacidade acompanha a demanda? A arquitetura cresce? O serviço resiste a falhas?", benefitIds),
      group("3. Práticas, licenças e tipos de gasto", "Dimensionamento, automação, licenciamento e o comportamento do gasto (fixo, antecipado ou por uso).", practiceIds),
      group("4. Quando a nuvem não sai mais barata", "Carga com demanda plana, hardware já pago e bem utilizado. Compare o custo total antes de decidir.", ids(["decisao"])),
    ],
  },
  options,
  slots,
  requirements,
  hints: [
    "Pergunte, para cada necessidade: a capacidade acompanha a demanda (elasticidade), a arquitetura cresce adicionando recursos (escalabilidade) ou o serviço resiste a uma falha (alta disponibilidade)?",
    "Capacidade comprada para o pico fica parada nos meses normais. Mudar de lugar não resolve isso se a capacidade continuar fixa.",
    "Na carga estável, compare o custo total antes de decidir. Nuvem não é automaticamente mais barata, e outros benefícios podem justificar a migração.",
    "Estar na nuvem não torna todo gasto variável: um compromisso por prazo é fixo pelo prazo.",
  ],
  explanations: [
    ["Elasticidade, escalabilidade e disponibilidade", "Elasticidade ajusta a capacidade para cima e para baixo conforme a demanda. Escalabilidade é a capacidade de crescer adicionando recursos sem refazer a arquitetura. Alta disponibilidade mantém o serviço no ar durante falhas, com redundância entre Zonas de Disponibilidade. Uma não implica as outras: uma frota que escala, mas roda numa só zona, não é altamente disponível."],
    ["Por que a capacidade do pico fica ociosa", `Comprar para o pico significa pagar o ano todo por 60 UC. Na média, a loja usa 17,5 UC (${pct(average, fixedCapacity)}) e deixa 42,5 UC (${pct(42.5, fixedCapacity)}) paradas. Com capacidade ajustável no caso ideal do quadro, a loja paga pelas UC em uso, mas depende de definir limites, políticas e tempo de reação.`],
    ["A nuvem não é automaticamente mais barata", `Na carga estável, sem picos e com hardware já pago, a nuvem sob demanda custa ${steadyCloud} UD contra ${steadyOwned} UD no exemplo. A economia depende da variação da demanda, da utilização, do modelo de preço e da operação. Migração pode ser justificada por disponibilidade, agilidade ou alcance global, mas então o benefício deve ser declarado e o custo, estimado.`],
    ["Custo fixo, CapEx e OpEx", "Trocar custo fixo por custo variável é um benefício da nuvem, mas nem todo gasto na nuvem é variável: um compromisso por prazo é fixo pelo prazo. CapEx é o investimento em ativos duradouros. Despesa operacional (OpEx) é o gasto de operar o negócio, e pode ser variável, como as horas de instância, ou fixa, como uma assinatura. Fixo ou variável descreve o comportamento do custo; CapEx ou OpEx descreve a natureza do gasto. Uma coisa não decide a outra: um valor fixo ou pago antes não é, por isso, CapEx. A classificação contábil depende da política de cada empresa."],
    ["Licença incluída e BYOL", "Com licença incluída, o preço do serviço paga o software e a AWS cuida do licenciamento. Com BYOL, a empresa reaproveita licenças que já comprou, se os termos do fornecedor permitirem, deixa de pagar a licença no preço do serviço e passa a gerenciá-las."],
    ["Dimensionamento correto e automação", "Dimensionamento correto ajusta o recurso ao uso medido, e ferramentas como o AWS Compute Optimizer recomendam tamanhos. Automação reduz o trabalho manual e os erros, e ajuda a manter o ambiente ajustado ao longo do tempo."],
    ["Economias de escala", "A AWS soma o uso de muitos clientes e consegue preços por unidade menores do que uma empresa conseguiria sozinha. Isso reduz o preço da unidade, mas não elimina a ociosidade de capacidade que a empresa mantém parada."],
  ],
  references: [
    ["Guia CLF-C02 · domínio 1 (tarefas 1.1 e 1.4)", "https://docs.aws.amazon.com/pt_br/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain1.html"],
    ["Seis vantagens da computação em nuvem", "https://docs.aws.amazon.com/whitepapers/latest/aws-overview/six-advantages-of-cloud-computing.html"],
    ["O que é computação em nuvem", "https://aws.amazon.com/what-is-cloud-computing/"],
    ["O que é o Amazon EC2 Auto Scaling", "https://docs.aws.amazon.com/autoscaling/ec2/userguide/what-is-amazon-ec2-auto-scaling.html"],
    ["O que é alta disponibilidade", "https://aws.amazon.com/what-is/high-availability/"],
    ["Limites de isolamento: Zonas de Disponibilidade", "https://docs.aws.amazon.com/whitepapers/latest/aws-fault-isolation-boundaries/availability-zones.html"],
    ["Infraestrutura global da AWS", "https://docs.aws.amazon.com/whitepapers/latest/aws-overview/global-infrastructure.html"],
    ["Centro de Economia da Nuvem", "https://aws.amazon.com/economics/"],
    ["Pilar de otimização de custos", "https://docs.aws.amazon.com/wellarchitected/latest/framework/cost-optimization.html"],
    ["O que é o AWS Compute Optimizer", "https://docs.aws.amazon.com/compute-optimizer/latest/ug/what-is-compute-optimizer.html"],
    ["Perguntas frequentes sobre Microsoft na AWS (licenciamento e BYOL)", "https://aws.amazon.com/windows/faq/"],
    ["Perguntas frequentes do Amazon RDS para SQL Server (licença incluída)", "https://aws.amazon.com/rds/sqlserver/faqs/"],
    ["AWS Migration Evaluator", "https://aws.amazon.com/migration-evaluator/"],
    ["O que é o AWS Pricing Calculator", "https://docs.aws.amazon.com/pricing-calculator/latest/userguide/what-is-pricing-calculator.html"],
  ],
};
