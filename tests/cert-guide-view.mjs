// #168: renderizador do guia da certificação CLF-C02 (HTML gerado a partir de módulos sintéticos válidos).
import assert from "node:assert/strict";
import test from "node:test";

globalThis.location = { hostname: "portal.test", search: "", href: "https://portal.test/" };
const { certGuidePage, destinationHref } = await import("../frontend/cert-guide-view.js");
const { validateGuideModule } = await import("../frontend/data/cert-guide/contract.js");

const options = (ids) => ids.map((id) => ({ id, text: `Opção ${id}`, feedback: `Explicação ${id}` }));
const exam = () => ({
  id: "exam", version: "0.1.0", certification: "clf-c02", title: "Como funciona o exame", summary: "Formato e pontuação.",
  lastReviewed: "2026-12-29", sources: ["exam-guide"],
  sections: [
    { id: "formato", title: "Formato", icon: "ui:clock", disclosure: "open", blocks: [
      { type: "text", text: "A prova tem {fact:questions} em {fact:duration}." },
      { type: "callout", tone: "warning", title: "Se faltar", text: "Consulte a política oficial." },
      { type: "list", items: ["{domain:1}", "{domain:2}", "{domain:3}", "{domain:4}"] },
      { type: "link", label: "Guia oficial", source: "exam-guide" },
      { type: "link", label: "Tarefas", destination: "tasks" },
      { type: "link", label: "Voucher", destination: "course-guide", anchor: "cg-voucher" },
      { type: "link", label: "Cancelamento", section: "policies/cancelamento" },
      { type: "link", label: "Agendar", section: "scheduling/agenda" },
    ] },
    { id: "exemplos", title: "Exemplos", icon: "pictogram:decision", disclosure: "collapsed", blocks: [
      { type: "interaction", id: "um" }, { type: "interaction", id: "dois" },
    ] },
  ],
  interactions: [
    { type: "quiz", id: "um", cardinality: "single", instruction: "Escolha uma resposta.", prompt: "Qual?", options: options(["A", "B", "C", "D"]), correct: ["B"] },
    { type: "quiz", id: "dois", cardinality: "multiple", instruction: "Escolha duas respostas.", prompt: "Quais?", options: options(["A", "B", "C", "D", "E"]), correct: ["A", "C"] },
  ],
});
const scheduling = () => ({
  id: "scheduling", version: "0.1.0", certification: "clf-c02", title: "Agende", summary: "Modalidades e checklist.",
  lastReviewed: "2026-12-29", sources: ["before-testing"],
  sections: [{ id: "agenda", title: "Onde fazer", icon: "ui:globe", disclosure: "open", blocks: [
    { type: "comparison", columns: [{ id: "local", title: "Presencial" }, { id: "online", title: "Online" }], rows: [{ label: "Local", values: { local: "Centro", online: "Casa" } }] },
    { type: "interaction", id: "dia" },
  ] }],
  interactions: [{ type: "checklist", id: "dia", title: "No dia", disclaimer: "Concluir a lista não garante aprovação.", items: [
    { id: "doc", text: "Documento", level: "required" }, { id: "teste", text: "Teste do sistema", level: "recommended" }, { id: "papel", text: "Documento em papel", level: "confirm" }] }],
});

test("os módulos sintéticos cumprem o contrato", () => {
  assert.deepEqual(validateGuideModule(exam()), []);
  assert.deepEqual(validateGuideModule(scheduling()), []);
});

test("a página tem identidade, seis indicadores e as seções na etapa padrão de cada módulo", () => {
  const html = certGuidePage([scheduling(), exam()]);
  assert.match(html, /<h2 id="cert-guide-title">AWS Certified Cloud Practitioner<\/h2>/);
  // Sem autorização do selo oficial, ícone genérico de certificado (decorativo, sem imitar credencial).
  assert.match(html, /<svg class="cert-guide-badge cert-guide-badge-generic"[^>]*aria-hidden="true"/);
  assert.doesNotMatch(html, /practitioner\.png/);
  assert.match(certGuidePage([scheduling(), exam()], { officialBadge: true }), /class="cert-guide-badge" src="[^"]*assets\/practitioner\.png" alt=""/);
  const indicators = [...html.matchAll(/<dt>([^<]+)<\/dt><dd>([^<]+)<\/dd>/g)].map(([, term, value]) => `${term}: ${value}`);
  assert.deepEqual(indicators, ["Nível: Foundational", "Duração: 90 min", "Questões: 65", "Preço de referência: USD 100", "Aprovação: 700 de 1.000", "Validade: 3 anos"]);
  assert.doesNotMatch(html, /70\s*%/);
  // Seções fora do roteiro entram na etapa padrão do módulo: nada some. Só a primeira etapa começa aberta.
  assert.ok(html.indexOf('id="guia-entender"') < html.indexOf('id="guia-exam-formato"'));
  assert.ok(html.indexOf('id="guia-agendar"') < html.indexOf('id="guia-scheduling-agenda"'));
  assert.equal([...html.matchAll(/<details class="cert-guide-stage"[^>]* open>/g)].length, 1);
  assert.deepEqual([...html.matchAll(/<li><a href="#guia-(entender|agendar)">([^<]+)<\/a><\/li>/g)].map(([, , label]) => label), ["Entender", "Agendar"]);
  assert.doesNotMatch(certGuidePage([exam()]), /cert-guide-trail/, "uma única etapa não mostra trilha");
  // Sem as seções que respondem, não há atalho de dúvida (nenhum link vazio).
  assert.doesNotMatch(html, /cert-guide-answers/);
  // Ids únicos.
  const ids = [...html.matchAll(/ id="([^"]+)"/g)].map(([, id]) => id);
  assert.equal(new Set(ids).size, ids.length, ids.join(" "));
});

