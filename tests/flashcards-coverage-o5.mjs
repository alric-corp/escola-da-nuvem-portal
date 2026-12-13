import assert from "node:assert/strict";
import { test } from "node:test";
import { buildFlashcards } from "../scripts/build-flashcards.mjs";
import services from "../frontend/data/aws-flashcards/services.js";
import concepts from "../frontend/data/aws-flashcards/concepts.js";
import depth from "../frontend/data/aws-flashcards/depth.js";
import coverage from "../frontend/data/aws-flashcards/coverage.js";

// O5 (#188): cartões complementares por fatia admitida. Cada fatia entra num PR próprio (3.2, depois 4.1, depois 4.3).
const admitted = ["3.2", "4.1", "4.3"];
const base = [...services, ...concepts, ...depth];
const before = buildFlashcards(base);
const deck = buildFlashcards([...base, ...coverage]);
const ids = new Set(coverage.map(([id]) => id));
const fresh = deck.cards.filter(({ id }) => ids.has(id));
const old = before.cards;

// Lacuna do texto oficial de cada tarefa → cartão que a fecha (guia CLF-C02 lido em 13/12/2026).
const gaps = {
  "3.2": {
    "alta disponibilidade com várias AZs, sem ponto único de falha em comum": "recall-subredes-mesma-az",
    "várias Regiões para recuperação de desastres e continuidade": "recall-desastre-regiao-inteira",
    "várias Regiões por exigência legal sobre os dados": "recall-residencia-de-dados",
    "benefícios dos pontos de presença": "recall-arquivos-pontos-de-presenca",
    "várias Regiões para baixa latência de usuários distantes": "recall-processamento-outra-regiao",
  },
  "4.1": {
    "Dedicated Hosts: licenças por soquete ou núcleo e visibilidade do servidor": "recall-licenca-por-nucleo-fisico",
    "Dedicated Instances: isolamento de hardware por conta": "recall-isolamento-sem-host",
    "flexibilidade das Reserved Instances": "concept-ri-regional-zonal",
    "Reserved Instances no AWS Organizations": "recall-desconto-entre-contas",
    "transferência de dados de entrada e de saída": "recall-saida-para-internet",
    "transferência de uma Região para outra": "recall-copia-entre-regioes",
    "transferência dentro da mesma Região": "concept-trafego-entre-zonas",
    "quando não usar Spot": "recall-spot-sem-interrupcao",
    "quando usar On-Demand": "recall-on-demand-teste-curto",
    "preços por opção e camada de armazenamento": "recall-cobrancas-standard-ia",
  },
  "4.3": {
    "AWS Knowledge Center e AWS re:Post": "recall-knowledge-center-erro-comum",
    "AWS Prescriptive Guidance": "concept-prescriptive-guidance",
    "papel da AWS Partner Network: ISVs e integradores": "concept-isv-e-parceiro-de-servicos",
    "benefícios de ser parceiro da AWS": "concept-beneficios-de-parceiro",
    "AWS Professional Services e solutions architects": "concept-professional-services-e-arquitetos",
    "AWS Health API": "recall-health-api-chamados",
    "serviços do AWS Marketplace para governança": "recall-catalogo-privado-marketplace",
    "documentação, whitepapers e blogs oficiais": "recall-documentacao-limite-atual",
  },
};

