import { conceptVisuals } from "./data/aws-library/visual/concepts.js";
import { flowIcon } from "./aws-visual-flows.js";
import { pictogram } from "./aws-visual-pictograms.js";
import { e } from "./ui.js";

// Ilustrações conceituais: composições em HTML e CSS, para que o texto acompanhe a ampliação e o reflow.
// Os gráficos usam SVG decorativo; a legenda e a descrição ficam em texto.
const official = (reference, size = 32) => `<span class="aws-concept-icon" aria-hidden="true">${flowIcon(reference, size)}</span>`;
const picto = (name, size = 22) => `<span class="aws-concept-picto" aria-hidden="true">${pictogram(name, size)}</span>`;

// Papéis ARIA explícitos preservam a tabela quando o reflow em telas estreitas muda a exibição das linhas.
// Notas por célula ("linha:coluna") explicam divisões que dependem da modalidade do serviço.
function matrix({ title, columns, parties, rows, legend, notes = {} }) {
  const keys = Object.keys(notes);
  const mark = (row, column) => {
    const index = keys.indexOf(`${row}:${column}`);
    return index < 0 ? "" : `<sup class="aws-concept-note-mark" aria-hidden="true">${index + 1}</sup><span class="sr-only"> (nota ${index + 1})</span>`;
  };
  const noteList = keys.length ? `<ol class="aws-concept-notes" aria-label="Notas da matriz">${keys.map((key) => {
    const [row, column] = key.split(":").map(Number);
    return `<li><strong>${e(columns[column][0])} · ${e(rows[row][0])}.</strong> ${e(notes[key])}</li>`;
  }).join("")}</ol>` : "";
  return `<table class="aws-concept-matrix" role="table" data-columns="${columns.length}">
    <caption class="sr-only">${e(title)}</caption>
    <thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader"><span class="aws-concept-visually-muted">Camada</span></th>${columns.map(([label, reference]) =>
      `<th scope="col" role="columnheader">${official(reference, 28)}<span>${e(label)}</span></th>`).join("")}</tr></thead>
    <tbody role="rowgroup">${rows.map(([layer, cells], row) => `<tr role="row"><th scope="row" role="rowheader">${e(layer)}</th>${[...cells].map((cell, index) =>
      `<td role="cell" data-party="${e(cell)}" data-column="${e(columns[index][0])}"><span>${e(parties[cell])}${mark(row, index)}</span></td>`).join("")}</tr>`).join("")}</tbody>
  </table>${noteList}
  <ul class="aws-concept-legend">${legend.map(([party, name, role, detail]) => `<li data-party="${e(party)}">
    <span class="aws-concept-swatch" aria-hidden="true"></span><span><strong>${e(name)}</strong> · ${e(role)}<br>${e(detail)}</span></li>`).join("")}</ul>`;
}

function regions() {
  const zone = (letter) => `<div class="aws-concept-zone"><p>Zona de Disponibilidade ${letter} <span>Data centers</span></p>
    <div class="aws-concept-datacenters" aria-hidden="true">${picto("building")}${picto("building")}</div></div>`;
  return `<div class="aws-concept-regions">
    <div class="aws-concept-region"><p class="aws-concept-boundary-title">${official("groups/region", 20)}Região AWS</p>
      <div class="aws-concept-zones">${zone("A")}${zone("B")}</div></div>
    <div class="aws-concept-edge"><p class="aws-concept-boundary-title">${official("services/cloudfront", 20)}Rede de borda</p>
      <div class="aws-concept-pops" aria-hidden="true">${picto("globe")}${picto("globe")}${picto("globe")}</div>
      <p>Pontos de presença próximos a quem acessa o conteúdo.</p></div>
  </div>`;
}

// Série de demanda em forma de pico e capacidade em degraus que nunca fica abaixo da demanda.
function series(samples = 48) {
  const demand = Array.from({ length: samples + 1 }, (_, index) => {
    const t = index / samples;
    return 0.22 + 0.56 * Math.exp(-(((t - 0.52) / 0.2) ** 2));
  });
  const capacity = demand.map((value) => Math.max(0.2, Math.ceil(value / 0.2) * 0.2));
  return { demand, capacity };
}

