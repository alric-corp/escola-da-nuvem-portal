import assert from "node:assert/strict";
import { test } from "node:test";

// A página lê `location` ao montar links; o teste só renderiza HTML.
globalThis.location ??= new URL("http://localhost/");
const { attentionPanel } = await import("../frontend/pages/study-journey.js");

const certification = { id: "clf-c02" };
const levels = [{ id: "hard", title: "Difícil" }];
const base = { period: { days: 30, from: 0, until: 1 }, filters: { mode: "all", difficulty: "all", type: "all" },
  history: { source: "local", status: "ready" }, indexStatus: "ready", totals: null, topics: [] };
const render = (analytics, options = {}) => attentionPanel({ ...base, ...analytics },
  { certification, levels, filters: { mode: "all", difficulty: "all", type: "all", days: 0 }, reviewAvailable: false, ...options });
const text = (html) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const totals = (values) => ({ attempts: 1, answered: 0, errors: 0, correct: 0, incomplete: 0, unmapped: 0, unscorableAttempts: 0,
  conflictingAttempts: 0, ...values });
const topic = (key, answered, errors, extra = {}) => ({
  key, title: `Tema ${key}`, label: "Fundamento", path: `clf-c02/fundamentos/${key.slice(2)}`, answered, errors, errorRate: errors / answered,
  status: "attention", rank: 1, open: { questions: 1, attempts: 1, recurring: false, latestErrorAt: Date.UTC(2026, 11, 9, 15) },
  improvement: { sameQuestion: 0, resolved: 0, otherQuestion: 0 }, ...extra,
});

test("#105: cada estado do contrato tem mensagem própria e indisponibilidade nunca aparece como taxa", () => {
  const states = ["loading", "index-loading", "unavailable", "index-unavailable", "no-history", "no-evaluable-answers",
    "no-mapping", "no-mapped-errors", "insufficient-sample", "improvement-observed"];
  const messages = new Set();
  for (const status of states) {
    const html = render({ status, totals: status === "loading" || status === "unavailable" ? null : totals({ answered: 3, errors: 1 }) });
    assert.match(html, new RegExp(`data-study-attention="${status}"`));
    assert.doesNotMatch(text(html), /\d+%/, status);
    assert.equal(/role="status"/.test(html), ["loading", "index-loading"].includes(status), status);
    messages.add(text(html.match(/<p class="study-journey-empty"[^>]*>([\s\S]*?)<\/p>/)[1]));
  }
  assert.equal(messages.size, states.length);
  assert.match(text(render({ status: "unavailable" })), /Isso não indica desempenho/);
  // Um estado desconhecido cai na mensagem de indisponibilidade, sem inventar resultado.
  assert.match(text(render({ status: "futuro" })), /A análise está indisponível agora/);
});

test("#105: zero erros aparece com o denominador, inclusive quando falta amostra por tema", () => {
  assert.match(text(render({ status: "no-errors", totals: totals({ answered: 12, correct: 12 }) })),
    /Nenhum erro nas 12 respostas completas deste período\.(?! Ainda)/);
  assert.match(text(render({ status: "insufficient-sample", totals: totals({ answered: 1, correct: 1 }) })),
    /Nenhum erro na?s? ?1 resposta completa deste período\. Ainda há poucas respostas por tema/);
  assert.match(text(render({ status: "insufficient-sample", totals: totals({ answered: 2, errors: 1 }) })),
    /^.*Ainda há poucas respostas por tema/);
  assert.doesNotMatch(text(render({ status: "insufficient-sample", totals: totals({ answered: 2, errors: 1 }) })), /Nenhum erro/);
});