// O que a pergunta não pode trazer, para não entregar a resposta.
const clues = {
  "recall-subredes-mesma-az": /duas AZs|várias AZs|várias zonas|duas zonas|Disponibilidade/i,
  "recall-desastre-regiao-inteira": /outra Região|segunda Região|recuperação de desastres/i,
  "recall-residencia-de-dados": /Região/i,
  "recall-arquivos-pontos-de-presenca": /CloudFront|pontos? de presença|borda|cache/i,
  "recall-processamento-outra-regiao": /próxim|perto|outra Região|segunda Região/i,
  "recall-licenca-por-nucleo-fisico": /Dedicated|dedicad|\bhost\b/i,
  "recall-isolamento-sem-host": /Dedicated Instance/i,
  "concept-ri-regional-zonal": /desconto|capacidade reservada/i,
  "recall-desconto-entre-contas": /compartilh|consolidad/i,
  "recall-saida-para-internet": /transferência|saída|sai da/i,
  "recall-copia-entre-regioes": /origem|saída|destino não/i,
  "concept-trafego-entre-zonas": /dois sentidos|cobrad/i,
  "recall-spot-sem-interrupcao": /interrompida pela AWS|capacidade não utilizada/i,
  "recall-on-demand-teste-curto": /On-Demand|sob demanda/i,
  "recall-cobrancas-standard-ia": /recupera|duração|mínim/i,
  "recall-knowledge-center-erro-comum": /Knowledge|re:Post|artigo/i,
  "concept-prescriptive-guidance": /guias|padrões/i,
  "concept-isv-e-parceiro-de-servicos": /ISV|integrador|produtos/i,
  "concept-beneficios-de-parceiro": /curso|evento|programa/i,
  "concept-professional-services-e-arquitetos": /executa|orienta/i,
  "recall-health-api-chamados": /Health/i,
  "recall-catalogo-privado-marketplace": /catálogo|privado|Private/i,
  "recall-documentacao-limite-atual": /documenta|documentos/i,
};

const words = (text) => text.trim().split(/\s+/).length;
const stop = new Set("a o as os um uma de da do das dos e em no na nos nas que para por com se sem ao à é ser mais mesmo mesma qual quais como onde isso essa esse".split(" "));
const tokens = (text) => new Set(text.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
  .split(/[^a-z0-9]+/).filter((token) => token.length > 2 && !stop.has(token)));
const jaccard = (a, b) => {
  const [x, y] = [tokens(a), tokens(b)];
  const shared = [...x].filter((token) => y.has(token)).length;
  return shared / (x.size + y.size - shared);
};

test("O5 · os cartões novos montam o baralho com os atuais, sem trocar IDs, versões ou enunciados existentes", () => {
  assert.equal(deck.cards.length, before.cards.length + coverage.length);
  assert.equal(fresh.length, coverage.length);
  const previous = new Map(old.map((card) => [card.id, card]));
  for (const card of deck.cards.filter(({ id }) => !ids.has(id))) assert.deepEqual(card, previous.get(card.id), card.id);
  for (const card of fresh) {
    assert.ok(admitted.includes(card.task), `${card.id}: tarefa ${card.task} fora das fatias admitidas`);
    assert.equal(card.version, 1, card.id);
    assert.match(card.id, /^(concept|recall)-[a-z0-9-]+$/, card.id);
    assert.ok(!previous.has(card.id), `${card.id} já existe`);
  }
});

test("O5 · cada lacuna do guia tem um cartão, e cada cartão fecha uma lacuna registrada", () => {
  const expected = Object.entries(gaps).filter(([task]) => admitted.includes(task)).flatMap(([task, map]) => Object.values(map).map((id) => [id, task]));
  assert.deepEqual(fresh.map(({ id, task }) => [id, task]).sort(), expected.sort());
});

test("O5 · respostas com critério, curtas e sem repetir só o nome de um serviço", () => {
  const names = new Set(Object.values(deck.references).map(({ name }) => name.toLowerCase()));
  for (const card of fresh) {
    assert.ok(words(card.answer) <= 12, `${card.id}: ${words(card.answer)} palavras`);
    assert.ok(!names.has(card.answer.replace(/\.$/, "").toLowerCase()), `${card.id}: resposta só com o nome`);
    assert.ok(words(card.answer) > 4, `${card.id}: resposta sem critério`);
  }
});

test("O5 · perguntas não entregam a resposta nem repetem um cartão existente", () => {
  for (const card of fresh) {
    assert.ok(clues[card.id], `${card.id}: sem regra de pista`);
    assert.doesNotMatch(card.question, clues[card.id], card.id);
    for (const other of old) {
      const score = jaccard(card.question, other.question);
      assert.ok(score < 0.5, `${card.id} parecido com ${other.id} (${score.toFixed(2)})`);
    }
  }
});