function chart(kind, shaded = kind === "fixed") {
  const [w, h, left, top, bottom] = [320, 150, 20, 12, 128];
  const { demand, capacity } = series();
  const x = (index) => left + (index / (demand.length - 1)) * (w - left - 8);
  const y = (value) => bottom - value * (bottom - top);
  const line = demand.map((value, index) => `${index ? "L" : "M"}${x(index).toFixed(1)} ${y(value).toFixed(1)}`).join(" ");
  const steps = kind === "fixed"
    ? `M${x(0)} ${y(1)} H${x(demand.length - 1)}`
    : capacity.map((value, index) => index ? `H${x(index).toFixed(1)} V${y(value).toFixed(1)}` : `M${x(0)} ${y(value).toFixed(1)}`).join(" ");
  const idle = kind === "fixed"
    ? `${line} L${x(demand.length - 1)} ${y(1)} L${x(0)} ${y(1)} Z`
    : `${line} ${capacity.map((value, index) => `L${x(demand.length - 1 - index).toFixed(1)} ${y(capacity[demand.length - 1 - index]).toFixed(1)}`).join(" ")} Z`;
  return `<svg class="aws-concept-chart" viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false">
    ${shaded ? `<path class="aws-concept-chart-idle" d="${idle}"/>` : ""}
    <path class="aws-concept-chart-axis" d="M${left} ${top - 4} V${bottom} H${w - 4}"/>
    <path class="aws-concept-chart-capacity" d="${steps}"/>
    <path class="aws-concept-chart-demand" d="${line}"/>
    <text x="${w - 6}" y="${bottom + 16}" text-anchor="end">Tempo</text>
  </svg>`;
}

const chartLegend = (idle) => `<ul class="aws-concept-chart-legend">
  <li><span data-series="demand" aria-hidden="true"></span>Demanda</li>
  <li><span data-series="capacity" aria-hidden="true"></span>Capacidade</li>
  ${idle ? '<li><span data-series="idle" aria-hidden="true"></span>Capacidade ociosa</li>' : ""}</ul>`;

function scaling() {
  const instance = (size) => official("resources/instance", size);
  return `<div class="aws-concept-columns" data-columns="2">
    <div class="aws-concept-panel"><h4>Escala vertical</h4>
      <div class="aws-concept-scale" aria-hidden="true">${instance(28)}<span class="aws-concept-arrow">${pictogram("arrow-right")}</span>${instance(48)}</div>
      <p>Mais capacidade por instância.</p></div>
    <div class="aws-concept-panel"><h4>Escala horizontal</h4>
      <div class="aws-concept-scale" aria-hidden="true">${instance(28)}<span class="aws-concept-arrow">${pictogram("arrow-right")}</span>${instance(28)}${instance(28)}${instance(28)}</div>
      <p>Mais instâncias para dividir a carga.</p></div>
  </div>
  <div class="aws-concept-panel aws-concept-chart-panel"><h4>Elasticidade</h4>${chart("elastic")}${chartLegend(false)}</div>`;
}

function availability() {
  const zone = (letter, failed) => `<div class="aws-concept-zone"${failed ? ' data-state="failed"' : ""}>
    <p>Zona de Disponibilidade ${letter} <span>${failed ? "Falha de zona" : "Capacidade saudável"}</span></p>
    <div class="aws-concept-zone-body" aria-hidden="true">${official("resources/instance", 32)}${failed ? picto("failure") : picto("result")}</div></div>`;
  return `<div class="aws-concept-availability">
    <div class="aws-concept-entry">${picto("users")}<span>Usuários</span><span class="aws-concept-arrow" aria-hidden="true">${pictogram("arrow-right")}</span>${picto("balancer")}<span>Balanceador</span></div>
    <div class="aws-concept-region"><p class="aws-concept-boundary-title">${official("groups/region", 20)}Região AWS · Multi-AZ</p>
      <div class="aws-concept-zones">${zone("A", true)}${zone("B", false)}</div></div>
    <dl class="aws-concept-facts"><div><dt>Problema tratado</dt><dd>Falha de zona dentro de uma Região</dd></div>
      <div><dt>O que verificar</dt><dd>Capacidade saudável e failover de componentes</dd></div></dl>
  </div>`;
}