test("fatos resolvidos, barras dos quatro domínios e comparação com o nome da coluna em cada valor", () => {
  const html = certGuidePage([exam(), scheduling()]);
  assert.match(html, /A prova tem 65 questões em 90 minutos\./);
  assert.match(html, /<p class="cert-guide-callout" data-tone="warning"><strong class="cert-guide-callout-title">Se faltar<\/strong> Consulte a política oficial\.<\/p>/);
  assert.doesNotMatch(html, /\{(fact|domain):/);
  const bars = [...html.matchAll(/data-domain="(\d)" style="inline-size:(\d+)%"/g)].map(([, id, weight]) => [id, Number(weight)]);
  assert.deepEqual(bars, [["1", 24], ["2", 30], ["3", 34], ["4", 12]]);
  // Um ícone decorativo por domínio, ao lado do nome (#169).
  const domains = html.slice(html.indexOf('<ul class="cert-guide-domains">'), html.indexOf("</ul>", html.indexOf('<ul class="cert-guide-domains">')));
  assert.equal([...domains.matchAll(/<span class="cert-guide-icon" aria-hidden="true"><svg/g)].length, 4);
  assert.match(html, /<span role="cell" data-column="Presencial">Centro<\/span><span role="cell" data-column="Online">Casa<\/span>/);
  assert.match(html, /style="--columns:2"/);
});

test("comparação com título mostra o título e o usa como nome da tabela; sem título, o nome é genérico", () => {
  const titled = scheduling();
  titled.sections[0].blocks[0].title = "Centro de testes ou online";
  const html = certGuidePage([exam(), titled]);
  assert.match(html, /<p class="cert-guide-compare-title" id="cert-guide-compare-local-online"><strong>Centro de testes ou online<\/strong><\/p>/);
  assert.match(html, /<div class="cert-guide-compare" role="table" aria-labelledby="cert-guide-compare-local-online"/);
  assert.match(certGuidePage([exam(), scheduling()]), /<div class="cert-guide-compare" role="table" aria-label="Comparação"/);
});

test("links: fonte oficial em nova aba, destinos canônicos do portal, seção existente e nenhum link vazio", () => {
  const html = certGuidePage([exam(), scheduling()]);
  assert.match(html, /<a href="https:\/\/docs\.aws\.amazon\.com\/[^"]+" target="_blank" rel="noopener noreferrer">Guia oficial/);
  // Destinos pelos atributos que o portal já trata como navegação interna.
  assert.match(html, /<a href="\.\/\?biblioteca=clf-c02%2Ftarefas" data-aws-library-path="clf-c02\/tarefas" data-guide-destination="tasks">Tarefas/);
  assert.match(html, /<button type="button" class="text-link" data-view="course-guide" data-guide-destination="course-guide" data-guide-anchor="cg-voucher">Voucher/);
  assert.match(html, /<a href="#guia-scheduling-agenda" data-guide-section="scheduling\/agenda">Agendar/);
  // policies ainda não integrado: o link "Cancelamento" não aparece.
  assert.doesNotMatch(html, /Cancelamento/);
  assert.deepEqual(["library", "tasks", "journey", "practice"].map(destinationHref),
    ["./?biblioteca=clf-c02", "./?biblioteca=clf-c02%2Ftarefas", "./?jornada=clf-c02", "./?simulados=clf-c02"]);
  assert.equal(destinationHref("course-guide"), null);
});

test("quiz: controles nativos, instrução visível, feedback oculto até confirmar; checklist com níveis e sem gravação", () => {
  const html = certGuidePage([exam(), scheduling()]);
  assert.equal([...html.matchAll(/type="radio" name="exam-um"/g)].length, 4);
  assert.equal([...html.matchAll(/type="checkbox" name="exam-dois"/g)].length, 5);
  assert.match(html, /Escolha duas respostas\./);
  assert.equal([...html.matchAll(/class="cert-guide-feedback" data-feedback hidden>/g)].length, 9);
  // Sem <form>: o envio de formulários do portal não alcança o quiz.
  assert.doesNotMatch(html, /<form/);
  assert.match(html, /<div class="cert-guide-quiz" role="group" aria-labelledby="exam-um-prompt"/);
  assert.match(html, /<button type="button" class="button" data-guide-confirm>Confirmar<\/button>\s*<button type="button" class="button secondary" data-guide-restart hidden>Recomeçar<\/button>/);
  // A seção "collapsed" fica recolhida.
  assert.match(html, /<details><summary><h4 id="guia-exam-exemplos-title">/);
  assert.deepEqual([...html.matchAll(/data-level="(\w+)">([^<]+)</g)].map(([, level, label]) => `${level}: ${label}`),
    ["required: Obrigatório", "recommended: Recomendado", "confirm: Confirme na fonte oficial"]);
  assert.match(html, /Concluir a lista não garante aprovação\. Nada é salvo/);
  assert.match(html, /0 de 3 itens conferidos/);
  assert.doesNotMatch(html, /localStorage|sessionStorage/);
});

test("módulo inválido ou fora do registro não aparece; sem módulos válidos, não há página", () => {
  const broken = exam();
  broken.sections[0].blocks[0].text = "<b>65</b>";
  assert.equal(certGuidePage([broken]), "");
  assert.equal(certGuidePage([{ ...scheduling(), id: "outro" }]), "");
  assert.equal(certGuidePage([]), "");
  const html = certGuidePage([broken, scheduling()]);
  assert.doesNotMatch(html, /guia-exam/);
  assert.match(html, /guia-scheduling/);
});

test("módulos publicados: cinco etapas, dúvidas com destino na página e no máximo uma ação principal por seção", async () => {
  const { guideModules } = await import("../frontend/data/cert-guide/index.js");
  const html = certGuidePage(guideModules);
  assert.deepEqual([...html.matchAll(/class="cert-guide-stage-when">([^<]+)</g)].map(([, label]) => label),
    ["Etapa 1 · Antes da prova", "Etapa 2 · Antes da prova", "Etapa 3 · Antes da prova", "Etapa 4 · No dia", "Etapa 5 · Depois da prova"]);
  const ids = new Set([...html.matchAll(/ id="([^"]+)"/g)].map(([, id]) => id));
  const answers = [...html.matchAll(/<a href="#([^"]+)" data-guide-answer=/g)].map(([, id]) => id);
  assert.equal(answers.length, 10);
  for (const id of answers) assert.ok(ids.has(id), id);
  // Voucher e data ficam na etapa de agendamento, mesmo vindo de módulos diferentes do cancelamento.
  const agendar = html.slice(html.indexOf('id="guia-agendar"'), html.indexOf('id="guia-preparar"'));
  for (const id of ["scheduling-voucher", "scheduling-data-e-horario", "policies-cancelamento-e-reagendamento"]) assert.ok(agendar.includes(`id="guia-${id}"`), id);
  const sections = html.split('<section class="cert-guide-section"').slice(1);
  for (const section of sections) assert.ok([...section.matchAll(/data-primary/g)].length <= 1, section.slice(0, 80));
  const domains = sections.find((section) => section.includes('id="guia-exam-dominios"'));
  assert.match(domains, /data-primary><a [^>]*data-guide-destination="tasks"/, "a ação principal leva à Biblioteca");
});

// A Jornada orienta o estudante citando títulos do guia entre «»: renomear uma seção sem acompanhar quebra a orientação.
test("a Jornada só cita títulos de seção que existem no guia publicado", async () => {
  const { examLogistics } = await import("../frontend/study-journey.js");
  const { guideModules } = await import("../frontend/data/cert-guide/index.js");
  const titles = new Set(guideModules.flatMap((module) => module.sections.map((section) => section.title)));
  const reasons = [30, 14, 7].map((cut) => examLogistics({ cut }, { id: "clf-c02" }).reason);
  const cited = reasons.flatMap((reason) => [...reason.matchAll(/«([^»]+)»/g)].map(([, title]) => title));
  assert.ok(cited.length >= 3, "a orientação cita seções pelo título");
  for (const title of cited) assert.ok(titles.has(title), title);
  // Sem aspas, a orientação da semana também chama a lista pelo nome.
  assert.match(reasons.at(-1), /checklist do OnVUE/);
  assert.ok(titles.has("Checklist para o OnVUE"));
});