test("O5 · siglas expandidas na primeira menção de cada cartão", () => {
  for (const card of fresh) {
    const text = [card.question, card.answer, card.explanation].join(" ");
    // A primeira menção precisa estar entre parênteses, logo após a forma por extenso: "(AZ)" ou "(Amazon S3)".
    const first = /\b(AZs?|RPO|RTO|VPC|EC2|S3|API|IAM|CDN|DNS|TAM)\b/.exec(text);
    if (first) assert.ok(text.lastIndexOf("(", first.index) > text.lastIndexOf(")", first.index), `${card.id}: ${first[1]} sem expansão antes`);
  }
});

test("O5 · fontes oficiais próprias e referências canônicas existentes", () => {
  for (const [id, , , , , , refs, url] of coverage) {
    assert.match(url, /^https:\/\/(docs\.)?aws\.amazon\.com\//, id);
    assert.ok(refs.some((ref) => ref.startsWith("f:")), `${id}: sem fundamento`);
    for (const ref of refs) assert.ok(deck.references[ref], `${id}: ${ref}`);
  }
  for (const card of fresh) assert.equal(card.sources[0].url, coverage.find(([id]) => id === card.id)[7], card.id);
});

test("O5 · conteúdo conceitual, sem comandos nem promessas sem fonte", () => {
  for (const card of fresh) {
    const text = [card.question, card.answer, card.explanation].join(" ");
    assert.doesNotMatch(text, /\baws (ec2|s3|s3api|cloudformation)\b|\s--[a-z]/, card.id);
    assert.doesNotMatch(text, /garant(e|ia|ido)|sempre disponível|nunca (falha|cai)|100%/i, card.id);
  }
});

test("O5 · 3.2 segue o parecer da Codex OP 5: borda delimitada ao caso, limites da proteção e da escolha da Região", () => {
  const card = (id) => fresh.find((entry) => entry.id === id);
  const latency = card("recall-processamento-outra-regiao");
  assert.match(latency.question, /aplicação processa consultando dados guardados numa Região distante/);
  assert.match(latency.explanation, /Neste caso, cada resposta depende de a aplicação consultar os dados/);
  assert.doesNotMatch(latency.explanation, /mas o processamento e os dados ficam na Região de origem/, "sem generalizar a borda");
  assert.match(card("recall-subredes-mesma-az").explanation, /desde que as dependências e o encaminhamento do tráfego também tolerem/);
  const residency = card("recall-residencia-de-dados");
  assert.match(residency.question, /onde a AWS tem infraestrutura disponível/);
  assert.match(residency.explanation, /as demais exigências da lei continuam com o cliente/);
});

test("O5 · 4.1 segue o parecer da Codex OP 5: On-Demand pela restrição de interrupção, sem confundir compromisso e tarifa", () => {
  const onDemand = fresh.find((entry) => entry.id === "recall-on-demand-teste-curto");
  assert.match(onDemand.question, /A AWS não pode interromper as instâncias para retomar capacidade/, "a restrição que exclui o Spot vem antes da revelação");
  // "compromisso" pede 280 px no título da resposta, que tem 260 px a 320 px com texto a 200%: o termo fica na explicação.
  assert.match(onDemand.answer, /sem prazo contratado/);
  assert.match(onDemand.explanation, /não há compromisso de prazo/);
  assert.doesNotMatch([onDemand.answer, onDemand.explanation].join(" "), /prazo mínimo|por segundo/, "sem misturar compromisso e unidade de cobrança");
});

test("O5 · 4.3 segue o parecer da Codex OP 5: a consulta direta distingue a AWS Health API do EventBridge", () => {
  const health = fresh.find((entry) => entry.id === "recall-health-api-chamados");
  assert.match(health.question, /consulte diretamente, por uma Application Programming Interface \(API\), o histórico de eventos/);
  assert.match(health.question, /em intervalos escolhidos/);
  assert.doesNotMatch(health.question, /levar ao sistema/, "sem o envio de eventos, que o EventBridge também atende");
  assert.match(health.explanation, /No Amazon EventBridge, uma regra detecta os eventos do AWS Health e aciona destinos/);
});