function storage() {
  const column = (title, hint, example, body) => `<div class="aws-concept-panel aws-concept-storage">
    <h4>${e(title)}</h4><div class="aws-concept-storage-body" aria-hidden="true">${body}</div>
    <p>${e(hint)}</p><p class="aws-concept-example">${e(example)}</p></div>`;
  const arrow = `<span class="aws-concept-arrow">${pictogram("arrow-right")}</span>`;
  return `<div class="aws-concept-columns" data-columns="4">
    ${column("Bloco persistente", "Disco do sistema ou volume para banco autogerenciado", "EBS", `${official("resources/instance")}${arrow}${official("services/ebs")}`)}
    ${column("Bloco temporário local", "Área de trabalho rápida para dados recriáveis", "Instance Store do EC2",
      `<span class="aws-concept-host">${official("resources/instance")}${official("resources/instance-store", 24)}</span>`)}
    ${column("Arquivos", "Diretório compartilhado por NFS ou SMB", "EFS ou FSx compatível com o protocolo",
      `<span class="aws-concept-stack">${official("resources/instance", 24)}${official("resources/instance", 24)}</span>${arrow}${official("services/efs")}`)}
    ${column("Objetos", "Uploads, mídia e arquivos de backup por chave e API", "S3", `${picto("app")}${arrow}${official("resources/s3-bucket")}`)}
  </div>`;
}

function purchase() {
  const family = (title, items) => `<div class="aws-concept-panel"><h4>${e(title)}</h4>
    <ul class="aws-concept-chips">${items.map(([label, tag]) => `<li>${e(label)}${tag ? ` <span class="aws-concept-tag">${e(tag)}</span>` : ""}</li>`).join("")}</ul></div>`;
  return `<div class="aws-concept-columns" data-columns="3">
    ${family("Pagamento pelo uso", [["On-Demand"], ["Spot", "pode ser interrompida"]])}
    ${family("Desconto por compromisso", [["Savings Plans"], ["RI regional"], ["RI zonal"]])}
    ${family("Capacidade e hardware dedicado", [["On-Demand Capacity Reservation"], ["Dedicated Host"], ["Dedicated Instances"]])}
  </div>`;
}

function consumption() {
  return `<div class="aws-concept-columns" data-columns="2">
    <div class="aws-concept-panel aws-concept-chart-panel"><h4>Capacidade fixa</h4>${chart("fixed")}</div>
    <div class="aws-concept-panel aws-concept-chart-panel"><h4>Capacidade ajustada ao uso</h4>${chart("elastic", true)}</div>
  </div>${chartLegend(true)}`;
}

function coupling() {
  const step = (icon, label) => `<li>${icon}<span>${e(label)}</span></li>`;
  return `<div class="aws-concept-columns" data-columns="2">
    <div class="aws-concept-panel"><h4>Chamada síncrona</h4><ol class="aws-concept-sequence">
      ${step(picto("app"), "Quem chama envia a solicitação")}
      ${step(picto("clock"), "Espera enquanto o serviço processa")}
      ${step(picto("result"), "Continua depois da resposta")}</ol></div>
    <div class="aws-concept-panel"><h4>Mensagem assíncrona com fila</h4><ol class="aws-concept-sequence">
      ${step(picto("message"), "O produtor entrega a mensagem e segue")}
      ${step(official("resources/queue", 24), "A fila amortece picos")}
      ${step(picto("process"), "O consumidor processa no próprio ritmo")}</ol></div>
  </div>`;
}