test("#105: até cinco temas visíveis, o restante sob demanda, com taxa, denominador, recorrência, evolução e links", () => {
  const topics = Array.from({ length: 7 }, (_, index) => topic(`f:tema-${index}`, 29, 16, { rank: index + 1 }));
  topics[0] = { ...topics[0], title: "<Tema & 0>", open: { ...topics[0].open, questions: 2, attempts: 2, recurring: true },
    improvement: { sameQuestion: 1, resolved: 0, otherQuestion: 2 } };
  topics[1] = { ...topics[1], path: undefined };
  const improved = topic("f:melhora", 4, 1, { status: "improvement-observed", rank: null });
  const html = render({ status: "ready", totals: totals({ answered: 40, errors: 20 }), topics: [...topics, improved] },
    { reviewAvailable: true, flashcardCount: (key) => (key === "f:tema-0" ? 4 : 0) });
  const [visible, rest] = html.split('id="study-journey-attention-more"');
  assert.equal(visible.match(/data-study-attention-topic=/g).length, 5);
  assert.equal(rest.match(/data-study-attention-topic=/g).length, 2);
  assert.match(rest, /<summary id="study-journey-attention-more-toggle">Ver mais 2 temas<\/summary>/);
  assert.match(rest, /start="6"/);
  // 16/29 = 55,17%: a tela arredonda; a ordem vem do motor.
  assert.match(text(visible), /16 erros em 29 respostas completas \(55%\)/);
  assert.match(text(visible), /Fundamento · Recorrente &lt;Tema &amp; 0&gt;/);
  assert.match(text(visible), /Em aberto: 2 questões, em 2 tentativas\. Último erro em 09\/12\./);
  assert.match(text(visible), /Em aberto: 1 questão\. Último erro em 09\/12\./);
  assert.match(text(visible), /1 questão errada foi acertada depois\. Acerto posterior em 2 outras questões do tema\./);
  assert.match(visible, /data-aws-library-path="clf-c02\/flashcards\/relacionados\/f:tema-0"[^>]*aria-label="Flashcards de &lt;Tema &amp; 0&gt;, 4 cartões">Flashcards \(4\)/);
  assert.equal(visible.match(/Flashcards \(/g).length, 1);
  assert.doesNotMatch(visible.split('data-study-attention-topic="f:tema-1"')[1].split("</li>")[0], /Ler conteúdo|study-journey-links/);
  assert.match(html, /data-practice-route="clf-c02\/revisar-erros"[^>]*>Revisar meus erros</);
  assert.match(text(html), /Evolução observada \(1 tema\) Tema f:melhora 1 erro em 4 respostas completas \(25%\)\. Todas as questões erradas foram acertadas depois\./);
  assert.match(text(html), /Como a análise funciona/);
  assert.doesNotMatch(render({ status: "ready", topics: [topic("f:a", 3, 1)], totals: totals({ answered: 3, errors: 1 }) }), /Revisar meus erros|attention-more/);
  assert.match(render({ status: "ready", topics, totals: totals({ answered: 3 }) }, { expanded: true }),
    /id="study-journey-attention-more" class="study-journey-disclosure" open>/);  // Ids estáveis para o render devolver o foco; cada bloco recolhível guarda o próprio estado.
  assert.match(visible, /<a id="study-journey-attention-read-f:tema-0" [^>]*aria-label="Ler conteúdo: &lt;Tema &amp; 0&gt;"/);
  assert.match(visible, /<a id="study-journey-attention-cards-f:tema-0" /);
  assert.match(html, /<a id="study-journey-attention-improved-read-f:melhora" /);
  assert.match(html, /<a id="study-journey-attention-review" /);
  const all = render({ status: "ready", totals: totals({ answered: 40, errors: 20 }), topics: [...topics, improved] },
    { expanded: true, improvedExpanded: true, methodExpanded: true });
  for (const id of ["more", "improved", "method"]) assert.match(all, new RegExp(`id="study-journey-attention-${id}" class="study-journey-disclosure" open>`));
  assert.doesNotMatch(html, / open>/);
});

test("#105 corretivo: durante simulado em modo exame, a seção mostra a leitura sem links de estudo", () => {
  const topics = [topic("f:a", 3, 2)];
  const improved = topic("f:melhora", 4, 1, { status: "improvement-observed", rank: null });
  const html = render({ status: "ready", topics: [...topics, improved], totals: totals({ answered: 7, errors: 3 }) },
    { reviewAvailable: true, flashcardCount: () => 3, examActive: true });
  assert.doesNotMatch(html, /<a /);
  assert.match(text(html), /2 erros em 3 respostas completas \(67%\)/);
  assert.match(text(html), /Os links de estudo desta seção voltam quando o simulado em andamento terminar\./);
  assert.doesNotMatch(render({ status: "no-history", totals: totals({}) }, { examActive: true }), /Explorar simulados/);
  assert.doesNotMatch(render({ status: "ready", topics, totals: totals({ answered: 3, errors: 2 }) }, { reviewAvailable: true }), /voltam quando/);
});

test("#120 exibe a união de cartões e os subtotais confirmados sem mudar a ordem ou o destino dos temas", () => {
  const analytics = { status: "ready", topics: [topic("f:a", 3, 2), topic("s:b", 3, 2)] };
  const flashcardRecommendations = {
    agendaStatus: "ready",
    total: { cards: 3, newCards: 1, due: 1 },
    topics: new Map([
      ["f:a", { cards: 2, newCards: 1, due: 1 }],
      ["s:b", { cards: 2, newCards: 0, due: 1 }],
    ]),
  };
  const html = render(analytics, { flashcardRecommendations });
  assert.ok(html.indexOf('data-study-attention-topic="f:a"') < html.indexOf('data-study-attention-topic="s:b"'));
  assert.match(text(html), /3 Flashcards distintos nos temas priorizados\. 1 novo · 1 revisão disponível/);
  assert.match(html, /id="study-journey-attention-cards-f:a"[^>]*data-aws-library-path="clf-c02\/flashcards\/relacionados\/f:a"/);
  assert.match(html, /data-study-attention-flashcard-counts>0 novos · 1 revisão disponível/);
  for (const protection of [{ examActive: true }, { flashcardLinks: false }]) {
    const guarded = render(analytics, { flashcardCount: () => 5, flashcardRecommendations, ...protection });
    assert.doesNotMatch(guarded, /data-study-attention-flashcards|\/flashcards\/relacionados\//);
  }
});

test("#120 informa quando a agenda está desconhecida e preserva o atalho que já existia", () => {
  const analytics = { status: "ready", topics: [topic("f:a", 3, 2)] };
  for (const [agendaStatus, message] of [["loading", /Carregando a agenda/], ["unavailable", /agenda dos cartões está indisponível/]]) {
    const total = { cards: 2, newCards: null, due: null };
    const html = render(analytics, { flashcardRecommendations: { agendaStatus, total, topics: new Map([["f:a", total]]) } });
    assert.match(text(html), message);
    assert.match(text(html), /Flashcards \(2\)/);
    assert.doesNotMatch(html, /data-study-attention-flashcard-counts|0 novos|0 revisões/);
  }
  const fallback = render(analytics, { flashcardCount: () => 2 });
  assert.match(fallback, /Flashcards \(2\)/);
  assert.doesNotMatch(fallback, /data-study-attention-flashcards/);
});

test("#105 corretivo: a evolução observada fala só dos temas e conta os erros sem tema que ficaram de fora", () => {
  const improved = topic("f:melhora", 5, 2, { status: "improvement-observed", rank: null });
  const message = (values) => text(render({ status: "improvement-observed", topics: [improved], totals: totals(values) })
    .match(/<p class="study-journey-empty"[^>]*>([\s\S]*?)<\/p>/)[1]);
  const themed = "Nenhum tema tem erro em aberto neste período. Nos temas de “Evolução observada”, as questões erradas foram acertadas depois, na mesma questão.";
  assert.equal(message({ answered: 5, errors: 2, unmappedErrors: 0 }), themed);
  assert.equal(message({ answered: 6, errors: 3, unmapped: 1, unmappedErrors: 1 }), `${themed} 1 erro em questão sem tema associado continua fora desta leitura.`);
  assert.equal(message({ answered: 8, errors: 4, unmapped: 3, unmappedErrors: 2 }), `${themed} 2 erros em questões sem tema associado continuam fora desta leitura.`);
  assert.doesNotMatch(message({ answered: 6, errors: 3, unmappedErrors: 1 }), /^As questões erradas neste período/);
});

test("#105: período, filtros e cobertura do histórico ficam explícitos", () => {
  const html = render({ status: "ready", topics: [topic("f:a", 3, 1)], filters: { mode: "exam", difficulty: "hard", type: "training" },
    period: { days: 90 }, history: { source: "confirmed", status: "ready", syncStatus: "offline", pending: 2, conflicts: 1 },
    totals: totals({ answered: 3, errors: 1, incomplete: 2, unmapped: 1, unscorableAttempts: 1, conflictingAttempts: 1 }) });
  assert.match(html, /<option value="90" selected>Últimos 90 dias<\/option>/);
  assert.match(html, /id="study-journey-filter-attention-days" data-study-filter="days"/);
  const note = text(html);
  assert.match(note, /Filtros do histórico: Modo exame · Difícil · Treinos\. Erros sobre respostas completas/);
  for (const expected of ["2 alterações aguardam sincronização. Só resultados concluídos e confirmados entram na análise.",
    "1 alteração em conflito ficou de fora. Confira o painel de sincronização.",
    "A sincronização está indisponível agora. A análise usa o último histórico confirmado da conta.",
    "2 respostas incompletas ou em branco ficaram fora da taxa.", "1 resposta completa sem tema associado.",
    "1 tentativa não pôde ser avaliada.", "1 tentativa com cópias divergentes ficou de fora."]) assert.ok(note.includes(expected), expected);
  assert.match(text(render({ status: "no-history", totals: totals({ attempts: 0 }) })), /Histórico deste navegador, com até 20 conclusões por simulado\..*Explorar simulados/);
  // Enquanto o motor carrega, o seletor usa o filtro da Jornada e cai em 30 dias quando ele é "Todo o histórico".
  assert.match(attentionPanel({ status: "loading", period: null, filters: null, history: null, totals: null, topics: [] },
    { certification, levels, filters: { mode: "all", difficulty: "all", type: "all", days: 7 } }), /<option value="7" selected>/);
  assert.match(render({ status: "loading", period: null, filters: null, history: null }), /<option value="30" selected>/);
});

test("#105 QA-105-04: create e patch do mesmo ID são duas alterações pendentes, não duas tentativas", async () => {
  const { readLearningAnalyticsHistory } = await import("../frontend/learning-analytics.js");
  const sync = { ownerId: "fixture-a", certification: "clf-c02", status: () => "synced", hasLoaded: () => true,
    pending: () => [{ kind: "attempt", id: "same", op: "create", status: "pending" }, { kind: "attempt", id: "same", op: "patch", status: "pending" }],
    records: () => [] };
  const history = readLearningAnalyticsHistory({ ownerId: "fixture-a", certificationId: "clf-c02", models: new Map(), sync });
  const note = text(render({ status: "no-history", history, totals: totals({ attempts: 0 }) }));
  assert.match(note, /2 alterações aguardam sincronização\. Só resultados concluídos e confirmados entram na análise\./);
  assert.doesNotMatch(note, /2 tentativas|tentativas aguardam/);
});