// AWS CAF: primeiro o diagrama compacto, com as seis perspectivas em dois grupos; cada bloco leva à descrição da
// perspectiva logo abaixo, com a explicação curta e os exemplos. Tudo é texto, sem imagem que precise de versão textual.
function perspectives({ groups }, key) {
  const anchor = (id) => `${key}-${e(id)}`;
  const overview = `<div class="aws-caf-overview">${groups.map((group) => `<section class="aws-caf-group" data-group="${e(group.id)}" aria-labelledby="${anchor(`grupo-${group.id}`)}">
      <h4 id="${anchor(`grupo-${group.id}`)}">${e(group.title)}</h4><p>${e(group.focus)}</p>
      <ul class="aws-caf-tiles">${group.perspectives.map((item) => `<li><a class="aws-caf-tile" href="#${anchor(item.id)}" data-aws-library-section="${anchor(item.id)}">
        ${picto(item.pictogram)}<span>${e(item.name)}</span></a></li>`).join("")}</ul>
    </section>`).join("")}</div>`;
  const details = `<div class="aws-caf-details">${groups.map((group) => `<ul class="aws-caf-cards" data-group="${e(group.id)}" aria-label="${e(group.title)}">${
    group.perspectives.map((item) => `<li class="aws-caf-card">
      <h4 id="${anchor(item.id)}">${picto(item.pictogram)}<span>${e(item.name)} <span class="aws-caf-english" lang="en">${e(item.english)}</span></span></h4>
      <p>${e(item.purpose)}</p>
      <p class="aws-caf-examples-title">Exemplos</p>
      <ul>${item.examples.map((example) => `<li>${e(example)}</li>`).join("")}</ul>
    </li>`).join("")}</ul>`).join("")}</div>`;
  return overview + details;
}

// 7 Rs: mesma organização do AWS CAF (grupos com blocos que levam às descrições), com três grupos de decisão.
// Cada cartão diz o que muda e o que se preserva. Os pares que costumam confundir ficam em texto, logo abaixo.
function strategies({ groups, pairs }, key) {
  const anchor = (id) => `${key}-${e(id)}`;
  const overview = `<div class="aws-caf-overview aws-migration-overview">${groups.map((group) => `<section class="aws-caf-group" data-group="${e(group.id)}" aria-labelledby="${anchor(`grupo-${group.id}`)}">
      <h4 id="${anchor(`grupo-${group.id}`)}">${e(group.title)}</h4><p>${e(group.focus)}</p>
      <ul class="aws-caf-tiles" data-count="${group.strategies.length}">${group.strategies.map((item) => `<li><a class="aws-caf-tile" href="#${anchor(item.id)}" data-aws-library-section="${anchor(item.id)}">
        ${picto(item.pictogram)}<span lang="en">${e(item.name)}</span></a></li>`).join("")}</ul>
    </section>`).join("")}</div>`;
  const details = `<div class="aws-caf-details aws-migration-details">${groups.map((group) => `<ul class="aws-caf-cards" data-group="${e(group.id)}" aria-label="${e(group.title)}">${
    group.strategies.map((item) => `<li class="aws-caf-card">
      <h4 id="${anchor(item.id)}">${picto(item.pictogram)}<span><span lang="en">${e(item.name)}</span> <span class="aws-caf-english">${e(item.gloss)}</span></span></h4>
      <p>${e(item.purpose)}</p>
      <dl class="aws-migration-facts">
        <div><dt>Exemplo</dt><dd>${e(item.example)}</dd></div>
        <div><dt>O que muda</dt><dd>${e(item.changes)}</dd></div>
        <div><dt>O que se preserva</dt><dd>${e(item.preserves)}</dd></div>
      </dl>
    </li>`).join("")}</ul>`).join("")}</div>`;
  const confusions = `<div class="aws-migration-pairs"><h4 id="${anchor("pares")}">Diferenças que confundem</h4>
    <dl>${pairs.map(([pair, text]) => `<div><dt lang="en">${e(pair)}</dt><dd>${e(text)}</dd></div>`).join("")}</dl></div>`;
  return overview + details + confusions;
}

// Well-Architected: o mesmo desenho do CAF, com os seis pilares em uma só grade de blocos que levam aos cartões. Cada cartão
// traz a pergunta da revisão e exemplos; os três pares que mais se confundem ficam em texto, logo abaixo. Tudo é texto.
function pillars({ pillars: items, pairs }, key) {
  const anchor = (id) => `${key}-${e(id)}`;
  const overview = `<div class="aws-wa-overview"><ul class="aws-wa-tiles">${items.map((item) => `<li><a class="aws-wa-tile" href="#${anchor(item.id)}" data-aws-library-section="${anchor(item.id)}">
      ${picto(item.pictogram)}<span>${e(item.name)}</span></a></li>`).join("")}</ul></div>`;
  const details = `<ul class="aws-wa-cards" aria-label="Os seis pilares">${items.map((item) => `<li class="aws-wa-card">
      <h4 id="${anchor(item.id)}">${picto(item.pictogram)}<span>${e(item.name)} <span class="aws-wa-english" lang="en">${e(item.english)}</span></span></h4>
      <p>${e(item.purpose)}</p>
      ${item.alias ? `<p class="aws-wa-alias">${e(item.alias)}</p>` : ""}
      <dl class="aws-wa-facts"><div><dt>Pergunta da revisão</dt><dd>${e(item.question)}</dd></div></dl>
      <p class="aws-wa-examples-title">Exemplos</p>
      <ul>${item.examples.map((example) => `<li>${e(example)}</li>`).join("")}</ul>
    </li>`).join("")}</ul>`;
  const confusions = `<div class="aws-wa-pairs"><h4 id="${anchor("pares")}">Pilares que se confundem</h4>
    <dl>${pairs.map(([pair, text]) => `<div><dt>${e(pair)}</dt><dd>${e(text)}</dd></div>`).join("")}</dl></div>`;
  return overview + details + confusions;
}

// Tipos de política (#274): dois grupos (baseadas em identidade e em recurso) com blocos que levam aos cartões; cada cartão
// diz onde a política se associa, quem a mantém e para que serve. Os pares que confundem e os aprofundamentos ficam em texto.
function policyTypes({ groups, pairs, deepen }, key) {
  const anchor = (id) => `${key}-${e(id)}`;
  const overview = `<div class="aws-policy-overview">${groups.map((group) => `<section class="aws-policy-group" data-group="${e(group.id)}" aria-labelledby="${anchor(`grupo-${group.id}`)}">
      <h4 id="${anchor(`grupo-${group.id}`)}">${e(group.title)} <span class="aws-policy-english" lang="en">${e(group.english)}</span></h4><p>${e(group.focus)}</p>
      <ul class="aws-policy-tiles">${group.cards.map((item) => `<li><a class="aws-policy-tile" href="#${anchor(item.id)}" data-aws-library-section="${anchor(item.id)}">
        ${picto(item.pictogram)}<span>${e(item.name)}</span></a></li>`).join("")}</ul>
    </section>`).join("")}</div>`;
  const details = `<div class="aws-policy-details">${groups.map((group) => `<ul class="aws-policy-cards" data-group="${e(group.id)}" aria-label="${e(group.title)}">${
    group.cards.map((item) => `<li class="aws-policy-card">
      <h4 id="${anchor(item.id)}">${picto(item.pictogram)}<span>${e(item.name)} <span class="aws-policy-english" lang="en">${e(item.english)}</span></span></h4>
      <dl class="aws-policy-facts">
        <div><dt>Onde se associa</dt><dd>${e(item.where)}</dd></div>
        <div><dt>Quem mantém</dt><dd>${e(item.who)}</dd></div>
        <div><dt>Para que serve</dt><dd>${e(item.purpose)}</dd></div>
      </dl>
    </li>`).join("")}</ul>`).join("")}</div>`;
  const confusions = `<div class="aws-policy-pairs"><h4 id="${anchor("pares")}">Diferenças que confundem</h4>
    <dl>${pairs.map(([pair, text]) => `<div><dt>${e(pair)}</dt><dd>${e(text)}</dd></div>`).join("")}</dl></div>`;
  const more = deepen.map((item) => `<details class="aws-library-deepen"><summary>${e(item.summary)}</summary><p>${e(item.text)}</p></details>`).join("");
  return overview + details + confusions + more;
}

const renderers = { matrix, regions, scaling, availability, storage, purchase, consumption, coupling, perspectives, strategies, pillars, policyTypes };

export function conceptVisual(id) {
  const spec = Object.hasOwn(conceptVisuals, id) && conceptVisuals[id];
  if (!spec) return "";
  const key = e(`aws-concept-${id}`);
  return `<figure class="aws-concept" data-concept="${e(spec.type)}" aria-labelledby="${key}-title" aria-describedby="${key}-description">
    <figcaption><p class="aws-diagram-kind">Ilustração conceitual</p><h3 id="${key}-title">${e(spec.title)}</h3>
      <p id="${key}-description">${e(spec.description)}</p></figcaption>
    ${renderers[spec.type](spec, key)}
  </figure>`;
}
